# Môi trường, deploy, rollback — website-v2

| Mục | Nội dung |
|---|---|
| Người viết | DevOps (agent) — `/setup-install`, 2026-12-10 |
| Trạng thái | Draft — chưa chạy thật (chưa có tài khoản / token Cloudflare); xác minh ở `/setup-verify` |
| Nguồn | [tech-stack](../architecture/tech-stack.md) · [ADR-0002](../architecture/adr/0002-hosting-cloudflare-workers-static-assets.md) · [test-strategy §2](../qa/test-strategy.md) |
| Hướng dẫn tay cho Kiên | [cloudflare-setup-guide.md](cloudflare-setup-guide.md) |

## 1. Môi trường

| Môi trường | URL | Deploy khi | Ghi chú |
|---|---|---|---|
| Preview (= staging) | `https://pr-<số PR>-mochigames-site.<subdomain>.workers.dev` (URL thật nằm trong comment của PR) | Mỗi PR vào `main` / `release/**` (trừ PR từ fork) | Công khai nhưng `noindex` (kiểm N1); PR vào `release/website-v2` đóng vai staging |
| Production mới | `https://mochigames.online` | Push / merge vào `main` | Cần Environment `production` |
| Production cũ (store đang khai) | `https://mochigamescoltd-arch.github.io` | **Không deploy** | Repo public giữ nguyên `main` (`7ddeba7`) + `static.yml`, đóng băng tới cutover M4 |

`<subdomain>` = subdomain `workers.dev` của tài khoản Cloudflare (Kiên xem ở dashboard: Workers & Pages).

## 2. Secret và biến

Chỉ ghi **tên**. Giá trị do Kiên nhập trên trình duyệt (không dán vào chat, không commit).

| Tên | Chỗ đặt | Dùng ở | Quyền token |
|---|---|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Repo secret (không phải bí mật cao, vẫn để secret) | job `preview`, `deploy` | — |
| `CLOUDFLARE_API_TOKEN` (production) | **Environment `production`** (chỉ branch `main`) | job `deploy` | Account `Workers Scripts: Edit`; Zone `mochigames.online`: `Workers Routes: Edit`, `DNS: Edit`, `Zone: Read`; giới hạn 1 account + 1 zone |
| `CLOUDFLARE_API_TOKEN` (preview) | **Repo secret** (cùng tên) | job `preview` | Khuyến nghị tối thiểu: Account `Workers Scripts: Edit`. Nếu `versions upload` báo thiếu quyền → cấp như token production (tech-stack §2 cho phép) |

Environment secret cùng tên **ghi đè** repo secret trong job có `environment: production`, nên job `deploy` luôn dùng token production, job `preview` dùng token preview.

Không có biến khác. Không có `.env.example` (site tĩnh, không đọc biến lúc build).

## 3. Pipeline

File: `.github/workflows/ci.yml` (làm việc trong `site/`, Node 24, `npm ci`, cache theo `site/package-lock.json`).

| Job | Chạy khi | Làm gì | Chặn |
|---|---|---|---|
| `build-test` | PR + push `main` | `lint` → `build` → `test:unit` → `check:dist` (sha256 manifest) → `links`; upload artifact `site-dist` | Chặn PR / deploy |
| `preview` | PR (không fork) | `wrangler versions upload --preview-alias pr-<số>` → `smoke:legal <preview>` → Playwright (chromium) `e2e` → comment URL vào PR | Chặn PR |
| `lighthouse` | sau `preview` | Lighthouse CI mobile (3 lần, 4 trang), báo cáo ở artifact `lighthouse-report` | **Chưa chặn** (`continue-on-error`) — bật chặn ở `/setup-verify` khi có trang thật |
| `deploy` | push `main` | Environment `production` → tải artifact build + `check:dist` → tra bản tốt gần nhất (artifact `production-l7-version` mới nhất còn hạn) → `wrangler deploy` → L7 (`smoke:legal` + `/`, `/vi/` trả 200) chạy cả khi deploy lỗi → L7 xanh: lưu version + commit làm bản tốt; L7 đỏ: rollback về bản tốt, chưa có bản tốt → job đỏ | Là cổng sau deploy |

Cấm `pull_request_target`; quyền mặc định `contents: read`; chỉ job `preview` có `pull-requests: write`.

Lần đầu `main` deploy: `wrangler deploy` tạo Worker + custom domain từ `routes` trong `site/wrangler.jsonc` (cần token có quyền zone, domain đã nằm trong Cloudflare).

## 4. Smoke hằng ngày

File: `.github/workflows/legal-smoke-daily.yml` — 01:00 UTC mỗi ngày + chạy tay (`Actions → Legal smoke daily → Run workflow`).

- Chạy `smoke:legal` cho `https://mochigames.online` và `https://mochigamescoltd-arch.github.io` (GET + HEAD, 200 không 3xx, sha256 khớp `site/legal-manifest.json`).
- `mochigames.online` chưa phân giải DNS → cảnh báo, bỏ qua (không fail). Lỗi khác vẫn fail.
- Fail → GitHub gửi email Actions.
- **`schedule` chỉ chạy bản workflow trên `main`** → workflow này phải vào `main` bằng **PR riêng** (không chờ merge `release/website-v2`). Sau khi vào `main`, vào tab Actions bấm Run workflow một lần để thử. Repo không có commit nào trong 60 ngày thì GitHub tự tắt schedule — nhớ bật lại.
- Phải có `site/package.json` (script `smoke:legal`) trên `main` thì workflow mới chạy được → PR đưa workflow vào `main` phải kèm / sau PR đưa `site/`.

## 5. Uptime (UptimeRobot free)

| Monitor | URL | Chu kỳ | Ghi chú |
|---|---|---|---|
| Burning Fire privacy | `https://mochigamescoltd-arch.github.io/privacy-policy.html` | 5 phút | Keyword / HTTP 200 |
| App ads | `https://mochigamescoltd-arch.github.io/app-ads.txt` | 5 phút | |
| (sau khi `.online` live) | các URL tương ứng trên `https://mochigames.online` | 5 phút | |

Cấu hình: **tắt "Follow redirects"** nếu gói free có tuỳ chọn (3xx phải bị coi là lỗi); không có → smoke hằng ngày là lưới an toàn. Báo về email Kiên. Chi tiết từng bước: [cloudflare-setup-guide §6](cloudflare-setup-guide.md).

## 6. Rollback

> **Rủi ro đã chấp nhận** (Kiên, 2026-12-10, [review vòng 3](../reviews/website-v2-setup-code-review-r3.md)): deploy báo lỗi **sau khi** đã chuyển traffic mà L7 vẫn xanh → không tự rollback, job đỏ. Khi nhận email job đỏ: mở site, nếu cần thì rollback tay về version ID đã qua L7 (job summary).

### Workers (`mochigames.online`)

Mỗi lần deploy thành công, version ID nằm ở: job summary của lượt chạy + artifact `production-version`.

```bash
cd site
npx wrangler deployments list                      # xem lịch sử, chọn version tốt gần nhất
npx wrangler rollback <version-id> --message "lý do"
```

- **Luôn truyền version ID**. Không chạy `rollback` không tham số (preview PR cũng tạo version trên cùng Worker).
- Cần `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` trong môi trường (hoặc `npx wrangler login`).
- CI tự rollback khi smoke sau deploy đỏ, về version đang chạy **trước** deploy đó (lấy bằng `wrangler deployments list --json` trước khi deploy). Lần deploy đầu (chưa có version cũ): **không rollback**, job đỏ, sửa bằng PR mới (store vẫn trỏ `github.io` nên không ảnh hưởng — ADR-0002).
- Sau rollback: job vẫn đỏ có chủ đích để có người xem; sửa lỗi bằng PR mới.
- Không rollback được nếu binding bị xoá / đổi giữa 2 version — site tĩnh không có binding nên không gặp.

### GitHub Pages (`mochigamescoltd-arch.github.io`, repo public)

Pipeline mới không deploy vào đây. Smoke hằng ngày đỏ trên domain này:

1. Mở `https://github.com/mochigamescoltd-arch/mochigamescoltd-arch.github.io/commits/main` — có commit sau `7ddeba7` không? Repo còn public không?
2. Có commit lạ → người có quyền ghi repo public chạy:
   ```bash
   git clone https://github.com/mochigamescoltd-arch/mochigamescoltd-arch.github.io.git
   cd mochigamescoltd-arch.github.io
   git revert --no-edit 7ddeba7..HEAD   # hoàn tác các commit sau 7ddeba7, KHÔNG force push
   git push origin main
   ```
3. Chờ Pages build (tab Actions của repo public), chạy lại workflow smoke bằng tay.

## 7. Giám sát / log

- Site tĩnh, không có server log của riêng mình. Nguồn: GitHub Actions (CI, smoke), UptimeRobot (uptime), Cloudflare Web Analytics (sau khi live; không cookie, không dữ liệu cá nhân — chèn tay trong template theo tech-stack).
- 5xx / thời gian phản hồi cho site tĩnh: dựa vào UptimeRobot + smoke hằng ngày; chưa cần dịch vụ khác (YAGNI).

## 8. Chi phí ước tính

| Hạng mục | Chi phí |
|---|---|
| Cloudflare Workers static assets (Free) | $0 |
| Domain `mochigames.online` | ~1–5 $ năm đầu, gia hạn cao hơn (*giả định*, kiểm khi mua) |
| GitHub Actions (repo private) | $0 trong gói; ước ~300 phút/tháng (build + preview + smoke 2 domain mỗi ngày); *giả định* hạn mức 2 000 phút/tháng — kiểm Settings → Billing |
| UptimeRobot Free | $0 |

Cảnh báo: lighthouse + Playwright là phần tốn phút nhiều nhất; nếu gần hết hạn mức → chỉ chạy Lighthouse khi PR đổi `site/src/`.

## 9. Hạn chế đã biết

- `wrangler versions upload --preview-alias` là cách ADR-0002 đã chọn; tài liệu Cloudflare (2026-12-10) khuyến nghị `wrangler preview` (Previews) cho PR và ghi alias Version URL dùng chung tài nguyên production. Với site tĩnh không có binding thì không vấn đề; xem lại nếu thêm Worker script.
- Playwright CI mới cài chromium; Firefox / Edge / WebKit trong ma trận [test-strategy §3](../qa/test-strategy.md) cần thêm khi `site/playwright.config` khai các project đó.
- Tên biến môi trường e2e đọc URL preview chưa được chốt với FE: workflow đặt cả `BASE_URL` và `PLAYWRIGHT_BASE_URL`.
