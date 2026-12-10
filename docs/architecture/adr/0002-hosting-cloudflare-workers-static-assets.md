# ADR-0002: Host trên Cloudflare Workers static assets, giữ GitHub Pages của repo public song song

| Mục | Giá trị |
|---|---|
| Trạng thái | Accepted (Kiên, 2026-12-10) |
| Ngày | 2026-12-10 |
| Người quyết | Kiên (Cloudflare bắt buộc theo brief — scope §2, §6; repo private + giữ Pages nguyên — quyết định 2026-12-10) |
| Liên quan | F-05, F-06, F-09, ADR-0001, [tech-stack.md](../tech-stack.md) |

## Bối cảnh
- Brief bắt buộc Cloudflare; ngân sách hosting **$0**; domain chính thức `mochigames.online`.
- Store listing + ad network đang trỏ URL trên `mochigamescoltd-arch.github.io`: 4 trang chính sách (trong đó `/privacy-policy.html` là **chính sách Burning Fire**), `USERDATADELETIONPOLICY.html`, `app-ads.txt`, `Burning_Fire_Privacy_Policy.txt`. Các URL này phải trả **200, không 3xx, nội dung nguyên byte** trên **cả 2 domain** — 3xx / 404 / đổi nội dung có thể làm store gỡ app hoặc mất xác minh `app-ads.txt` (mất doanh thu ads).
- Repo `mochigamescoltd-arch/mochigamescoltd-arch.github.io` là **public**; `static.yml` upload cả repo (`path: '.'`) lên Pages. Đưa `docs/` (budget, team, scope) vào đây sẽ công khai → Kiên chọn chuyển code + docs sang repo **private** `mochigamesglobal/mochigames-website`.
- `app-ads.txt` hiện ghi `OWNERDOMAIN=mochigames.store` — không đổi tới cutover M4.

Tài liệu Cloudflare đã kiểm (2026-12-10): `html_handling` mặc định `auto-trailing-slash` trả **307** từ `/file.html` → `/file`; `none` trả 200 cho `/file.html` nhưng `/folder/` **không** tự map `index.html` (rơi vào `not_found_handling`). Request tới static asset miễn phí, không giới hạn; Free: ≤ 20 000 file, ≤ 25 MiB / file. `_redirects` hỗ trợ redirect 301/302/303/307/308 và **proxy 200** (đường dẫn nội bộ). `_headers` áp cho asset (không áp cho response của Worker script). Preview: `wrangler versions upload --preview-alias <tên>`.

## Phương án
| Tiêu chí | A: Workers static assets (không Worker script) | B: Cloudflare Pages | C: Giữ GitHub Pages (+ DNS Cloudflare) |
|---|---|---|---|
| Đáp ứng yêu cầu | Đủ; `.html` trả 200 khi `html_handling: none`; cần `_redirects` proxy cho URL thư mục | Đủ; nhưng Pages mặc định cũng chuẩn hoá `.html` → URL không đuôi bằng redirect (*cần kiểm*, cùng rủi ro 3xx) | Không đáp ứng brief (Cloudflare chỉ làm DNS); không preview theo PR; Pages free cần repo public → lộ `docs/` |
| Độ phức tạp / thời gian làm | Thấp: `wrangler.jsonc` + 2 lệnh CI | Thấp | Thấp nhất |
| Chi phí / tháng | $0 (asset miễn phí, không giới hạn) | $0 (free có giới hạn build / tháng) | $0 |
| Preview theo PR | `versions upload --preview-alias` | Có sẵn (branch preview) | Không |
| Rollback | `wrangler rollback <version-id>` | Rollback trong dashboard | Revert commit |
| Hướng đi của nhà cung cấp | Cloudflare khuyến nghị Workers cho dự án mới | Vẫn hỗ trợ, ít tính năng mới | — |
| Rủi ro / khó đảo ngược | Thấp; đổi sang B chỉ là đổi lệnh deploy (`dist/` giữ nguyên) | Thấp | — |

Cách chạy song song domain cũ — 2 phương án:
| Tiêu chí | P1: Repo public **giữ nguyên** `main` + `static.yml` (chọn) | P2: Pages build từ `site/dist/` cùng pipeline (bản v0) |
|---|---|---|
| Rủi ro làm hỏng URL store | Gần 0: không deploy gì vào `github.io` | Cao nhất đúng lúc đổi nguồn deploy + `git mv` |
| Cần cổng / rollback riêng cho Pages | Không (chỉ smoke hằng ngày) | Có: thứ tự job, rollback Pages |
| Repo private được | Có | Không (Pages free cần public) |
| Hệ quả | 2 bản file pháp lý (repo public + `site/public/`) → giữ khớp bằng manifest sha256 | 1 bản |

## Quyết định
Chọn **A — Workers static assets, không Worker script**, và **P1 — repo public giữ nguyên tới cutover**, vì đúng brief, $0, có preview + rollback, kiểm soát được hành vi `.html`, và không chạm domain store đang dùng.

Cấu hình bắt buộc (chi tiết `wrangler.jsonc` + quyền token: [tech-stack §3](../tech-stack.md#3-cấu-hình-cloudflare-đề-xuất-cần-kiểm-ở-setup-verify)):
- `assets.directory = "./dist/"`, `html_handling = "none"`, `not_found_handling = "404-page"`; **không** khai `main`. `workers_dev: true`, `preview_urls: true`, custom domain `mochigames.online` khai trong `routes` (`custom_domain: true`).
- Build sinh `_redirects`: proxy 200 cho mỗi URL thư mục (`/ /index.html 200`, `/vi/ /vi/index.html 200`, …) + 301 cho bản thiếu `/` (`/vi /vi/ 301`).
- `_headers`: header bảo mật (CSP cho phép beacon Cloudflare Web Analytics; HSTS `max-age` ngắn, không `includeSubDomains` / `preload`), `X-Robots-Tag: noindex` cho host `*.workers.dev` (khớp theo host — kiểm N1). **5 trang pháp lý HTML** có khối riêng đặt **sau** khối `/*`: `! Content-Security-Policy` rồi CSP pháp lý (cho phép `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`, `font-src https://fonts.gstatic.com`) — không gỡ trước thì 2 CSP bị nối = cùng áp, chặn font + `<style>` inline. Mẫu + lý do: [tech-stack §3](../tech-stack.md#3-cấu-hình-cloudflare-đề-xuất-cần-kiểm-ở-setup-verify).

**File pháp lý + manifest**:
- 7 file (`privacy-policy.html`, `goldrush/privacy-policy.html`, `iosgoldrush/privacy-policy.html`, `mowrush/privacy-policy.html`, `USERDATADELETIONPOLICY.html`, `app-ads.txt`, `Burning_Fire_Privacy_Policy.txt`) được **chép** (không đổi byte, giữ path) từ repo public commit `7ddeba7` vào `site/public/`.
- **Phụ thuộc** (kiểm `git show 7ddeba7:<file>`, 2026-12-10): cùng origin chỉ có `assets/styles.css` (nạp bởi `privacy-policy.html` + 3 trang game; không `@import` / `url()` bên trong) → chép nguyên byte, giữ path. Ngoài origin: Google Fonts (`fonts.googleapis.com` stylesheet Nunito, `fonts.gstatic.com`) ở 4 trang → không chép được, cho phép qua CSP pháp lý. Inline: `<style>` trong `USERDATADELETIONPOLICY.html`. Không có script, ảnh, `style=`. Path `/assets/styles.css` dành riêng cho file này; CSS site mới ở `/css/site.css`.
- `site/legal-manifest.json` ghi sha256 của **8 mục** (7 file + `assets/styles.css`) **lấy từ repo public** (không từ bản chép). Sửa manifest chỉ khi Kiên duyệt đổi file pháp lý.
- Cloudflare Web Analytics chèn tay trong template, **không** auto-inject (sửa byte HTML → trang pháp lý lệch hash).
- `/privacy-policy.html` **giữ là chính sách Burning Fire**. Chính sách công ty mới ở path mới `/privacy/`; link "Privacy" chung trỏ tới đây.

**Cổng chặn**:
- L2 (PR + `main`, trước deploy): mọi mục manifest (8) trong `dist/` khớp → lệch = fail.
- L7 (sau deploy, trên domain): mọi mục manifest (7 URL pháp lý + `/assets/styles.css`), `GET` + `HEAD`, không theo redirect → 200 + sha256 khớp manifest; thêm `/` + `/vi/` = 200.
- Hash không bắt lỗi hiển thị → N1 (preview rồi production) kiểm thêm: 5 trang pháp lý có đúng 1 header CSP pháp lý, CSS + font 200, 0 lỗi CSP console ([ma trận N1](../tech-stack.md#ma-trận-kiểm-n1-setup-verify-trên-preview-rồi-production)). Lỗi CSP → sửa `_headers`, không sửa file pháp lý, không nới CSP `/*`.
- Thứ tự job `main`: build → unit test + lint + L2 → `wrangler deploy` → L7 `mochigames.online` → xanh: ghi version ID vào job summary + artifact `production-version.txt`; đỏ: rollback (dưới).
- Smoke hằng ngày (workflow `schedule`, repo private): L7 cho **cả** `mochigames.online` và `mochigamescoltd-arch.github.io` suốt thời gian song song.

**Rollback**:
- Workers: `npx wrangler rollback <version-id> --message "<lý do>"` với version ID của bản production tốt gần nhất (lấy từ artifact / job summary, hoặc `wrangler deployments list`). **Không** gọi `rollback` không tham số — preview PR cũng tạo version trên cùng Worker. Rollback tự động trong job khi L7 đỏ; tay khi smoke hằng ngày đỏ.
- **Chưa có bản tốt trước đó** (lần deploy production đầu, hoặc artifact `production-version.txt` hết hạn và `wrangler deployments list` không có bản production nào đã qua L7): job **không rollback** — báo đỏ (email Actions tới Kiên), giữ nguyên, sửa bằng PR mới (fix-forward). Chấp nhận được vì trước cutover M4 store vẫn trỏ `github.io`; `.online` lỗi không ảnh hưởng store. Artifact hết hạn nhưng `deployments list` còn bản đã qua L7 (đối chiếu job summary) → rollback tay về version đó.
- GitHub Pages (repo public): không deploy nên không cần rollback thường xuyên. Smoke hằng ngày đỏ trên `github.io` → kiểm commit mới trên `public/main`; có commit lạ → revert về `7ddeba7` (người có quyền repo public làm, theo runbook `docs/ops/`).

**Chạy song song ≥ 30 ngày**:
- Canonical mọi trang mới trỏ `mochigames.online`.
- Repo public đóng băng (đề xuất branch protection `main`). Không `git mv`, không đổi `static.yml`.
- Cutover (≥ 2027-01-16, M4): Kiên sửa store listing + (nếu cần) `OWNERDOMAIN` trong `app-ads.txt` ở **cả 2 repo** + cập nhật manifest → ad network xác minh → mới tắt Pages repo public. Runbook ở `docs/ops/` (DevOps).

**Phương án dự phòng** (nếu `_redirects` proxy 200 không phục vụ `/` khi `html_handling: none`; ma trận kiểm + người quyết: [tech-stack §3](../tech-stack.md#ma-trận-kiểm-n1-setup-verify-trên-preview-rồi-production)):
1. Giữ `auto-trailing-slash` cho trang mới và dùng `_redirects` proxy 200 riêng cho 7 URL pháp lý (vd. `/privacy-policy.html /privacy-policy 200`) — kiểm không ra 307. Tech Expert quyết trong ngày N1, báo Kiên.
2. Thêm Worker script nhỏ map `/x/` → `/x/index.html` — tốn request Worker (Free 100 000 / ngày), **cần ADR mới + Kiên duyệt**.

## Hệ quả
- Tốt: $0; preview mỗi PR; rollback một lệnh theo version ID; `docs/` và thư mục nội bộ không lên **site** (chỉ `dist/`) và không công khai trên GitHub (repo private); domain store không bị chạm tới cutover.
- Phải chấp nhận: `_redirects` sinh tự động phải đúng (thiếu dòng → 404); 2 bản file pháp lý tới cutover (giữ khớp bằng manifest + smoke hằng ngày); GitHub Actions private có giới hạn phút miễn phí (*giả định* 2 000 phút / tháng — kiểm); token Cloudflare cần thêm quyền zone (custom domain trong `routes`); secret `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` do Kiên tạo và nhập (chỉ ghi tên), token production trong Environment `production`; CI không dùng `pull_request_target`, bỏ preview cho PR từ fork.
- Khi nào xem lại: cần xử lý phía server (form liên hệ, A/B) → thêm Worker script (ADR mới); > 20 000 file hoặc file > 25 MiB; Cloudflare đổi chính sách free tier cho static assets.

## Lịch sử thay đổi
| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| v0 | 2026-12-10 | Tạo từ `/setup-confirm all` |
| v1 | 2026-12-10 | Theo [review vòng 1](../../reviews/website-v2-arch-review.md) + quyết định Kiên (chưa merge nên sửa tại chỗ, không tạo ADR mới): thay "Pages build từ `site/dist/`" bằng giữ repo public nguyên; manifest sha256 7 file; thứ tự job; rollback theo version ID; `/privacy/` mới; trạng thái thống nhất |
| v2 | 2026-12-10 | Theo [review vòng 2](../../reviews/website-v2-arch-review.md#vòng-2--2026-12-10) (chưa merge nên sửa tại chỗ; từ khi merge vào `release/website-v2`, đổi quyết định → ADR mới `Supersedes 0002`): phụ thuộc trang pháp lý (`assets/styles.css` nguyên byte, manifest 8 mục, CSS mới `/css/site.css`); CSP riêng 5 trang pháp lý bằng `! Content-Security-Policy`; kiểm hiển thị N1; beacon không auto-inject; rollback khi chưa có bản tốt trước đó |
