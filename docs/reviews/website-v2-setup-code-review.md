# Code Review — Khung website-v2 (`setup-install`) — 2026-12-10

**Kết luận:** REQUEST CHANGES  
**Phạm vi:** Thay đổi chưa commit trên `chore/setup-install-website-v2` trong `site/`, `.github/workflows/` và `.gitignore`. Chuẩn đối chiếu gồm tech-stack §1–§3, ADR-0001, ADR-0002 và chiến lược QA.  
**Công cụ đã chạy:** `git status`, `git diff` và `git diff --cached --check` để rà thay đổi. `git show` và SHA-256 xác nhận 8/8 mục khớp `7ddeba7`. Lint trên `dist` hiện có và `check-dist` đạt. Chạy lại 6 unit test chỉ đọc, đạt 6/6.

## Tóm tắt

Workflow hiện dừng ở bước lint trên checkout sạch, trước khi tạo `dist`. Khi sửa thứ tự bước, cổng link vẫn có thể báo xanh với 0 link được quét vì bộ lọc bỏ qua địa chỉ loopback mà Linkinator dùng.  
Production có nhánh xử lý khi thiếu version rollback, nhưng workflow chưa xác định được version nào đã qua L7. Smoke sau deploy cũng bỏ sót hai trang chủ và có thể bị bỏ qua nếu bước lưu artifact lỗi.  
Brief báo build, lint, unit 7/7, ma trận `curl` qua Wrangler dev, smoke pháp lý 16/16 và E2E 7/7 đều đạt ở máy local. Review chạy chỉ đọc nên dùng `dist` hiện có và chưa xác minh GitHub Actions, cấu hình Environment hay hành vi trên Cloudflare thật.

## AC & hợp đồng API

| Tiêu chí | Đã làm | Có test | Ghi chú |
|---|---|---|---|
| ADR-0001 · Build Node, schema, i18n và SEO | Có | Có | Build ghi vào `site/dist/`. Eta bật auto-escape. Build sinh sitemap, canonical và hreflang. |
| ADR-0002 · Routing Workers | Có | Local theo brief | `html_handling: none`, 404 thật, `_redirects` sinh proxy 200 và chuẩn hóa dấu `/` bằng 301. Cần xác nhận ma trận N1 trên preview và production. |
| Pháp lý · 8 mục nguyên byte, CSP riêng | Có | Có | 8/8 hash khớp manifest, `site/public/` và mốc `7ddeba7`. File pháp lý được chép trực tiếp và loại khỏi HTML lint. `_headers` gỡ CSP chung rồi đặt CSP riêng ở cả 5 URL HTML. |
| CI · Trigger, fork, permissions và secret | Có trong YAML | Chưa xác minh trên GitHub | Dùng `pull_request`, bỏ qua preview với fork, mặc định `contents: read`, chỉ job comment cần thêm `pull-requests: write`. Deploy từ `main` dùng `environment: production`. Workflow và `.env.example` chỉ khai tên secret. |
| L0, L2, L3 · Lint, kiểm artifact và link | Một phần | Có khoảng trống | Lint chạy trước build, L2 chưa chạy lại trên artifact tải xuống ở job deploy, L3 có thể quét 0 link. |
| L4–L8 · Smoke, trợ năng, hiệu năng và header | Một phần | Có khung | Playwright hiện kiểm hai trang chủ và năm trang pháp lý. Lighthouse thu báo cáo, chưa có bước áp ngưỡng. |
| Rollback · Có hoặc chưa có bản production tốt | Một phần | Chưa diễn tập | Workflow dùng version ID rõ ràng, nhưng chưa chứng minh đích rollback từng qua L7. |

## Findings

| Mức | Vị trí | Vấn đề và tác động | Đề xuất |
|---|---|---|---|
| Major | `.github/workflows/ci.yml:39`, `site/scripts/lint.mjs:15` | CI lint HTML trước build. Checkout sạch thiếu `site/dist/`, nên lint thoát lỗi và cả preview lẫn deploy đều bị chặn. Lint local trên `dist` có sẵn không bắt được lỗi này. | Chuyển `npm run build` lên trước `npm run lint`. Xác nhận cặp lệnh chạy được trên checkout sạch. |
| Major | `site/package.json:13`, `.github/workflows/ci.yml:47` | Linkinator dùng `127.0.0.1` cho server nội bộ, còn `--skip` chỉ loại `localhost` khỏi bộ lọc. Bộ lọc vì vậy bỏ qua cả URL cần quét, phù hợp với kết quả `scanned 0 links` trong brief. | Dùng lệnh bên dưới để quét qua Wrangler dev. Bắt lỗi khi thiếu kết quả quét thành công cho một trong hai seed hoặc khi link nội bộ hỏng. |
| Major | `.github/workflows/ci.yml:200`, `.github/workflows/ci.yml:241`, `.github/workflows/ci.yml:260` | Workflow lấy version đầu tiên của deployment mới nhất làm đích rollback, dù version đó có thể là bản deploy trước đã trượt smoke. Artifact version cũng được ghi trước L7. Lỗi tra cứu hoặc parse bị quy về trường hợp lần đầu. | Lưu version ID cùng commit sau khi L7 xanh. Chỉ rollback tự động về version có bằng chứng đã qua L7. Khi chưa có bản tốt, giữ job đỏ và sửa tiếp theo ADR-0002. Báo riêng lỗi tra cứu. |
| Major | `.github/workflows/ci.yml:241`, `.github/workflows/ci.yml:246`, `site/tests/smoke/legal.mjs:52` | Smoke production chỉ kiểm tám mục manifest. `/` và `/vi/` có thể lỗi routing trong khi L7 vẫn xanh. Nếu upload artifact lỗi sau khi deploy, GitHub bỏ qua bước smoke và điều kiện rollback cũng không thỏa. | Kiểm `/` và `/vi/` trả 200 trực tiếp trong smoke production. Chạy smoke ngay sau khi deploy thành công và đặt bước lưu artifact version đã xác nhận sau smoke. |
| Major | `.github/workflows/legal-smoke-daily.yml:38` | Cron bỏ qua lỗi DNS của `.online` vô thời hạn. Sau khi go-live, sự cố mất bản ghi DNS có thể chỉ tạo warning và workflow vẫn xanh. | Dùng trạng thái cấu hình rõ ràng để tạm bỏ qua `.online` trước lúc kích hoạt domain. Sau khi kích hoạt, lỗi DNS phải làm job đỏ. Giữ job `github.io` chạy độc lập. |
| Major | `.github/workflows/ci.yml:196` | L2 kiểm thư mục build trước khi đóng artifact. Job production tải artifact rồi deploy ngay, thiếu lần kiểm chính artifact theo QA §2. | Thêm `npm run check:dist` ngay sau `download-artifact` ở job production và trước `wrangler deploy`. |
| Minor | `.github/workflows/ci.yml:271` | Workflow dài 271 dòng, vượt giới hạn 200 dòng trong brief. `site/package-lock.json` là file sinh tự động và `site/public/app-ads.txt` dài 242 dòng là bản sao bắt buộc giữ nguyên byte. | Tách phần đọc kết quả Wrangler và xử lý version thành script ngắn. Giữ lockfile và bản sao pháp lý nguyên trạng. |

### [Major] Cấu hình quét link cho hai ngôn ngữ — `site/package.json:13`

Khởi động `wrangler dev` trên `127.0.0.1:8787` trong job CI, chờ cả hai URL seed sẵn sàng, rồi chạy từ `site/`:

```sh
npx --no-install linkinator \
  http://127.0.0.1:8787/ http://127.0.0.1:8787/vi/ \
  --recurse --format JSON --skip '^https?://(?!127\.0\.0\.1:8787/)'
```

Dùng đầu ra JSON để xác nhận cả hai seed được quét với trạng thái thành công, giữ mã thoát lỗi của Linkinator và dừng Wrangler khi bước kiểm kết thúc. Qua Wrangler, link tới URL thư mục đi qua cùng quy tắc `_redirects` như bản deploy. QA cần xác nhận thêm một link nội bộ sai trong trang VI làm job đỏ.

## Điểm tốt

- Remote `origin` trỏ repo private. Ref local `public/main` vẫn ở `7ddeba7` và còn workflow Pages. Thay đổi đang review xóa workflow Pages kế thừa ở repo private và chỉ đóng gói `site/dist/`.
- Build kiểm hash pháp lý ngay sau khi sinh output. Smoke dùng `GET` và `HEAD`, cấm theo redirect và so SHA-256 trên body `GET`.
- CSP riêng giữ được Google Fonts và style inline của các trang pháp lý. Test trình duyệt kiểm mỗi trang nhận đúng một policy, CSS cùng origin tải được và trình duyệt không báo vi phạm CSP.

## Bàn giao (handoff)

- **Dev:** Sửa thứ tự build/lint và cổng link, sau đó gửi lại kết quả CI từ checkout sạch.
- **DevOps:** Sửa L2 trên artifact, chuỗi deploy/smoke/rollback và điều kiện bỏ qua DNS trước go-live. Kiểm tra Environment `production` chỉ cho `main`, secret đúng phạm vi, bản cron trên `main` của repo private và workflow Pages còn nguyên ở repo public.
- **QA:** Chạy N1 trên preview rồi production, gồm CSP, tải CSS/font và `noindex`. Diễn tập hai ca rollback có và chưa có bản tốt. Tại `setup-verify`, bổ sung bước áp ngưỡng Lighthouse và mở rộng smoke/axe từ hai trang chủ sang các template theo chiến lược QA.
- **Phiên điều phối:** Lưu báo cáo tại `docs/reviews/website-v2-setup-code-review.md`. Review thực hiện ở chế độ chỉ đọc.