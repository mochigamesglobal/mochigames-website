# ADR-0001: Sinh site tĩnh bằng script build Node (không framework)

| Mục | Giá trị |
|---|---|
| Trạng thái | Accepted (Kiên, 2026-12-10) |
| Ngày | 2026-12-10 |
| Người quyết | Kiên (chốt ở `/setup-confirm` 2026-12-10; hướng đã chọn ở `/define-debate` — scope §6) |
| Liên quan | F-01…F-09 (toàn site), ADR-0002, [tech-stack.md](../tech-stack.md) |

## Bối cảnh
- Site công ty ~6 template, 2 ngôn ngữ (EN `/`, VI `/vi/`) → ~12–20 trang + 6 file pháp lý cũ. Không backend, không đăng nhập.
- Hạn **1 tuần** (live EN 2026-12-17), 1 người duyệt (~8–10 giờ / tuần), code do Codex viết.
- Cần: một nguồn dữ liệu game (`games.json`), chữ theo ngôn ngữ (`i18n/{en,vi}.json`), sitemap + hreflang + canonical tự sinh, dữ liệu sai thì build fail.
- Hiện trạng: 1 file `index.html` viết tay + `assets/styles.css`, không có `package.json`.
- Phải quyết ngay vì mọi F-xx dựa vào "hệ thống dùng chung" (layout, i18n, script build).

## Phương án
| Tiêu chí | A: Script Node tự viết (template engine nhỏ + ajv) | B: Astro SSG | C: HTML viết tay |
|---|---|---|---|
| Đáp ứng yêu cầu | Đủ: template + JSON → `dist/`, schema fail build, sitemap/hreflang tự sinh (~150–250 dòng script) | Đủ, có sẵn i18n routing, sitemap integration, content collections + schema | Thiếu: không có một nguồn dữ liệu, hreflang / sitemap sửa tay, EN/VI dễ lệch |
| Độ phức tạp / thời gian làm | Thấp; 3 phụ thuộc (eta, ajv, ajv-formats) | Trung bình: học cấu hình, bản phụ thuộc lớn hơn nhiều; nhanh nếu đội đã quen | Thấp lúc đầu, tăng nhanh theo số trang × 2 ngôn ngữ |
| Chi phí / tháng | $0 | $0 | $0 |
| Đội đã quen | FE (Codex) đề xuất; HTML/CSS là thứ đang có | Chưa dùng trong repo | Đang dùng |
| Rủi ro / khó đảo ngược | Script tự viết phải bảo trì; template + JSON chuyển sang Astro được (dữ liệu giữ nguyên) | Nâng major framework định kỳ; nhiều gói hơn cần audit | Trùng lặp, lỗi SEO khó phát hiện |
| Kiểm soát output (file pháp lý nguyên byte) | Toàn quyền: `public/` chép nguyên | Có (`public/`) | Có |

## Quyết định
Chọn **A — script Node** vì đủ yêu cầu ở quy mô < 30 trang, ít phụ thuộc nhất, kịp hạn 1 tuần, và dữ liệu (`games.json`, `i18n/*.json`) là định dạng trung lập, chuyển sang B sau này không mất công nhập liệu.

**4 điều kiện bắt buộc** (chốt ở debate, Tech review kiểm từng điều):
1. Script **chỉ ghi `site/dist/`**; chỉ `dist/` được deploy.
2. Tự sinh `sitemap.xml`, `<link rel="alternate" hreflang>` (en, vi, x-default), `<link rel="canonical">` trỏ `https://mochigames.online/...`.
3. `games.json` và `i18n/{en,vi}.json` có JSON Schema (ajv, draft 2020-12); sai schema hoặc VI thiếu khoá của EN → **exit ≠ 0**.
4. Điều kiện nâng cấp ghi trong ADR này (mục Hệ quả).

Thêm: template engine phải **auto-escape** (chữ từ JSON không phá HTML); file pháp lý trong `public/` **không đi qua template / minify / format**, sha256 khớp `site/legal-manifest.json` (ADR-0002). Test của script: `node:test` (không thêm gói).

## Hệ quả
- Tốt: build < 1 giây, không runtime JS bắt buộc, dễ đạt Lighthouse ≥ 90; review đơn giản.
- Phải chấp nhận: tự bảo trì script (giới hạn ≤ 200 dòng / file, tách module); không có hot-reload xịn (dùng `node --watch` + server tĩnh đơn giản hoặc `wrangler dev`).
- **Khi nào xem lại → chuyển Astro (ADR mới thay thế)**: có blog / tin tức, **hoặc** > 30 trang, **hoặc** script build > ~400 dòng / cần MDX, ảnh responsive tự động, hoặc component tương tác.

## Lịch sử thay đổi
| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| v0 | 2026-12-10 | Tạo từ `/setup-confirm all` |
| v1 | 2026-12-10 | Theo [review vòng 1](../../reviews/website-v2-arch-review.md): bỏ "chờ chốt" (trạng thái thống nhất Accepted); file pháp lý không qua minify / format, khớp manifest; chốt `node:test` |
