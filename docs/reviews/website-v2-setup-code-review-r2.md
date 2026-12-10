# Code Review — Khung website-v2 (`setup-install`) — Vòng 2 — 2026-12-10

**Kết luận:** REQUEST CHANGES  
**Phạm vi:** Thay đổi chưa commit trong `.github/workflows/` và `site/` trên `chore/setup-install-website-v2`. Đối chiếu sáu Major vòng 1 với ADR-0002 và chiến lược QA.  
**Công cụ đã chạy:** `git status`, `git diff --check HEAD`, `bash -n`, `node --check`, `npm run lint`, `npm run test:unit` và `npm run check:dist`. Kiểm cú pháp, lint và L2 trên `dist` hiện có đều đạt. Unit test đạt 6/7 trong phiên review. Test sửa một byte của file pháp lý dừng ở `mkdtemp` với `EPERM` do sandbox chỉ đọc. `git diff --check` chỉ bao phủ file Git đã theo dõi, còn các file mới được đọc trực tiếp.

## Tóm tắt

Năm trong sáu Major vòng 1 đã được xử lý theo mã hiện tại. Luồng rollback đã có bằng chứng L7, nhưng thứ tự chọn artifact có thể sai sau khi chạy lại một workflow cũ.  
Workflow cũng có thể bỏ qua cả smoke và rollback nếu Wrangler đã cập nhật version đang phục vụ rồi mới báo lỗi ở bước cấu hình tiếp theo.  
Brief ghi nhận build, lint, unit 7/7, L2 8/8, quét 3 link qua Wrangler dev, ma trận `curl`, smoke 16/16 và E2E 7/7. Phiên review kiểm tra tĩnh luồng GitHub Actions và Cloudflare production.

## AC & hợp đồng API

| Tiêu chí vòng 1 | Đã làm | Có test | Ghi chú |
|---|---|---|---|
| L0 · Build trước lint | Đạt qua review | Lint đạt trên `dist` hiện có | Build đứng trước lint tại `.github/workflows/ci.yml:31`. Cần kết quả CI từ checkout sạch. |
| L3 · Quét link EN và VI | Đạt qua review | Brief ghi nhận 3 link được quét | `site/scripts/check-links.sh:17` chờ cả hai URL seed. Dòng 43–50 yêu cầu từng seed có kết quả `OK` với HTTP 200 và giữ mã thoát lỗi của Linkinator. |
| Rollback · Chọn bản production tốt gần nhất | Một phần | Chưa có kết quả diễn tập | Artifact chỉ được ghi sau L7. Script xác thực UUID và commit, nhưng trả về artifact đầu tiên theo thứ tự workflow run. Xem R2-01. |
| L7 · Kiểm trang chủ và chạy trước khi lưu artifact | Đạt yêu cầu vòng 1 khi lệnh deploy thành công | Brief có smoke local 16/16 cho manifest | `.github/workflows/ci.yml:182` chạy smoke ngay sau deploy. `site/tests/smoke/legal.mjs:55` thêm `GET /` và `GET /vi/` với yêu cầu 200 trực tiếp. Xem R2-02 cho trường hợp deploy lỗi giữa chừng. |
| Cron · Báo lỗi DNS sau kích hoạt | Đạt qua review | Chưa xác minh trên Actions | `.github/workflows/legal-smoke-daily.yml:24` giữ hai nhánh ma trận độc lập. Dòng 38–45 chỉ bỏ qua `.online` khi `ONLINE_DOMAIN_ACTIVE` chưa bật. Sau khi bật, lỗi DNS trả mã thoát 2 và làm job đỏ. |
| L2 · Kiểm artifact tải xuống trước deploy | Đạt qua review | L2 local đạt 8/8 | `.github/workflows/ci.yml:152` tải `site-dist` và chạy `npm run check:dist` trên thư mục đó trước deploy. |

## Findings

| Mã | Mức | Vị trí | Vấn đề và tác động | Đề xuất |
|---|---|---|---|---|
| R2-01 | Major | `site/scripts/production-artifact.cjs:11`, `.github/workflows/ci.yml:194` | Script trả về ngay khi gặp workflow run đầu tiên có artifact còn hạn. Nếu run A được tạo trước run B, rồi A được chạy lại và deploy xanh sau B, thứ tự duyệt B trước A vẫn chọn artifact B dù A vừa qua L7 gần nhất. Lần deploy tiếp theo trượt L7 có thể khôi phục nhầm bản, làm mất các thay đổi đang được phục vụ ngay trước sự cố. GitHub giữ nguyên SHA và ref gốc khi chạy lại workflow. [Tài liệu GitHub về chạy lại workflow](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs) | Xếp ứng viên theo thời điểm xác nhận L7 của artifact, chẳng hạn `created_at` của artifact được tạo ngay sau L7. Kiểm thử thứ tự A → B → chạy lại A → C trượt L7 và xác nhận C chọn version từ lần chạy lại A. |
| R2-02 | Major | `.github/workflows/ci.yml:177`, `.github/workflows/ci.yml:185`, `site/package-lock.json:5590` | Rollback yêu cầu `steps.deploy.outcome == 'success'`. Trong Wrangler bản khóa của dự án, thao tác đưa version vào phục vụ diễn ra trước `triggersDeploy`, bước cấu hình các đích deploy như custom domain. Nếu bước sau trả lỗi, version mới có thể đã nhận traffic nhưng GitHub bỏ qua L7 và điều kiện rollback cũng sai. Production có thể tiếp tục phục vụ bản chưa qua xác nhận dù job đã đỏ. | Khi `wrangler deploy` lỗi, đối chiếu version hoặc phân bổ traffic đang hoạt động với trạng thái đọc trước deploy. Nếu trạng thái đã thay đổi, chạy nhánh khôi phục về version đã qua L7. Nếu truy vấn trạng thái thất bại, báo rõ production cần kiểm tra thủ công. Kiểm thử cả lỗi trước khi đổi traffic và lỗi sau khi đổi traffic. |

## Điểm tốt

- Job production cấp `actions: read` cùng `contents: read` và truyền `github.token`, `run-id`, `artifact-ids` khi tải artifact từ run khác. Mã của `download-artifact@v8` giải nén một artifact trực tiếp vào `path`, khớp với đường dẫn mà script xác thực đọc. Lỗi API tra cứu làm job đỏ, còn kết quả tìm kiếm rỗng đi vào nhánh chưa có bản tốt. [API artifact của GitHub](https://docs.github.com/en/rest/actions/artifacts) · [Mã nguồn `download-artifact@v8`](https://github.com/actions/download-artifact/blob/v8/src/download-artifact.ts)
- Hai script Bash qua `bash -n`, bật `set -euo pipefail` và quote các biến truyền vào lệnh. Wrapper quét link thu mã thoát của Linkinator để đọc báo cáo rồi trả trạng thái lỗi. Nhánh rollback kiểm tra version rỗng trước khi gọi Wrangler.
- Không thấy lệnh in token hoặc bật `xtrace` trong mã review. Workflow truyền thông tin xác thực qua biến môi trường. Artifact L7 chỉ lưu version ID và commit. Workflow chính đã rút còn 200 dòng.

## Bàn giao (handoff)

- **DevOps:** Sửa R2-01 và R2-02 trước khi duyệt lại. Xác nhận tải artifact khác run bằng token của job production và cấu hình `ONLINE_DOMAIN_ACTIVE` khi kích hoạt `.online`.
- **QA:** Xác nhận CI trên checkout sạch, thử một link nội bộ hỏng trên `/vi/`, rồi diễn tập rollback có và chưa có artifact L7. Bổ sung hai ca chạy lại workflow cũ và deploy lỗi sau khi đã đổi traffic. Xác nhận lỗi DNS làm nhánh `.online` đỏ sau kích hoạt và nhánh `github.io` vẫn chạy.
- **Phiên điều phối:** Lưu nguyên báo cáo tại `docs/reviews/website-v2-setup-code-review-r2.md`.