# docs/plan — output của Product Owner (KCGames AIDD)

| File | Nội dung | Lệnh |
|---|---|---|
| `team.md` | Đội hình, giờ/ngày, % dự án, nghỉ phép, hệ số hiệu chỉnh ước lượng | tạo lần đầu khi `/po plan` |
| `backlog.md` | **Nguồn sự thật về task**: mã, epic, vai trò, ước lượng, ưu tiên, phụ thuộc, sprint, trạng thái, branch/PR | `/po plan`, `/po sprint`, `/po status` |
| `<feature>-plan.md` | Task Plan của một feature/epic: chia task, ước lượng 3 điểm, đường găng, đề xuất sprint, rủi ro | `/po plan <feature>` |
| `sprints/S<năm>-W<tuần>.md` | Sprint 1 tuần: mục tiêu, năng lực, task cam kết, burndown, review, retro | `/po sprint` |
| `status/<YYYY-MM-DD>.md` | Báo cáo tiến độ, effort thực tế vs ước lượng, dự báo, cảnh báo | `/po status` |

Đơn vị effort: giờ (h); 1 ngày công = 8h. Mã task `T-xxx` — đưa vào tên branch (`kcgames task start "T-042 …"`) và commit `(T-042)` để PO tự đồng bộ trạng thái.
Cột **Thực tế (h)** trong file sprint do người làm ghi khi xong task.
