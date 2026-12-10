# Chiến lược test — website-v2

| Mục | Nội dung |
|---|---|
| Trạng thái | Draft (chờ người dùng duyệt tại `/setup-gate`) — đã sửa theo expert review mục C (2026-12-10) |
| Nguồn | [scope-website-v2](../plan/scope-website-v2.md) (Approved) · `.kcgames/project.md` mục `## Ngưỡng Gate` · `qa-web/references/web-test-matrix.md` · [review](../reviews/website-v2-arch-review.md) |
| Phạm vi | Site tĩnh HTML + script build Node → `site/dist/`, Cloudflare Workers static assets, EN `/` + VI `/vi/`, không backend / form / đăng nhập, CI GitHub Actions. Mã nguồn ở repo private `mochigamesglobal/mochigames-website`; repo public `mochigamescoltd-arch.github.io` giữ nguyên GitHub Pages (không đổi) ≥ 30 ngày |
| Không test | API, phân quyền, IDOR, upload, mobile app (site không có) — bỏ các mục đó của ma trận |

## 1. Mức test và công cụ

Phiên bản do `/setup-install` ghim trong `package.json`, không ghi ở đây. Không thêm framework ngoài bảng khi chưa được đồng ý.

| # | Mức | Kiểm gì | Công cụ | Môi trường | Tính năng |
|---|---|---|---|---|---|
| L0 | Lint | `html-validate` (P0, theo tech-stack §2) trên `dist/`, **loại trừ các file pháp lý trong `site/legal-manifest.json`** (HTML xuất từ Google Docs, giữ nguyên byte, không sửa để qua lint) | `html-validate` | CI | tất cả |
| L1 | Unit — script build | Schema `games.json` + `i18n/{en,vi}.json` (thiếu field / sai kiểu → build fail); sinh sitemap, hreflang, canonical (đủ cặp EN↔VI, URL tuyệt đối đúng domain); khoá i18n EN và VI khớp nhau | `node:test` (có sẵn trong Node, không thêm gói) | CI | F-02, F-07, F-09 |
| L2 | Kiểm build output | Chỉ `site/dist/` được deploy, không chứa `docs/`, `.agents/`, `.codex/`, `.kcgames/`; có `_headers`, `404.html`, `sitemap.xml`; 8 mục (7 file pháp lý + `assets/styles.css`) trong `site/legal-manifest.json` có trong `dist/` đúng path và **giống từng byte file gốc** | Script shell / Node trong repo | CI | F-05, F-06 |
| L3 | Link checker | Link nội bộ không chết (cả `/` và `/vi/`), link store đúng định dạng; link ngoài chỉ cảnh báo (không chặn PR) | `linkinator` (đã chốt) | CI trên `dist/` | tất cả |
| L4 | E2E smoke | Home, About, Games, Services, Legal hub, `/privacy/` (chính sách công ty mới), 404 tải được, không lỗi console đỏ; language switcher EN↔VI giữ đúng trang tương ứng; CTA mailto có đúng địa chỉ; thẻ game có link store; **5 trang pháp lý HTML (`privacy-policy.html`, 3 trang game, `USERDATADELETIONPOLICY.html`) render đúng trên `.online`**: `assets/styles.css` và font tải 200 (4 trang nạp CSS; `USERDATADELETIONPOLICY.html` chỉ style inline), 0 lỗi CSP trong console (manifest gồm cả `assets/styles.css` bản `7ddeba7`) | Playwright | CI trên preview PR | F-01…F-04, F-07 |
| L5 | Trợ năng | WCAG 2.2 AA mọi template ở EN và VI: 0 vi phạm Serious/Critical; thêm kiểm bàn phím (Tab, focus nhìn thấy, skip link), zoom 200% | `@axe-core/playwright` | CI | tất cả |
| L6 | Hiệu năng | Lighthouse mobile: Performance và Accessibility ≥ 90; LCP ≤ 2.5 s; CLS ≤ 0.1; **TBT ≤ 200 ms thay INP** (Lighthouse lab không đo được INP). INP thật lấy từ Cloudflare Web Analytics sau live (xem §8 #3). Trang đo: `/`, `/vi/`, `/services/`, `/games/` | Lighthouse CI | CI trên preview PR | F-01…F-03 |
| L7 | Smoke pháp lý | Danh sách URL pháp lý lấy **duy nhất từ `site/legal-manifest.json`** (8 mục: `privacy-policy.html` = chính sách Burning Fire, `goldrush/`, `iosgoldrush/`, `mowrush/privacy-policy.html`, `USERDATADELETIONPOLICY.html`, `app-ads.txt`, `Burning_Fire_Privacy_Policy.txt`; `assets/styles.css` — CSS mà trang pháp lý nạp). Mỗi URL, trên **cả** `mochigames.online` và `mochigamescoltd-arch.github.io`, bằng **GET và HEAD**: trả **đúng 200, không 3xx**; `Content-Type` hợp lý (`app-ads.txt`, `.txt` là `text/plain`); **hash (sha256) khớp manifest cho mọi mục** (không chỉ `app-ads.txt`). URL không thuộc manifest (Legal hub, `/privacy/`) ghi thêm ở `docs/qa/legal-urls.txt`. Hiển thị 4 trang HTML (CSS / font 200, 0 lỗi CSP) kiểm ở L4 | `curl` + `sha256sum` trong script | preview PR (trên domain preview), production sau deploy; **job cron GitHub Actions chạy hằng ngày** (200 không 3xx + so hash) trong 30 ngày đầu và suốt thời gian repo public còn Pages | F-05, F-06 |
| L8 | SEO / header | Mỗi trang có title, meta description, canonical, OG, hreflang; `_headers` (CSP…) có trên response; 5 path pháp lý HTML có **đúng 1** header `Content-Security-Policy` (CSP riêng pháp lý, không bị nối với CSP chung); CSP không chặn font self-host / Cloudflare Web Analytics; `/index.html`, `/about/index.html` trả 200 và canonical trỏ đúng URL chuẩn; `_headers` / `_redirects` không bị phục vụ công khai trên Workers (trên Pages thì có — vô hại, ghi nhận) | Playwright (đọc DOM + response header) | CI | F-09 |
| L9 | Test tay | Xem mục 4 | Người | Preview PR | F-01…F-07 |

Mức L0–L8 là tự động hoá — **phiên chính giao Codex viết** (`kcgames codex test`); QA chỉ liệt kê, không tự viết code test.

## 2. Cái gì chặn PR, cái gì chặn deploy

Không có staging riêng: preview của PR vào `release/website-v2` đóng vai staging.

| Kiểm | Chặn PR (CI bắt buộc xanh) | Chặn deploy production | Ghi chú |
|---|---|---|---|
| L0 lint (`html-validate`) + build | Có | — | |
| L1 unit script build | Có | — | |
| L2 kiểm build output (gồm hash 8 mục manifest) | Có | Có | Chạy lại trên artifact sắp deploy |
| L3 link nội bộ | Có | — | Link ngoài: cảnh báo |
| L4 E2E smoke | Có (trên preview) | Có (smoke trên preview của PR release trước khi merge vào main) | |
| L5 axe (Serious/Critical = 0) | Có | — | Moderate/Minor: ghi, xử lý theo mức |
| L6 Lighthouse ≥ ngưỡng | Có | — | Fail khi Performance hoặc Accessibility < 90, hoặc LCP / CLS / TBT vượt ngưỡng. INP không chặn PR (chỉ đo sau live) |
| L7 smoke GET + HEAD 200 + hash 8 mục manifest | Có (trên preview) | **Có — cổng cứng** | Fail → không deploy; sau deploy chạy lại trên `mochigames.online`, fail → `wrangler rollback`. `github.io` chỉ kiểm ở cron hằng ngày (lỗi không do Workers): đỏ → báo Kiên, kiểm repo public còn public + không có commit lạ, revert về `7ddeba7` |
| L8 SEO / header | Có | — | |
| L9 test tay | — | Có (checklist N6 ký trước M3) | Người dùng xác nhận |

Lighthouse có thể dao động giữa các lần chạy: lấy trung vị 3 lần; rớt dưới ngưỡng do nhiễu → chạy lại 1 lần trước khi coi là fail (ghi vào PR).

## 3. Ma trận trình duyệt / thiết bị

Rút từ `web-test-matrix.md`. Site tĩnh, không form → không cần Safari macOS hay 2 bản Safari iOS; thêm thì ghi giả định.

| Trình duyệt / thiết bị | Breakpoint | Cách test | Phạm vi |
|---|---|---|---|
| Chrome desktop (mới nhất) | 1440 · 1024 | Playwright (tự động) | Mọi template, EN + VI |
| Chrome (giả lập mobile / Android) | 360 | Playwright (tự động) | Mọi template, EN + VI |
| Firefox desktop (mới nhất) | 1440 | Playwright (tự động) | L4 smoke |
| Edge desktop (mới nhất) | 1440 | Playwright (tự động, kênh Edge) | L4 smoke |
| Safari iOS (bản mới nhất) | 390 · 768 | **Chỉ Playwright WebKit** (tự động) — không có iPhone thật; rủi ro đã biết, ghi trong biên bản Gate RC | Home, Games, Services, switcher, link store |

Breakpoint theo scope: 360 · 768 · 1024 · 1440. Kiểm thêm: chữ VI dài hơn EN không tràn / vỡ nút, zoom 200%, không cuộn ngang. Không dark mode (ngoài phạm vi).

## 4. Test tay (người)

| # | Việc | Ai | Khi nào |
|---|---|---|---|
| M1 | Đọc toàn bộ nội dung VI: đúng nghĩa, thuật ngữ ngành giữ tiếng Anh theo glossary, không còn chữ EN lẫn ngoài ý muốn, không lỗi dấu | Kiên | Sau khi VI live (≤ 2026-12-20) và trước khi xin duyệt VI |
| M2 | Duyệt nội dung EN (đúng sự thật, không bịa số liệu, pháp nhân MOCHIGAMES / KCGAMES đúng theo từng game) | Kiên | N3 (2026-12-13) |
| M3 | Mở preview trên Android thật (nếu có) hoặc trình duyệt máy tính ở chế độ mobile: cuộn, bấm switcher, bấm link Play Store / App Store, bấm mailto mở đúng app mail. Safari iOS không có thiết bị thật (xem §3) | Kiên | N6 (2026-12-16) |
| M4 | Đối chiếu `games.json` với trang store thật (tên, icon, link) — dữ liệu agent tra | Kiên | N2 |
| M5 | Mở từng URL chính sách cũ trong store listing hiện tại trên cả 2 domain | QA (agent) + Kiên xác nhận | Trước M3 live |
| M6 | Kiểm bàn phím + trình đọc màn hình nhanh (VoiceOver / NVDA) ở Home và Services | QA | N6 |
| M7 | Xem Cloudflare Web Analytics nhận được lượt truy cập sau deploy | DevOps / Kiên | Sau M3 |

## 5. Dữ liệu và môi trường test

| Mục | Giá trị |
|---|---|
| Môi trường | dev (máy) · **preview theo PR** (Workers; preview của PR vào `release/website-v2` = staging) · production chỉ smoke chỉ đọc (L7 + L4 rút gọn) |
| URL | Chưa có — DevOps ghi vào `docs/ops/environments.md` rồi QA tham chiếu (không chép lại) |
| Tài khoản | Không cần (không đăng nhập) |
| Dữ liệu mẫu | `games.json` thật (do người dùng duyệt) + một bộ `games.fixture.json` trong thư mục test: 0 game, 1 game, 12 game, tên dài, thiếu screenshot, game chưa có chính sách — để kiểm trạng thái trống / nhiều / dài |
| Danh sách URL pháp lý | Nguồn duy nhất: `site/legal-manifest.json` (file + hash, cho L2 / L7). `docs/qa/legal-urls.txt` chỉ ghi URL **thêm** không thuộc manifest (Legal hub, `/privacy/`) — không lặp lại 7 URL |
| Hash file gốc | Lấy từ commit `7ddeba7` (xem tech-stack); đổi nội dung các file này chỉ qua `/pm-change` |
| Uptime | UptimeRobot (free) cho báo sập; UptimeRobot có thể theo redirect nên **không** thay L7 — cron GitHub Actions hằng ngày (L7) là nguồn bắt 3xx / đổi nội dung |
| Dữ liệu cá nhân | Không dùng dữ liệu thật; mailto chỉ kiểm thuộc tính `href`, không gửi thư |

## 6. Trạng thái màn hình cần có case

Mặc định · danh sách game trống / nhiều / chữ dài · ảnh game lỗi hoặc thiếu (có fallback, không vỡ) · 404 (URL sai, kể cả `/vi/xyz`) · JS tắt (nội dung chính vẫn đọc được — site tĩnh) · mạng chậm Slow 3G (LCP, không nhảy bố cục) · trailing slash và không slash (`/services` ↔ `/services/` — kiểm `html_handling` của Workers) · URL `.html` cũ của chính sách · `HEAD` request cho URL pháp lý (crawler dùng) · `/index.html` và `/about/index.html` (200, canonical đúng) · `_headers` / `_redirects` không truy cập được công khai.

## 7. Bảo mật mức QA (rút gọn)

Không lộ `docs/`, `.agents/`, `.codex/`, `.git`, `.env*` qua URL (thử vài path trên preview, phải 404) · `_headers` có CSP, `X-Content-Type-Options`, `Referrer-Policy` · không secret / token trong `dist/` (grep) · mailto không lộ thêm dữ liệu · không script bên thứ ba ngoài Cloudflare Web Analytics.

## 8. Tiêu chí Gate RC (theo `project.md`)

| # | Điều kiện | Cách chứng minh |
|---|---|---|
| 1 | 100% test P0 / P1 đạt (P0 = F-01…F-07, F-09; P1 = F-08 nếu có làm) | Test plan + báo cáo CI |
| 2 | 0 bug Critical / High mở (Blocker cũng 0) | `docs/qa/bugs/` |
| 3 | Lighthouse mobile Performance + Accessibility ≥ 90; LCP ≤ 2.5 s · CLS ≤ 0.1 · TBT ≤ 200 ms (thay INP trong CI). **INP ≤ 200 ms** là ngưỡng của `project.md`: chỉ kiểm được bằng số thật từ Cloudflare Web Analytics sau live → trước live đạt bằng TBT; sau live theo dõi INP, vượt ngưỡng → ghi Bug Major | `docs/qa/lighthouse-<trang>.json` + Cloudflare Web Analytics (sau live) |
| 4 | axe: 0 vi phạm Serious/Critical trên mọi template EN + VI; WCAG 2.2 AA | Báo cáo axe |
| 5 | L7: 100% URL pháp lý + `app-ads.txt` trả 200 (không 3xx) bằng GET + HEAD trên cả 2 domain; **hash cả 8 mục khớp** `site/legal-manifest.json` | Log smoke |
| 6 | Link checker (`linkinator`): 0 link nội bộ chết | Log CI |
| 7 | Test tay M1–M6 xong, Kiên xác nhận (EN trước M3; VI trước khi tuyên bố VI live) | Biên bản trong test plan |
| 8 | Smoke production sau deploy xanh; 5xx ≤ 0.5% (từ Cloudflare Analytics). **Tiêu chí "phiên không lỗi JS ≥ 99.5%" không đo được ở site này** (không Sentry; Cloudflare Web Analytics không đo lỗi JS) → thay bằng: console error = 0 trên mọi template EN + VI trong E2E (L4) trước live. Sau live chưa có công cụ đo lỗi JS thật — **hạn chế đã biết**; site gần như không có JS nên rủi ro thấp | Log E2E + Cloudflare Analytics |

Kết luận phát hành theo thang: PASS / PASS WITH KNOWN ISSUES / FAIL. Có Blocker / Critical mở → FAIL. Severity theo `KCGAMES.md` và `qa-web`; riêng site này **URL pháp lý hoặc `app-ads.txt` trả khác 200, hoặc hash 1 trong 8 mục manifest lệch = Blocker** (mất doanh thu ads / store gỡ app).

## 9. Hồi quy

`docs/qa/regression.md` (QA lập khi có test plan): L7 + L4 smoke + case của mỗi bug đã sửa. Mỗi lần đổi nội dung `games.json` hoặc file policy chạy L2, L3, L7. Sau cutover M4 (sửa store listing + `OWNERDOMAIN`) chạy lại L7 trên domain mới và theo dõi uptime; cron L7 hằng ngày chạy suốt ≥ 30 ngày repo public còn Pages.

## 10. Câu hỏi mở và rủi ro đã biết

_Đã chốt 2026-12-10 (Kiên):_
1. Không dựng staging riêng — preview theo PR; preview của PR vào `release/website-v2` = staging. Mọi chỗ "staging" trong tài liệu này = preview đó.
2. Không có iPhone thật → Safari iOS chỉ qua Playwright WebKit; **rủi ro đã biết**, ghi trong biên bản Gate RC.
3. Link checker: `linkinator`. Unit test: `node:test`. Uptime: UptimeRobot free + cron GitHub Actions hằng ngày chạy L7.
4. Mã nguồn ở repo private `mochigamesglobal/mochigames-website`; repo public giữ GitHub Pages ≥ 30 ngày.

_Rủi ro còn mở:_ Safari iOS chưa test trên máy thật · Lighthouse dao động · chưa đo được lỗi JS sau live · URL môi trường chưa có.

## Lịch sử thay đổi

| Ngày | Thay đổi |
|---|---|
| 2026-12-10 | Sửa theo expert review mục C: chốt `linkinator`, `node:test`, thêm L0 lint; bỏ staging riêng và iPhone thật; L7 so hash 7 file theo `legal-manifest.json`, GET + HEAD, cron hằng ngày + UptimeRobot; TBT thay INP trong CI; Gate RC #8 đổi nguồn đo lỗi JS; thêm case `/index.html`, `HEAD`, `_headers`; thêm repo private + `/privacy/` |
| 2026-12-10 | Sửa theo expert review vòng 2 (Minor + Nit): L0 loại trừ file pháp lý; §2 L7 rollback chỉ cho `.online`, `github.io` đỏ → báo Kiên / revert `7ddeba7`; bỏ rủi ro "github.io không có rollback"; hash lấy từ `7ddeba7`; danh sách URL pháp lý một nguồn = manifest; thêm kiểm render 4 trang pháp lý (CSS / font 200, 0 lỗi CSP) vào L4 / L7; bỏ việc đã xong khỏi Bàn giao |
| 2026-12-10 | Sửa theo expert review vòng 3: kiểm render + CSP riêng cho cả 5 trang pháp lý HTML (thêm `USERDATADELETIONPOLICY.html`); L8 tự động kiểm đúng 1 header CSP trên 5 path pháp lý; §8 Blocker theo 8 mục manifest |

## Bàn giao (handoff)

| Tới | Việc |
|---|---|
| Tech Expert / DevOps (`/setup-confirm`, `/setup-install`) | Khung test chạy xanh trong CI; script L7 là bước chặn deploy + job cron hằng ngày; sinh `site/legal-manifest.json` |
| Codex (qua phiên chính) | Viết test tự động L0–L8 (không phải QA viết) |
| Product Owner | Backlog: thêm task QA lập `legal-urls.txt`, `games.fixture.json`, test plan F-xx |
| Rủi ro còn mở | Xem mục 10 |

Backlog: (chưa có task) — đề xuất PO thêm task QA "test plan website-v2 + legal-urls.txt".
