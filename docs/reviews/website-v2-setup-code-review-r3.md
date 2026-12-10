# Code Review — Khung website-v2 (`setup-install`) — Vòng 3 — 2026-12-10

**Kết luận:** REQUEST CHANGES  
**Phạm vi:** R2-01 và R2-02 trong script chọn artifact, workflow production và unit test liên quan.  
**Kiểm tra:** `node --check` đạt. Lint và `check:dist` đạt trên `dist` hiện có, gồm 8/8 mục pháp lý. Hai test mới đạt 2/2. Bộ unit test đạt 8/9 trong phiên review do sandbox chỉ đọc chặn `mkdtemp` ở test sửa một byte. Brief ghi nhận build thành công, unit 9/9 và YAML hợp lệ. Luồng production được kiểm tra tĩnh.

## Tóm tắt

R2-01 đã được xử lý bằng cách chọn artifact L7 còn hạn theo thời điểm tạo. R2-02 vẫn mở vì workflow đã chạy smoke sau khi deploy lỗi, nhưng kết quả smoke chưa xác định được version nào đang nhận traffic.

## AC & hợp đồng API

| Tiêu chí | Đã làm | Có test | Ghi chú |
|---|---|---|---|
| Chọn bản production qua L7 gần nhất khi chạy lại workflow cũ | Đạt | Có | Test đảo thứ tự ứng viên và loại artifact hết hạn. [production-artifact.test.mjs](/Users/vu.trung.kien/Desktop/Sources/mochigamescoltd-arch.github.io/site/tests/unit/production-artifact.test.mjs:19) |
| Xác định và khôi phục production khi deploy lỗi sau khi đổi traffic | Một phần | Chưa có ca kiểm thử luồng này | Smoke chạy sau lỗi deploy. Rollback chỉ chạy khi smoke thất bại. [ci.yml](/Users/vu.trung.kien/Desktop/Sources/mochigamescoltd-arch.github.io/.github/workflows/ci.yml:182) |

## Findings

| Mã | Mức | Trạng thái | Kết quả đối chiếu |
|---|---|---|---|
| R2-01 | Major | Đã xử lý | Script duyệt các trang kết quả rồi chọn artifact còn hạn có `created_at` mới nhất. Artifact của lần chạy lại A được chọn nếu tạo sau artifact của B, bất kể thứ tự workflow run. [production-artifact.cjs](/Users/vu.trung.kien/Desktop/Sources/mochigamescoltd-arch.github.io/site/scripts/production-artifact.cjs:3) |
| R2-02 | Major | Còn mở | Nếu Wrangler đã chuyển traffic sang bản mới rồi báo lỗi ở bước cấu hình, smoke vẫn có thể xanh khi các file pháp lý giữ nguyên và hai trang chủ trả 200. Khi đó rollback bị bỏ qua, job đỏ và bản mới có thể tiếp tục nhận traffic mà không có artifact xác nhận. Cần đọc version và tỷ lệ traffic trước deploy, rồi đối chiếu khi lệnh deploy lỗi. Nếu traffic đã đổi, khôi phục về bản đã qua L7 khi có đích hợp lệ. Nếu truy vấn thất bại, báo rõ cần kiểm tra production thủ công. [ci.yml](/Users/vu.trung.kien/Desktop/Sources/mochigamescoltd-arch.github.io/.github/workflows/ci.yml:177) · [legal.mjs](/Users/vu.trung.kien/Desktop/Sources/mochigamescoltd-arch.github.io/site/tests/smoke/legal.mjs:52) |

## Điểm tốt

Workflow chỉ ghi và tải artifact L7 khi các bước trước thành công. Tệp kết quả Wrangler có tên riêng theo lần chạy, giúp tránh dùng lại kết quả cũ. [ci.yml](/Users/vu.trung.kien/Desktop/Sources/mochigamescoltd-arch.github.io/.github/workflows/ci.yml:177)

## Bàn giao (handoff)

- **DevOps:** Hoàn tất R2-02 trước khi duyệt khung production.
- **QA:** Kiểm hai ca deploy lỗi trước khi đổi traffic và sau khi đổi traffic trong khi smoke vẫn xanh. Xác nhận chỉ ca đã đổi traffic kích hoạt rollback khi có đích hợp lệ.
- **Phiên điều phối:** Lưu nguyên báo cáo tại `docs/reviews/website-v2-setup-code-review-r3.md`.
## Quyết định người dùng (Kiên, 2026-12-10)
R2-02 **chấp nhận rủi ro**: deploy lỗi sau khi đã chuyển traffic + L7 xanh → không tự rollback, job đỏ (email cảnh báo). Xử lý tay: kiểm site, `wrangler rollback <version-id đã qua L7>` nếu cần (runbook `docs/ops/environments.md`). Kiểm lại hành vi khi deploy thật ở `/setup-verify` N1.
