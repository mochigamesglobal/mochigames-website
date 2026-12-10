# Sổ thay đổi — CR / NR / Bug

> Ghi bởi lệnh `/pm-change` (phiên chính). Mã tăng dần, không dùng lại: `CR-xxx` đổi feature đã có · `NR-xxx` feature mới · `BUG-xxx` (bug report ở `docs/qa/bugs/`).
> Quyết định: Làm ngay (phase hiện tại) · Phase sau · Không làm (ghi lý do) · Chờ thông tin.

## Đợt change (mỗi lần chốt `/pm-change` = một phase → branch `release/change-<tên>`)
> Giữ đúng tên cột — `kcgames update` / `kcgames phase sync` đọc bảng này: dòng `Approved` chưa có branch → tạo branch phase + chuyển PR đang mở.
> Trạng thái: `Draft` (đang phân tích, chưa chốt) · `Approved` (người dùng đã chốt → có branch phase) · `Gộp vào change-<tên>` (gộp vào phase đang mở, không tạo branch riêng).
> Task của đợt change ghi `change-<tên>` ở cột **Phase** của backlog.

| Change | Trạng thái | Ngày chốt | Gồm | Branch phase |
|---|---|---|---|---|
| change-website-v2 | Gộp vào scope-website-v2 (Approved 2026-12-10) | 2026-12-10 | NR-001, CR-001, NR-002, NR-003, CR-002, NR-004, BUG-001 | release/website-v2 |

## Chi tiết từng ý
> Yêu cầu gốc (nguyên văn, 2026-12-10): "Lọc lại toàn bộ nội dung của trang web tĩnh, thiết kế lại 1 website hoàn chỉnh cho 1 công ty game, domain tạm thời là mochigames.online, sẽ deploy lên cloudfare, Website có đầy đủ giới thiệu về công ty là 1 GameStudio, giới thiệu các sản phẩm của công ty (bổ sung các game trên Playstore và Apple Store mới nhất) Kèm các dịch vụ của công ty (Outsourcing Game châts lượng cao, nhận hỗ trợ các dịch vụ liên quan đến biến ý tưởng Game thành 1 sản phẩm hoàn chỉnh và live operation (Các Stage trong KCGames AIDD), Trước mắt là thế"

| Mã | Change | Ngày | Yêu cầu (nguyên văn) | Loại | Feature / module | Ảnh hưởng (task, effort, timeline) | Ưu tiên | Quyết định | Scope / spec / task |
|---|---|---|---|---|---|---|---|---|---|
| NR-001 | change-website-v2 | 2026-12-10 | "giới thiệu về công ty là 1 GameStudio" | NR | F-01 Home + About | Trang mới; cần logo SVG, ảnh team, số liệu thật | P0 | Phase mới | scope website-v2 (chờ `/define-brief`) |
| CR-001 | change-website-v2 | 2026-12-10 | "giới thiệu các sản phẩm của công ty (bổ sung các game trên Playstore và Apple Store mới nhất)" | CR | F-02 Games (list + trang từng game), `games.json` | Agent tự tra trang developer Google Play + App Store → người dùng duyệt danh sách | P0 | Phase mới | — |
| NR-002 | change-website-v2 | 2026-12-10 | "dịch vụ của công ty (Outsourcing Game chất lượng cao, … biến ý tưởng Game thành 1 sản phẩm hoàn chỉnh và live operation (Các Stage trong KCGames AIDD)" | NR | F-03 Services (11 stage gom 4 nhóm) | Cần bằng chứng (game đã ship, case study có đồng ý) — không bịa số liệu / logo khách | P0 | Phase mới | — |
| NR-003 | change-website-v2 | 2026-12-10 | (suy ra) liên hệ | NR | F-04 Contact | Bản đầu: `mailto`, không thu thập dữ liệu | P1 | Phase mới | — |
| CR-002 | change-website-v2 | 2026-12-10 | "Lọc lại toàn bộ nội dung" | CR | F-05 Legal hub (chính sách công ty + theo game, xoá dữ liệu) | Giữ nguyên đường dẫn chính sách; MOCHIGAMES = phát hành, KCGAMES = sản xuất (theo file policy) | P0 | Phase mới | — |
| NR-004 | change-website-v2 | 2026-12-10 | "domain tạm thời là mochigames.online, sẽ deploy lên cloudfare" | NR | F-06 Hạ tầng: Cloudflare, DNS, `app-ads.txt`, tách `site/` khỏi `docs/` | Chuyển hết sang `.online` (sửa store listing, OWNERDOMAIN); tắt GitHub Pages sau ≥ 30 ngày khi store + mạng quảng cáo đã xác minh | P0 | Phase mới | — |
| BUG-001 | change-website-v2 | 2026-12-10 | (phát hiện ở `/pm-context`) | Bug | `index.html` | Link "Privacy" chung trỏ chính sách Burning Fire; Gold Rush, Mow Rush không có trên landing → giải quyết trong F-02 / F-05 | P1 | Phase mới | — |

## Quyết định người dùng (2026-12-10)
- Đường đi: **Phase mới** → `/define-brief` (không tạo scope từ change).
- MOCHIGAMES là đơn vị phát hành, KCGAMES là đơn vị sản xuất — giữ như nội dung các file policy hiện có.
- URL cũ: **chuyển hết sang `mochigames.online`** (store listing + `app-ads.txt`).
- Danh sách game: **agent tự tra** trang developer Google Play / App Store, người dùng duyệt.
- Ngôn ngữ: **EN + VI**; liên hệ: **mailto**.

## Đầu vào cho `/define-brief` (từ phân tích ảnh hưởng)
- Stack đề xuất: Astro (SSG) trong `site/` → `site/dist/`, Cloudflare Workers static assets; chỉ deploy `dist/` (chặn lộ `docs/`, `.agents/`, `.codex/`).
- Ước lượng thô: ~1.5–3.4M token · 4–5 giờ agent · 10–15 giờ người (giả định, chưa có `budget.md`).
- Rủi ro: mất xác minh `app-ads.txt` khi đổi domain (mất doanh thu ads); URL chính sách 404 → store gỡ app; domain "tạm" có thể phải chuyển lần 2; `.online` kém uy tín; contrast nút cam ~2.9:1 < WCAG 4.5:1.
- Việc người: mua + trỏ DNS `mochigames.online`, tài khoản Cloudflare + API token (secret `CLOUDFLARE_API_TOKEN`), sửa URL website / policy trên Play Console + App Store Connect, cung cấp logo / ảnh / trailer / case study, duyệt các cổng.
- Câu hỏi mở: hạn ra mắt, ngân sách; `.online` có thành domain chính thức không; có trang case study (`/work`) ở bản đầu không.
