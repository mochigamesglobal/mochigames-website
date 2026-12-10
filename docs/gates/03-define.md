# Gate Definition — website-v2 · 2026-12-10
Kết luận: **PASS WITH NOTES** · Người duyệt: Kiên (2026-12-10)

## Checklist máy
| Mục | Kết quả | Bằng chứng (file, lệnh, số liệu) |
|---|---|---|
| Đầu vào step | ✅ | `kcgames step check define-gate` → đủ đầu vào |
| Scope đủ mục bắt buộc | ✅ | [scope-website-v2.md](../plan/scope-website-v2.md): brief gốc, §1 tổng quan + luồng chính, §3 F-01…F-09 (P0/P1), bảng Hệ thống, hệ thống dùng chung, stack & hosting, ngoài phạm vi, §4 mốc, §5 ước lượng, §6 debate, §7 rủi ro |
| Không còn câu hỏi chặn | ✅ | scope §8: 6/6 đã chốt 2026-12-10 |
| Có đội hình + người duyệt | ✅ | [team.md](../plan/team.md): Kiên (PO, 25%) + agent; Kiên duyệt mọi cổng |
| Ước lượng ≤ ngân sách | ✅ | [budget.md](../plan/budget.md): hosting $0/tháng, không trần token; việc người ~7–8 giờ (sau cắt #2–#5) ≤ ~8 giờ thực tế |
| Backlog epic | ✅ | [backlog.md](../plan/backlog.md): E-01…E-09, phase `scope-website-v2` |
| Trạng thái scope | ✅ | Approved — Kiên, 2026-12-10 |

## Expert review
Không có bước review sau — Definition là G0: expert-reviewer tham gia `/pm-change` (phân tích ảnh hưởng) và `/define-debate 2` (2 vòng, góc PO / BA / Designer / Tech / DevOps). Kết quả ở scope §6.

## Ghi chú / rủi ro chấp nhận
- Dự phòng thời gian mỏng: mốc site live 2026-12-17 phụ thuộc Kiên làm N1, N2 (12/12), N3 (13/12) và gửi tài sản đúng hạn N2. Cắt đầu tiên nếu trễ: F-08 (P1).
- Codex Plus có thể chạm giới hạn trong tuần FE → fallback Claude subagent.
- `.kcgames/project.md` chưa có mục Ngưỡng Gate → đã thêm (mặc định web + WCAG 2.2 AA theo scope), cùng mục Ngôn ngữ & thuật ngữ.
- Workflow Pages hiện upload cả repo (`path: '.'`): PR của phase này vào `release/website-v2`, **không merge `docs/` vào `main` trước khi E-06 gỡ workflow cũ**.

## Đầu vào thiếu · Gate stage trước chưa PASS
- Dự án đang chạy (stage `live`), chưa có Discovery / Validation: bỏ qua — website công ty, yêu cầu rõ từ chủ dự án (`/pm-change` → Phase mới).

## Sau Gate
- Stage: `live` → `setup` (`.kcgames/project.md`).
- Branch phase: `release/website-v2`.
- Tiếp: `/setup-confirm` (stack, Cloudflare, CI, chiến lược test, ADR) → `/feature-spec` cho hệ thống dùng chung + F-xx P0.
