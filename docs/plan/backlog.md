# Backlog — Mochi Games website v2

> Phase: **`scope-website-v2`** (scope Draft — chốt ở `/define-gate`; task PR vào `release/website-v2`). Nguồn: [scope-website-v2.md](scope-website-v2.md) · ngân sách + timeline: [budget.md](budget.md) · đội hình: [team.md](team.md).
> Xem việc của cả team (Product Owner cập nhật). Dự án dùng `docs/plan/tasks/T-xxx.md`: mục **Task** dưới đây do `kcgames task index` sinh — sửa file task, không sửa bảng. Giữ đúng tên cột — `kcgames task usage --write` / `task finish` ghi vào cột `Thực …`.
> Ước lượng theo **agent**: token (k) Claude + Codex, thời gian agent chạy (`25p`), `$` (theo `budget.md` — chưa có đơn giá). Task **người làm** (`Làm bởi` = `Người: <tên>`): chỉ ghi thời gian người (`2h`), token = `—`.
> Trạng thái: Todo · In Progress · Review · Done · Blocked · Dropped. Ưu tiên: P0 · P1 · P2.
> Sẵn sàng: `Ready` (đủ đầu vào) · `Waiting: <đầu vào> ← <vai trò>` · `—` (Done/Dropped). Giai đoạn: G1…G7 (xem pipeline).
> `Sprint`: `S<năm>-W<tuần>` do `/pm-sprint plan` gán (trống = chưa vào sprint).
> `Phase`: `scope-<tên>` (chốt G0) hoặc `change-<tên>` (chốt `/pm-change`) — task thuộc phase nào, PR vào `release/<tên>`.
> `Trình duyệt` / `Duyệt` (YYYY-MM-DD, tuỳ chọn): ngày trình người duyệt và ngày chốt; hiệu hai ngày = **thời gian chờ người**.
> `Thứ tự` do PO sắp (`/pm-triage`): vai trò nhận task `Ready` có số nhỏ nhất. Chỉ phiên chính sửa file này (KCGAMES.md mục 1e).

## Tổng (PO cập nhật mỗi lần triage — 2026-12-10)
_Mức epic, giả định (mốc Web `estimation.md` + scope §5), chưa nhân hệ số. Chưa có đơn giá → $ trống._

| | Token (k) | Agent (phút) | Người (h) | $ |
|---|---|---|---|---|
| Ước lượng còn lại (gốc) | 2 700 (Claude 1 600 · Codex 1 100) | 275 | 12 (khoảng 11–13) | |
| Ước lượng còn lại (+20% buffer) | 3 240 (Claude 1 920 · Codex 1 320) | 330 | 12 | |
| Đã dùng (task Done) | 0 | 0 | 0 | |

## Bảng việc theo vai trò
_Trống — có sau khi chia task ở `/feature-plan`._

| Vai trò | Đang làm | Tiếp theo (Ready) | Đang chờ (đầu vào ← ai) |
|---|---|---|---|

## Epic
| Mã | Epic | Nguồn | Ưu tiên | Ước token (k) | Ước $ | Thực token (k) | Thực $ | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| E-01 | Home + About (gồm hệ thống dùng chung: script build, layout + i18n, design tokens) | [scope §3](scope-website-v2.md#3-scope-chốt) (F-01) | P0 | 630 | | | | Todo |
| E-02 | Games — danh sách thẻ game + `games.json` | [scope §3](scope-website-v2.md#3-scope-chốt) (F-02) | P0 | 320 | | | | Todo |
| E-03 | Services + quy trình studio | [scope §3](scope-website-v2.md#3-scope-chốt) (F-03) | P0 | 320 | | | | Todo |
| E-04 | Liên hệ mailto | [scope §3](scope-website-v2.md#3-scope-chốt) (F-04) | P0 | 100 | | | | Todo |
| E-05 | Legal hub + chính sách | [scope §3](scope-website-v2.md#3-scope-chốt) (F-05) | P0 | 290 | | | | Todo |
| E-06 | Hạ tầng Cloudflare + chuyển domain | [scope §3](scope-website-v2.md#3-scope-chốt) (F-06) | P0 | 360 | | | | Todo |
| E-07 | Bản tiếng Việt | [scope §3](scope-website-v2.md#3-scope-chốt) (F-07) | P0 (trễ ≤ 3 ngày) | 280 | | | | Todo |
| E-08 | Trang riêng từng game + case study | [scope §3](scope-website-v2.md#3-scope-chốt) (F-08) | P1 | 190 | | | | Todo |
| E-09 | 404, SEO (meta, OG, sitemap, hreflang, canonical) | [scope §3](scope-website-v2.md#3-scope-chốt) (F-09) | P0 | 210 | | | | Todo |

**Sprint (theo epic, 2026-12-10):** E-01, E-02, E-03, E-04, E-05, E-06, E-07, E-09 → [`S2026-W51`](sprints/S2026-W51.md) (phần G4–G7; G1–G3 làm 11–13/12, trước sprint) · E-08 → `S2026-W51` *stretch* (chỉ khi có screenshot). Task `T-xxx` tạo ở `/feature-plan` → gán cột `Sprint` theo mục 4 của file sprint, rồi `/pm-triage`.

### Chi tiết ước lượng epic (gốc, chưa buffer)
_Cột `Ước token (k)` ở bảng trên = Claude + Codex. Hệ thống dùng chung (scope §3) tính vào E-01 (script build, layout/i18n, tokens) và E-02 (`games.json` + schema); CI preview + gỡ `static.yml` tính vào E-06. Mỗi epic đã gồm BA spec, Designer, Tech review, Content, QA phần của nó._

| Epic | Claude (k) | Codex (k) | MCP | Agent (phút) | Người (h) | Việc người chính |
|---|---|---|---|---|---|---|
| E-01 | 330 | 300 | Playwright | 60 | 3 | Logo + thông tin studio (N2), duyệt design system + mockup Home, duyệt EN Home/About |
| E-02 | 170 | 150 | Playwright | 30 | 1.5 | Duyệt `games.json` (agent tra store), screenshot |
| E-03 | 200 | 120 | Playwright | 25 | 1.5 | Duyệt mockup + nội dung Services |
| E-04 | 60 | 40 | — | 10 | 0.25 | Xác nhận email |
| E-05 | 170 | 120 | — | 25 | 0.5 | Duyệt chính sách công ty mới |
| E-06 | 280 | 80 | Cloudflare | 50 | 3.5 | Mua domain, tài khoản Cloudflare + API token, GitHub secret, DNS; cutover store (M4) |
| E-07 | 180 | 100 | Playwright | 35 | 1 | Duyệt bản VI |
| E-08 | 90 | 100 | Playwright | 20 | 0.5 | Screenshot / banner |
| E-09 | 120 | 90 | Playwright | 20 | 0.25 | — |
| **Tổng** | **1 600** | **1 100** | | **275** | **12** | |

## Task
_Chia task ở `/feature-plan` (sau `/define-gate` + spec Approved)._

| Thứ tự | Mã | Epic | Phase | Sprint | Task | Spec cần đọc | Vai trò | Giai đoạn | Làm bởi | Ước token (k) | Ước thời gian | Ước $ | Thực token (k) | Thực thời gian | Thực $ | Ưu tiên | Phụ thuộc | Đầu vào cần | Sẵn sàng | Trạng thái | Branch / PR | Trình duyệt | Duyệt |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
