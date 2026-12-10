# Arch + DevOps + QA Review: website-v2 (`/setup-confirm all`) — 2026-12-10
**Kết luận:** REQUEST CHANGES (1 Major, còn lại Minor / Nit — sửa tài liệu, ước ~30 phút)
**Output được review:** `docs/architecture/tech-stack.md` · `docs/architecture/adr/0001-static-build-script-node.md` · `docs/architecture/adr/0002-hosting-cloudflare-workers-static-assets.md` · `docs/qa/test-strategy.md`
**Đầu vào đối chiếu:** `docs/plan/scope-website-v2.md` (Approved) · `docs/plan/budget.md` · `.kcgames/project.md` (Ngưỡng Gate) · `.github/workflows/static.yml` · `app-ads.txt` (10 752 byte) · `privacy-policy.html`, `goldrush/`, `iosgoldrush/`, `mowrush/`, `USERDATADELETIONPOLICY.html`, `Burning_Fire_Privacy_Policy.txt`
**Giả định:** hành vi Cloudflare chỉ đối chiếu tài liệu (chưa chạy thật — đúng kế hoạch `/setup-verify` N1). Không chạy curl tới site đang live.

## Tóm tắt
Chất lượng tốt: hai ADR đủ phương án, có bảng so sánh, có "khi nào xem lại"; chọn `html_handling: none` đúng với yêu cầu "200 không 3xx"; chỉ deploy `dist/`; hosting $0; không có secret (chỉ tên). Điểm chặn duy nhất: kế hoạch bảo vệ **domain đang khai với store (`*.github.io`)** yếu hơn domain mới — không có smoke trước khi đổi nguồn deploy, không có rollback, chỉ so byte `app-ads.txt` chứ không so file chính sách. Ngoài ra vài chỗ thiếu lựa chọn P0 nhỏ (runner unit test, lint) và test-strategy còn lệch với quyết định đã chốt.

Quyết định đã chốt **không mở lại**: `html_handling: none` + `_redirects` proxy 200, chỉ preview PR, UptimeRobot, không có iPhone thật. Kế hoạch kiểm `_redirects` + dự phòng: **đủ về hướng**, cần thêm ma trận kiểm cụ thể (F-06 dưới).

---

## A. Kiến trúc (tech-stack + ADR)

### [Major] Domain `*.github.io` (domain store đang dùng) không có cổng chặn + rollback tương đương Workers — ADR-0002#Quyết định, tech-stack §2 dòng "Smoke URL pháp lý", test-strategy §1 L2/L7
- Vấn đề:
  - Trong 30+ ngày song song, `mochigamescoltd-arch.github.io` mới là domain store listing + `app-ads.txt` đang trỏ tới. PR F-06 **đổi nguồn deploy Pages** từ gốc repo (`path: '.'`) sang `site/dist/` + `git mv` file pháp lý vào `site/public/` — đây là lúc dễ làm hỏng URL đang chạy nhất.
  - ADR-0002 chỉ ghi "lỗi → `wrangler rollback`" (Workers). Không có cách rollback Pages, không ghi thứ tự job (Pages có chờ Workers smoke xanh không), không xử lý trường hợp một bên deploy được, bên kia hỏng → 2 domain lệch nội dung.
  - So byte chỉ áp cho `app-ads.txt`. 4 file chính sách + `USERDATADELETIONPOLICY.html` + `Burning_Fire_Privacy_Policy.txt` chỉ kiểm "có trong `dist/` đúng path" (L2) — một lần format / minify / đổi line ending lỡ tay vẫn qua cổng, dù tech-stack §1 cam kết "nội dung giữ nguyên".
- Tác động: lỗi ở Pages = URL pháp lý của game đang phát hành 404 / sai nội dung → store gỡ app hoặc mất xác minh `app-ads.txt` (doanh thu ads). Chính là rủi ro số 1 của scope §7.
- Đề xuất (sửa ADR-0002 + tech-stack §2 + test-strategy L2/L7):
  1. **Manifest hash** `site/tests/legal-manifest.sha256` cho **cả 7 file** (6 URL pháp lý + `Burning_Fire_Privacy_Policy.txt`), lấy hash từ file ở gốc repo **trước** khi `git mv`; L2 so `dist/` với manifest (chặn PR), L7 so response 2 domain với manifest.
  2. Thứ tự job trên `main`: build → L2 → deploy Workers → L7 `.online` → **chỉ khi xanh** mới deploy Pages → L7 `github.io`. Workers fail → không deploy Pages (domain store giữ bản cũ).
  3. Rollback Pages ghi rõ: chạy lại workflow của commit tốt gần nhất (`workflow_dispatch` với ref) hoặc revert commit; giữ artifact Pages bản trước. Ghi vào runbook `docs/ops/` (DevOps).
  4. Rollback Workers: ghi **version ID** của bản production tốt gần nhất (vì PR preview cũng tạo version trên cùng Worker), `wrangler rollback <version-id>` thay vì không tham số.

### [Minor] URL pháp lý thiếu `Burning_Fire_Privacy_Policy.txt`; chưa có URL cho chính sách công ty mới — tech-stack §1 bảng URL, ADR-0002 smoke
- Vấn đề: `privacy-policy.html` ở gốc **là chính sách Burning Fire** (title "Privacy Policy — Burning Fire") và link sang `Burning_Fire_Privacy_Policy.txt`. Bảng URL + danh sách smoke bỏ file `.txt` này. Scope F-05 nói "link Privacy chung → chính sách công ty mới" — dễ bị hiểu nhầm thành thay nội dung `/privacy-policy.html`.
- Tác động: FE / BA có thể ghi đè `/privacy-policy.html` bằng chính sách công ty → listing Burning Fire trỏ sai chính sách; file `.txt` 404 không bị cổng bắt.
- Đề xuất: thêm `/Burning_Fire_Privacy_Policy.txt` vào bảng URL + smoke; ghi một dòng "chính sách công ty mới ở path mới (vd. `/legal/privacy/`), **không** thay `/privacy-policy.html`" và đẩy câu hỏi path cho BA khi viết spec F-05.

### [Minor] `wrangler.jsonc` thiếu khai báo preview / custom domain; quyền token có thể thiếu — tech-stack §3, §2 dòng GitHub
- Vấn đề: không khai `workers_dev`, `preview_urls`, `routes` (custom domain `mochigames.online`). Preview URL cần `workers.dev` bật; nếu ai đó tắt `workers_dev` để tránh index thì preview mất. Token "Workers Scripts Edit" có thể không đủ nếu custom domain khai trong `routes` (cần quyền zone).
- Tác động: `/setup-install` / `/setup-verify` N1 vấp lỗi quyền hoặc mất preview, trễ mốc N1.
- Đề xuất: ghi rõ `workers_dev: true`, `preview_urls: true`, custom domain khai trong `routes` (`custom_domain: true`) **hoặc** gắn tay trên dashboard (chọn một, ghi lý do); liệt kê quyền token tối thiểu tương ứng; mục "cần kiểm ở `/setup-verify`".

### [Minor] `X-Robots-Tag` theo host trong `_headers` chưa chắc được hỗ trợ cho Workers — tech-stack §2 dòng Preview, ADR-0002
- Vấn đề: tài liệu Workers `_headers` nói dùng cùng cú pháp URL với `_redirects`; khớp theo host `*.workers.dev` chưa được kiểm. Preview và production dùng **cùng** `dist/`, nên không có cách khác ngoài header theo host.
- Đề xuất: thêm vào danh sách kiểm N1; không chạy → chấp nhận rủi ro Minor (canonical đã trỏ `.online`), ghi lại.

### [Minor] Repo public → `docs/` vẫn công khai trên github.com — ADR-0002#Hệ quả ("`docs/` … không bao giờ lên web")
- Vấn đề: tech-stack ghi Actions "$0 (repo public)". Khi đó `docs/plan/budget.md`, `team.md`… đọc được trên GitHub dù site chỉ deploy `dist/`. (Hiện `docs/` mới nằm ở `release/website-v2`, chưa vào `main` — Pages hiện tại chưa phục vụ `docs/`.)
- Đề xuất: sửa câu Hệ quả cho đúng ("không lên **site**"); hỏi Kiên có chấp nhận tài liệu nội bộ công khai trên repo không (xem Câu hỏi).

### [Minor] An toàn secret ở preview PR trên repo public — tech-stack §2 dòng CI
- Đề xuất: ghi ràng buộc: workflow preview dùng `pull_request` (**cấm** `pull_request_target`), bỏ qua preview cho PR từ fork; token production đặt trong GitHub Environment `production` chỉ cho `main`; `permissions:` tối thiểu mỗi job.

### [Nit] Trạng thái tài liệu lệch nhau — tech-stack bảng đầu, ADR-0001/0002 bảng đầu
- tech-stack "Proposed — chờ chốt" nhưng mọi dòng "Approved"; ADR ghi "Accepted (Kiên, 2026-12-10)" và "chờ chốt ở `/setup-confirm`" cùng lúc. Chọn một trạng thái theo đúng việc Kiên đã chốt.

### [Nit] Chưa có `docs/architecture/overview.md`
- tech-stack §1 đã gánh phần overview (sơ đồ, môi trường) — đủ cho site tĩnh. Ghi một dòng "overview gộp vào tech-stack §1" để checklist sau không đòi lại.

### [Nit] `Strict-Transport-Security` — tech-stack §3
- Không bật `preload` / `includeSubDomains` ở lần đầu với domain mới; `max-age` ngắn rồi tăng dần.

## B. DevOps (kế hoạch kiểm `_redirects` + dự phòng, CI, giám sát)

### [Minor] Kế hoạch kiểm `_redirects` proxy 200 cần ma trận cụ thể + hạn quyết dự phòng — tech-stack §3, ADR-0002#Phương án dự phòng
- Đánh giá: hướng đúng (tài liệu Cloudflare: `_redirects` chạy trước asset; mã khác 301/302/303/307/308 hoạt động như rewrite), có 2 phương án dự phòng, phương án 2 đòi ADR mới. **Đủ về hướng.** Thiếu: danh sách case kiểm và ai quyết lúc nào.
- Đề xuất ghi vào tech-stack §3 (hoặc checklist `/setup-verify`), curl không theo redirect, cả `GET` và `HEAD`:
  `/` 200 · `/vi/` 200 · `/about/` 200 · `/about` 301 → `/about/` · 6 URL pháp lý + `.txt` 200 + hash khớp · `/app-ads.txt` 200 `text/plain` · `/khong-co` 404 · `/vi/khong-co` 404 (trang 404 VI nếu build sinh `vi/404.html`) · header CSP có trên `/` qua rewrite.
  Fail ngày N1 → Tech Expert chọn dự phòng 1 trong ngày (đổi cấu hình trong phạm vi ADR-0002), báo Kiên; dự phòng 2 mới cần ADR + Kiên duyệt.

### [Minor] Uptime không bắt được 3xx / đổi nội dung — tech-stack §2 dòng Uptime
- Vấn đề: monitor HTTP thường theo redirect và chỉ kiểm mã trạng thái → URL bị đổi thành 307 → 200 vẫn "up"; `app-ads.txt` bị sửa vẫn "up".
- Đề xuất: UptimeRobot tắt "follow redirects" (cần xác nhận gói free có tuỳ chọn này); thêm job GitHub Actions `schedule` hằng ngày chạy L7 (mã 200 + hash) trên 2 domain trong 30+ ngày — $0, khớp scope §3 "hằng ngày 30 ngày đầu".

## C. QA (test-strategy)

### [Minor] Lựa chọn P0 còn thiếu: runner unit test, lint — test-strategy §1 L1, §2 "Lint + build chặn PR"; tech-stack §2
- L1 ghi "`node:test` hoặc Vitest", tech-stack không có dòng nào cho runner unit test và linter (prettier "không chặn build", `html-validate` P1). Tiêu chí gate "mọi mục P0 có lựa chọn" chưa đạt ở 2 mục này.
- Đề xuất: chốt `node:test` (có sẵn, không thêm gói — hợp YAGNI); "Lint" = `html-validate` trên `dist/` (nâng P0) hoặc bỏ chữ "Lint" khỏi bảng chặn PR. Ghi vào tech-stack §2.

### [Minor] INP không đo được bằng Lighthouse CI — test-strategy L6, §2 dòng L6, §8 #3
- Lighthouse (lab, tải trang) không có INP. Đề xuất: CI dùng TBT làm chỉ số thay (vd. ≤ 200 ms), INP lấy số thật từ Cloudflare Web Analytics sau live; sửa câu "CWV vượt ngưỡng cũng fail" cho đúng.

### [Minor] Gate RC #8 "phiên không lỗi JS ≥ 99.5%" không có nguồn đo — test-strategy §8 #8
- Không dùng Sentry; Cloudflare Web Analytics không đo lỗi JS. Đề xuất: ghi nguồn thay thế (Playwright console-error = 0 trên mọi template + gần như không có JS) và đánh dấu chỉ số này "không đo được ở site này — thay bằng …"; 5xx lấy từ Cloudflare.

### [Minor] Nội dung lệch quyết định đã chốt — test-strategy §1 L3, §2 L4, §3, §4 M3, §5, Trạng thái
- L3 vẫn "lychee hoặc linkinator — chốt ở `/setup-confirm`" (đã chốt `linkinator`); §3 + M3 vẫn "điện thoại thật / iPhone" (đã chốt không có iPhone); §2 L4 và §5 vẫn nhắc "staging" riêng (đã chốt: preview PR vào `release/website-v2`). Sửa tại chỗ thành giá trị đã chốt; Safari iOS ghi "chỉ WebKit — rủi ro đã biết".

### [Nit] Case trạng thái nên thêm
- `HEAD` request cho URL pháp lý (crawler dùng); `/index.html` và `/about/index.html` trả 200 có canonical đúng (trùng nội dung); `_headers` / `_redirects` không bị phục vụ công khai trên Workers (trên Pages thì có — vô hại, ghi nhận).

---

## Checklist
| Ý | Đạt | Ghi chú |
|---|---|---|
| Mọi mục P0 có lựa chọn | Một phần | Thiếu runner unit test, lint (C) |
| Lựa chọn lớn có ADR (stack, hosting) | Có | ADR-0001, 0002: ≥ 2 phương án, bảng so sánh, khi nào xem lại |
| Không còn câu hỏi chặn | Có | Còn mở: domain store đang khai — không chặn, cần trước M4 |
| URL pháp lý 200 không 3xx, cả 2 domain | Một phần | Thiết kế đúng; thiếu cổng + rollback cho `github.io`, thiếu file `.txt` (Major, Minor) |
| `app-ads.txt` khớp byte | Có | Cần mở rộng so byte sang file chính sách |
| Chỉ deploy `dist/`, không lộ `docs/` trên site | Có | Repo public — `docs/` vẫn đọc được trên GitHub (Minor) |
| $0 hosting | Có | Static assets không tính request; không Worker script |
| Không secret | Có | Chỉ ghi tên `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` |
| YAGNI / khi nào nâng cấp | Có | tech-stack §4, ADR-0001 Hệ quả |
| Một nguồn sự thật | Có | Ngưỡng link về `project.md`; URL môi trường để DevOps ghi `docs/ops/` |
| Handoff | Có (test-strategy) | tech-stack / ADR không có mục Handoff — chấp nhận được cho tài liệu tham chiếu |

## Câu hỏi cho người dùng / vai trò khác
1. Kiên — repo đang public? Có chấp nhận `docs/` (budget, team, scope) công khai trên GitHub không? Không → cân nhắc repo private (Pages free cần public với tài khoản free) hoặc tách repo tài liệu.
2. BA (spec F-05) — path của chính sách công ty mới; khẳng định `/privacy-policy.html` vẫn là chính sách Burning Fire.
3. Kiên — store listing Burning Fire đang trỏ `/privacy-policy.html` hay `/Burning_Fire_Privacy_Policy.txt`? (ảnh hưởng danh sách L7; cùng câu hỏi mở về domain ở tech-stack §6).

## Bàn giao (handoff)
- **Tech Expert**: sửa tech-stack §1–§3 + ADR-0002 theo Major (manifest hash 7 file, thứ tự job, rollback Pages + Workers theo version ID) và các Minor A/B; chốt runner unit test + lint ở §2. Sau đó gọi review lại (vòng 2, cùng file này).
- **QA**: sửa test-strategy theo mục C (L1, L2/L7 manifest, L6 INP → TBT, §8 #8, chỗ lệch quyết định).
- **DevOps** (`/setup-install`, `/feature-ops`): runbook `docs/ops/` gồm rollback Pages, cron L7 hằng ngày, cấu hình UptimeRobot không theo redirect.
- **Rủi ro còn mở**: `_redirects` proxy 200 và `_headers` theo host chưa chạy thật (kiểm N1); domain store đang khai chưa rõ (trước M4).
- Backlog: không có task tương ứng — đề xuất PO giữ task `/setup-confirm` ở `In Progress` tới khi vòng 2 không còn Major.

Nguồn tài liệu Cloudflare đã đối chiếu: [Workers static assets — Redirects](https://developers.cloudflare.com/workers/static-assets/redirects/index.md) · [Workers static assets — Headers](https://developers.cloudflare.com/workers/static-assets/headers/).

---

## Vòng 2 — 2026-12-10
**Kết luận:** REQUEST CHANGES (1 Major mới, sửa tài liệu ~15–20 phút; mọi finding vòng 1 đã xử lý)
**Output được review:** tech-stack v1 · ADR-0001 v1 · ADR-0002 v1 · test-strategy (bản sửa mục C)
**Đối chiếu thêm:** `git ls-tree public/main` (= `7ddeba7`, không có `docs/`) · nội dung 7 file pháp lý tại `7ddeba7` · remote `origin` = repo private, `public` = repo cũ (khớp tech-stack §1).

### Tóm tắt
Quyết định repo private + giữ Pages nguyên **xoá gốc** Major vòng 1 (không còn deploy vào domain store). Manifest sha256 7 file, thứ tự job, rollback Workers theo version ID, ma trận N1, ràng buộc CI đều đúng và khớp giữa tech-stack ↔ ADR-0002 ↔ test-strategy (tên `site/legal-manifest.json`, GET + HEAD, TBT, lint P0). Còn 1 Major mới: 4 trang pháp lý **phụ thuộc tài nguyên ngoài file** (`assets/styles.css`, Google Fonts, `<style>` inline) mà kiến trúc chưa giữ, và CSP toàn site sẽ chặn — hash vẫn xanh nên cổng không bắt được.

### Kiểm finding vòng 1
| Finding vòng 1 | Trạng thái | Ghi chú |
|---|---|---|
| [Major] `github.io` không có cổng + rollback | Đã xử lý | P1 không deploy vào `github.io`; smoke hằng ngày + revert về `7ddeba7`; manifest 7 file; thứ tự job; rollback theo version ID (ADR-0002 Cổng chặn, Rollback) |
| [Minor] thiếu `.txt`, path chính sách công ty | Đã xử lý | 7 URL; `/privacy/`; `/privacy-policy.html` = Burning Fire |
| [Minor] `wrangler.jsonc` / quyền token | Đã xử lý | `workers_dev`, `preview_urls`, `routes` custom domain, quyền token tối thiểu (kiểm N1) |
| [Minor] `X-Robots-Tag` theo host | Đã xử lý | Kiểm N1, chấp nhận rủi ro nếu không chạy |
| [Minor] repo public lộ `docs/` | Đã xử lý | Repo private; còn branch cũ trên repo public — đã ghi rủi ro + câu hỏi cho Kiên |
| [Minor] secret preview PR | Đã xử lý | Cấm `pull_request_target`, bỏ fork, Environment `production`, `permissions` tối thiểu |
| [Nit] trạng thái · overview · HSTS | Đã xử lý | |
| [Minor] ma trận `_redirects` + người quyết | Đã xử lý | tech-stack §3 |
| [Minor] uptime không bắt 3xx | Đã xử lý | Cron L7 hằng ngày là nguồn chính |
| [Minor] runner unit + lint | Đã xử lý ở tech-stack | test-strategy L0 còn chữ cũ (xem Minor dưới) |
| [Minor] INP / [Minor] RC #8 / [Minor] lệch quyết định | Đã xử lý | |
| [Nit] case trạng thái | Đã xử lý | test-strategy §6, L8 |

### ADR-0002 sửa tại chỗ khi Accepted
**Chấp nhận được**: file chưa commit / chưa merge vào `release/website-v2`, chưa có bước nào dùng bản v0, bảng Lịch sử ghi rõ v1 + lý do. Điều kiện: từ khi merge vào branch phase, đổi quyết định (vd. dự phòng 2) → ADR mới `Supersedes 0002`, không sửa tại chỗ.

### Findings mới
#### [Major] Trang pháp lý "nguyên byte" vẫn hỏng hiển thị trên `mochigames.online` — tech-stack §1 (Cấu trúc `site/public/`), §3 `_headers`; ADR-0002 File pháp lý; test-strategy L2/L7/L8
- Vấn đề (đã kiểm tại `7ddeba7`):
  - `privacy-policy.html` nạp `assets/styles.css`; 3 trang game nạp `../assets/styles.css`. `site/public/` chỉ liệt kê `assets/games/*.webp`; CSS mới ở `site/src/styles/` → `/assets/styles.css` sẽ **404** hoặc bị **CSS mới ghi đè** (khác class) — trang pháp lý mất / sai bố cục.
  - 4 trang nạp Google Fonts (`fonts.googleapis.com` stylesheet + `fonts.gstatic.com`); `USERDATADELETIONPOLICY.html` dùng `<style>` inline. CSP `/*` trong `_headers` (chỉ cho phép beacon Cloudflare) sẽ chặn cả hai.
  - Hash HTML khớp, L7 200 → cổng **xanh giả**. Sau cutover M4, `.online` là domain duy nhất store trỏ tới.
- Tác động: `/setup-install` / FE (Codex) gặp linkinator L3 đỏ (link `../assets/styles.css`) hoặc lỗi CSP L8 mà không có quyết định sẵn → dễ "sửa" bằng cách đổi file pháp lý (cấm) hoặc nới CSP toàn site.
- Đề xuất (tech-stack §1, §3 + ADR-0002 + test-strategy):
  1. Chép thêm `assets/styles.css` bản `7ddeba7` giữ nguyên path, đưa vào manifest (mục "phụ thuộc pháp lý" hoặc thành 8 mục); CSS site mới dùng path khác (vd. `/css/site.css`) — ghi rõ path đó là **cấm dùng lại**.
  2. `_headers`: khối riêng cho 7 path pháp lý — `! Content-Security-Policy` (bỏ CSP toàn site) rồi đặt CSP riêng cho phép `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com`. Lưu ý: 2 khối cùng khai CSP sẽ bị **nối lại = 2 policy cùng áp** (chặt hơn), nên phải bỏ trước. Kiểm N1.
  3. Ma trận N1 + L8: mở 4 trang pháp lý trên preview → CSS 200, 0 lỗi CSP trong console.
  4. (Ghi nhận, không đổi trước cutover) Google Fonts trên trang pháp lý là request bên thứ ba — khác "font self-host" của site mới; xem lại khi sửa chính sách ở M4.

#### [Minor] test-strategy còn chữ cũ / lệch tech-stack — test-strategy L0, §2 dòng L7, §5 "Hash file gốc", §10, Bàn giao
- L0 "đề xuất nâng P0 — Tech Expert ghi…" (đã ghi) và **không** nói loại trừ 7 file pháp lý — Codex làm theo test-strategy sẽ chạy `html-validate` lên file pháp lý (HTML xuất từ Google Docs, chắc chắn lỗi) → đỏ hoặc bị "sửa".
- §2 dòng L7: "sau deploy chạy lại cả 2 domain, fail → `wrangler rollback`" — sai: `github.io` đỏ không phải do deploy Workers, rollback Workers vô ích. Theo ADR-0002: sau deploy chỉ L7 `.online` → rollback Workers; `github.io` chỉ ở cron hằng ngày → kiểm commit lạ trên repo public.
- §2 + §10 vẫn ghi "`*.github.io` không có rollback… finding A" — đã giải quyết bằng P1.
- §5 "ghim hash ở thời điểm N1" vs tech-stack "lấy từ `7ddeba7`" — dùng một câu: lấy từ `7ddeba7`, link tech-stack.
- Bàn giao: bỏ "ghi node:test… vào tech-stack" (đã xong).

#### [Nit] Danh sách URL pháp lý có 2 nguồn — test-strategy §5, L7
- `docs/qa/legal-urls.txt` + `site/legal-manifest.json` "phải khớp, lệch = lỗi CI". Đề xuất: 7 URL chỉ lấy từ manifest; `legal-urls.txt` chỉ ghi URL **thêm** (Legal hub, `/privacy/`) — bỏ được một bước so khớp.

#### [Nit] Cron chỉ chạy từ branch mặc định — tech-stack §2 dòng Smoke hằng ngày
- Workflow `schedule` chỉ chạy bản trên `main` repo private → tới khi `release/website-v2` merge vào `main` chưa có smoke hằng ngày cho `github.io`. Rủi ro thấp (repo public đóng băng), nhưng nên đưa workflow cron vào `main` sớm (PR riêng từ `/setup-install`) hoặc ghi rõ "bắt đầu từ M3".
- Thêm: job rollback tự động cần xử lý lần deploy đầu (chưa có `production-version.txt`) → chỉ báo lỗi, không rollback.

### Checklist vòng 2
| Ý | Đạt | Ghi chú |
|---|---|---|
| Finding vòng 1 xử lý đúng | Có | 15/15 |
| tech-stack ↔ ADR ↔ test-strategy khớp | Một phần | Manifest, GET+HEAD, TBT, lint P0 khớp; L0 loại trừ + trigger rollback lệch (Minor) |
| URL pháp lý giữ nguyên nội dung + hiển thị | Một phần | Byte HTML có; tài nguyên phụ thuộc + CSP chưa (Major) |
| Không secret | Có | Chỉ tên biến |
| $0 / YAGNI | Có | Actions private 2 000 phút — đã ghi kiểm |
| Một nguồn sự thật | Gần đủ | 2 danh sách URL (Nit) |

### Bàn giao (vòng 2)
- **Tech Expert**: sửa Major (tech-stack §1 `site/public/` + manifest phụ thuộc, §3 `_headers` CSP riêng cho path pháp lý + dòng ma trận N1; ADR-0002 mục File pháp lý). Vòng 3 chỉ cần kiểm mục này — impact Vừa.
- **QA**: sửa Minor test-strategy (L0 loại trừ, §2 L7 trigger rollback, §5, §10, Bàn giao) + Nit danh sách URL.
- **DevOps** (`/setup-install`): workflow cron vào `main` sớm; xử lý lần deploy đầu không có version cũ.
- **Rủi ro còn mở**: proxy 200 / `_headers` theo host / `! header` chưa chạy thật (N1); domain store đang khai (trước M4); branch cũ trên repo public (Kiên).
- Backlog: giữ task `/setup-confirm` `In Progress` tới khi hết Major.

---

## Vòng 3 — 2026-12-10
**Kết luận:** APPROVE WITH COMMENTS (Major vòng 2 đã xử lý; còn 3 Minor/Nit lệch chữ trong test-strategy)
**Phạm vi:** chỉ finding Major + Minor/Nit vòng 2. **Đối chiếu:** `git show 7ddeba7:<file>` (sha256 `assets/styles.css` = `17949d4e…0566`, 4 340 byte; 4 trang nạp `assets/styles.css` + Google Fonts; `USERDATADELETIONPOLICY.html` chỉ có `<style>` inline; không script / ảnh / `@import`).

### Kiểm finding vòng 2
| Finding | Trạng thái | Ghi chú |
|---|---|---|
| [Major] trang pháp lý hỏng hiển thị | Đã xử lý | `assets/styles.css` chép nguyên byte + manifest 8 mục; CSS mới `/css/site.css` (cấm ghi `/assets/styles.css`); `_headers` 5 khối path riêng đặt sau `/*` với `! Content-Security-Policy` rồi CSP pháp lý; cache dài bỏ `/assets/*`; N1 có dòng đúng 1 header CSP + dòng render đúng; khớp ADR-0002 (File pháp lý, Cổng chặn) và test-strategy L2/L4/L7 |
| [Minor] test-strategy chữ cũ | Đã xử lý | L0 loại trừ file pháp lý; §2 L7 rollback chỉ `.online`, `github.io` đỏ → kiểm repo public / revert `7ddeba7`; §10 bỏ finding A; §5 hash từ `7ddeba7`; Bàn giao gọn |
| [Nit] 2 nguồn URL | Đã xử lý | §5 + L7: manifest là nguồn duy nhất, `legal-urls.txt` chỉ URL thêm |
| [Nit] cron / lần deploy đầu | Đã xử lý | tech-stack §2 (cron vào `main` sớm); ADR-0002 Rollback (chưa có bản tốt → không rollback, fix-forward) |

Ba tài liệu khớp: tên `site/legal-manifest.json`, 8 mục, GET + HEAD, path CSS, thứ tự job, trigger rollback, N1 là nơi kiểm hiển thị. Điều kiện sửa tại chỗ ADR-0002 (chưa merge) vẫn đúng.

### Findings còn lại
- **[Minor] Test-strategy nói "4 trang" trong khi tech-stack / ADR nói 5 — test-strategy L4, L7.** `USERDATADELETIONPOLICY.html` cũng có CSP riêng (`<style>` inline) nhưng L4 / L7 chỉ liệt kê 4 trang, và "CSS / font 200" không áp cho trang này. Đề xuất: "5 trang pháp lý HTML" ở L4/L7; trang xoá dữ liệu chỉ kiểm 0 lỗi CSP + đúng 1 header CSP.
- **[Minor] Kiểm "đúng 1 header CSP" chỉ có ở N1 (tay), không có trong L8 tự động — test-strategy L8.** Cấu hình `_headers` sai (2 policy nối) có thể trôi lại sau N1 khi ai đó sửa `_headers`. Đề xuất: L8 thêm bước đọc header 5 path pháp lý (đúng 1 CSP = bản pháp lý); ghi vào L8 một dòng.
- **[Nit] test-strategy §8 dòng severity còn "hash 1 trong 7 file" — nên "1 trong 8 mục manifest".** Tương tự test-strategy §1 L2 đã đúng 8.

Không còn Major. Ba mục trên sửa tại chỗ (QA, ~5 phút), không cần vòng 4.

### Bàn giao (vòng 3)
- **QA**: sửa 2 Minor + 1 Nit trong `docs/qa/test-strategy.md`.
- **Tech Expert / người dùng**: tech-stack v2 + ADR-0002 v2 đủ điều kiện chuyển sang `/setup-install` (ADR đã Accepted).
- **Rủi ro còn mở** (N1): proxy 200 / `_headers` theo host / `! header` chưa chạy thật; domain store đang khai (trước M4); branch cũ trên repo public (Kiên).
- Backlog: đề xuất PO cho task `/setup-confirm` → `Review`/`Done` sau khi QA sửa chữ.
