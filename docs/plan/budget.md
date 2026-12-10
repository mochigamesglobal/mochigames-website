# Ngân sách agent & người — Mochi Games website v2

> Nguồn: `/define-estimate website-v2` · 2026-12-10 · Phase `scope-website-v2` · đầu vào: [scope §3–§6](scope-website-v2.md), [team.md](team.md).
> **Giả định ở đầu file** (tạo mới, chưa có số thực tế): 1 phiên agent chạy tại một thời điểm (máy Kiên); đơn giá để trống; ước lượng mức **epic** từ scope §5 + mốc Web trong `estimation.md` — chưa nhân hệ số (dự án chưa có task Done; hệ số team chưa hỏi — `project.md` chưa có dòng `Hệ số hiệu chỉnh dùng chung` = `hỏi`). Chia task + ước lại ở `/feature-plan`.
> Đơn vị: **token (k)** Claude / Codex (token mới, không tính cache đọc), **phút agent**, **$** (trống tới khi có đơn giá). Việc người ghi riêng (giờ).

## 1. Gói đang dùng
| Công cụ | Gói | Giới hạn (theo gói) | Ghi chú |
|---|---|---|---|
| Claude Code | Claude Max 5x | Giới hạn theo cửa sổ 5 giờ + theo tuần; nhà cung cấp không công bố bằng token | Account của Kiên |
| Codex CLI | Codex Plus | chưa rõ | Account của Kiên; hết quota → Claude (subagent) theo `project.md` |
| Số phiên agent chạy song song | 1 | | Máy Kiên; WIP FE ≤ 2 (team.md) |

### Account AI theo người (`/define-estimate`, từ `team.md`)
| Người | Claude (gói hiện có → đề xuất) | Codex (gói hiện có → đề xuất) | Token ước lượng / tuần | $ gói / tháng |
|---|---|---|---|---|
| Kiên | Max → giữ Max | (chưa rõ) → giữ; xác nhận gói | Tuần 1: ~1 920k Claude + ~1 320k Codex (đã +20% buffer) | (chưa ghi) |
| **Tổng** | **1 account** | **1 account** | **~3 240k** | — |

**Đánh giá đủ / thiếu** (giả định — chưa đo):
- **Claude Max**: ~1.9M token mới trong ~1 tuần, rải ~5 giờ agent, 1 phiên → khối lượng vừa; *giả định* đủ với Max. Rủi ro: dồn nhiều việc vào một cửa sổ 5 giờ (N1, N3) → chạm giới hạn tạm thời; cách giảm: rải theo mốc N1–N6.
- **Codex Plus**: ~1.3M token tập trung vào FE (2–3 ngày). Gói thấp có thể chạm giới hạn → fallback Claude subagent, Claude tăng thêm tới ~1.1M (khi đó tổng Claude ~3M/tuần — vẫn *giả định* trong tầm Max nhưng sát hơn). Đã xác nhận Codex Plus (2026-12-10).
- Không đề xuất nâng gói lúc này; xem lại sau `/pm-status` đầu tiên (có số thực tế từ `kcgames task usage`).

## 2. Đơn giá
**Chưa có đơn giá** — điền từ trang giá chính thức của từng nhà cung cấp. Ô trống → `task usage` không tính $, báo "chưa có đơn giá".
Cột **Mục** khớp đầu tên model trong log (vd. `claude-opus` khớp `claude-opus-5-5`) hoặc `mcp:<server>`.

| Mục | Input ($/1M) | Output ($/1M) | Cache ghi ($/1M) | Cache đọc ($/1M) | $/lần gọi |
|---|---|---|---|---|---|
| claude-opus | | | | | |
| claude-sonnet | | | | | |
| claude-haiku | | | | | |
| gpt | | | | | |
| mcp:playwright | | | | | |
| mcp:cloudflare | | | | | |

> Gói thuê bao (không trả theo token): `$` là **chi phí tương đương API** — dùng để so task với nhau và báo mức dùng so với giới hạn gói.

## 3. Ngân sách
| Mục | Giá trị | Ghi chú |
|---|---|---|
| Hosting / tháng | $0 | Chỉ gói free Cloudflare (scope §2); chi phí ngoài: domain `.online` (giá *giả định*, kiểm khi mua) |
| Ngân sách $ / tháng (token) | không đặt | Người dùng chọn không đặt trần token (scope §8 #3) |
| Trần token | không | Vẫn báo mức dùng so với ước lượng ở `/pm-status` |
| Credit MCP còn lại | — | Playwright, Cloudflare: không tính credit |

## 4. Người (việc agent không làm thay)
| Tên | Việc | Giờ có thể dành / tuần | Ghi chú |
|---|---|---|---|
| Kiên | Duyệt mọi cổng (scope, spec, màn hình, nghiệm thu, live), mua domain, tài khoản Cloudflare + API token + secret, cấp tài sản N2 (logo, thông tin studio, screenshot), duyệt `games.json`, sửa store listing (cutover) | ~10 (25%) | Có mặt N1, N3, N6; năng lực thực ~8h (×0.8) |

## 5. Hệ số hiệu chỉnh (PO cập nhật từ task Done)
> Chưa có task Done. Mốc Web trong `estimation.md` ghi dự án web đầu tiên đo được token ×1.07, **phút agent ×0.24** so với mốc game → phút agent ở đây có thể thấp hơn ước; ngày xong do vòng duyệt của người quyết định.

| Loại việc | Thực tế / Ước lượng token (TB 5 task gần nhất) | Thực tế / Ước lượng phút |
|---|---|---|
| (chưa có) | | |

## 6. Timeline theo năng lực
> 2026-12-10 là thứ Năm. Mốc scope §4: N1 11/12 (T6) · N2 12/12 (T7) · N3 13/12 (CN) · N6 16/12 (T4) · **M3 live EN 17/12 (T5)** · VI ≤ 20/12 · M4 cutover ≥ 16/01/2027 (ngoài hạn).

### Đường găng
```mermaid
flowchart LR
  P0[Kiên: domain + Cloudflare + token, duyệt spec — N1] --> S[Hệ thống dùng chung: script build + layout/i18n + design tokens + games.json + CI preview]
  A[Kiên: tài sản + duyệt games.json — N2] --> S
  S --> D[Kiên duyệt mockup Home/Services + nội dung EN — N3]
  D --> PG[Các trang EN: Home/About, Games, Services, Contact, Legal hub, 404/SEO — Codex, WIP ≤ 2]
  PG --> R[Tech review + QA: Lighthouse, axe, link checker, smoke 200]
  R --> N6[Kiên nghiệm thu — N6]
  N6 --> L[Deploy production — M3 17/12]
  L --> VI[VI /vi/ — ≤ 20/12]
```
- **Agent**: ~275 phút (~4.6 giờ, +20% → ~5.5 giờ), 1 phiên → ~1–1.5 ngày máy chạy rải trên 5 ngày. **Không phải nút cổ chai.**
- **Người**: Kiên là nút cổ chai — mỗi bước agent trên đường găng chờ một lần duyệt / làm tay.

### Giờ người so với năng lực
| Khoảng | Việc người (giờ) | Năng lực Kiên | Kết luận |
|---|---|---|---|
| 11/12 → 17/12 (tới M3, EN) | ~10 (12h tổng − VI 1h − F-08 0.5h − cutover 0.5h) | ~10h danh nghĩa · ~8h thực (×0.8) | **Sát / thiếu ~2h** |
| 18/12 → 20/12 (VI) | ~1 | phần còn lại tuần sau | Đủ |
| Cutover M4 (≥ 16/01) | ~0.5 | — | Ngoài hạn 1 tuần |

- Ước lượng người theo scope §5: **11–13h** (giữa: 12h) > năng lực thực ~8h/tuần.
- N2 (T7) và N3 (CN) rơi vào cuối tuần — cần Kiên xác nhận có làm cuối tuần; không thì N3 dời sang 14/12 (T2), còn 2 ngày làm việc cho trang + QA trước N6 → không còn buffer.
- WIP FE ≤ 2: 6 template + 404/SEO ~7 khối việc Codex → ~4 lượt song song, khớp 15–16/12.

### Kết luận
**Mốc 17/12 (EN live) khả thi có điều kiện**: tài sản gửi đúng N2, Kiên dành ~10h trong 11–16/12 (gồm cuối tuần), không có vòng sửa thiết kế lớn. Buffer gần 0 — một lần duyệt trễ 1 ngày là trễ M3.

### Đề xuất cắt / giảm việc người (người dùng chọn — PO không tự quyết)
| # | Đề xuất | Tiết kiệm người | Ảnh hưởng |
|---|---|---|---|
| 1 | F-08 (trang riêng từng game + case study, đã P1) → để sau M3 hoặc phase sau | ~0.5h + ~190k token | B2B bớt bằng chứng chi tiết; trang Games vẫn có |
| 2 | Giữ VI trễ ≤ 3 ngày (đã chốt) — không kéo VI vào tuần M3 | ~1h trong tuần M3 | Đúng quyết định scope |
| 3 | Agent soạn sẵn hướng dẫn từng bước DNS / Cloudflare / API token / GitHub secret (ảnh chụp đường dẫn menu, lệnh kiểm) → Kiên chỉ bấm theo | ~1–1.5h (DevOps người 3.5 → ~2h) | Thêm ~40k Claude |
| 4 | Gộp một phiên duyệt N3: mockup Home + Services + design system + nội dung EN | ~0.5–1h | Phiên dài ~1.5h, cần làm liền |
| 5 | Agent dùng nội dung site cũ + file policy làm nháp thông tin studio; `games.json` kèm link nguồn dạng checklist để duyệt | ~0.5–1h | Kiên chỉ sửa, không viết mới |
| 6 | (mạnh tay) Chỉ mockup Home; Services dựng thẳng từ design system | ~0.5h | Rủi ro sửa sau duyệt preview |

Chọn 2 + 3 + 4 + 5 → việc người tới M3 còn ~7–8h, vừa năng lực thực. Thêm 1 nếu tài sản (screenshot) không kịp N2.

### Quyết định người dùng (2026-12-10)
- Gói: **Claude Max 5x + Codex Plus** — Codex Plus có thể chạm giới hạn tuần (~1.3M token) → hết quota thì chuyển Claude subagent (project.md: Công cụ dự phòng).
- Áp dụng đề xuất cắt **#2, #3, #4, #5**: VI trễ ≤ 3 ngày · agent soạn hướng dẫn DNS / Cloudflare / token / secret · gộp một phiên duyệt N3 (~1.5h) · agent soạn nháp thông tin studio + `games.json` kèm link nguồn. Không áp dụng #6 (vẫn mockup Home + Services). #1 (F-08) giữ P1, cắt nếu thiếu screenshot.
- Kiên làm cuối tuần 12–13/12 (N2, N3) → giữ mốc **site live 2026-12-17**.
- Việc người sau khi cắt: ~7–8 giờ ≤ năng lực ~8 giờ thực tế → **khả thi, dự phòng mỏng**.
