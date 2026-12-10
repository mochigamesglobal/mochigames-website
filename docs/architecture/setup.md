# Cài đặt môi trường phát triển — website-v2

Dành cho người mới clone repo. Kiến trúc, cấu trúc thư mục và quyết định kỹ thuật nằm ở [tech-stack.md](tech-stack.md) (§1 cấu trúc, §2 danh mục, §3 cấu hình Cloudflare) — không chép lại ở đây.

## 1. Yêu cầu

| Công cụ | Phiên bản | Ghi chú |
|---|---|---|
| Node.js | 24.x (LTS) | `node -v`; gói `site/package.json` có `engines.node` |
| npm | đi kèm Node (11.x) | Dùng `npm ci`, không dùng `npm install` trừ khi đổi dependency |
| Git | bất kỳ bản mới | Remote `origin` = repo private `mochigamesglobal/mochigames-website` |

Không cần Docker, database, biến môi trường hay file `.env` để build và test local. Chỉ deploy mới cần secret (mục 4) và chỉ CI dùng.

## 2. Bắt đầu

```bash
git clone https://github.com/mochigamesglobal/mochigames-website.git
cd mochigames-website/site
npm ci
npm run build        # ghi site/dist/
```

## 3. Lệnh (chạy trong `site/`)

| Lệnh | Làm gì |
|---|---|
| `npm run build` | Sinh `site/dist/` từ template + `games.json` + `i18n`; schema sai thì fail |
| `npm run test:unit` | Unit test (`node:test`) cho script build |
| `npm run check:dist` | Kiểm đầu ra: không lẫn `docs/`…, 8 mục pháp lý khớp sha256 trong `legal-manifest.json` |
| `npm run lint` | `html-validate` trên `dist/` (bỏ qua file pháp lý) + `node --check` script |
| `npm run links` | Kiểm link nội bộ trên `dist/` |
| `npm run smoke:legal <baseUrl>` | Smoke URL pháp lý (200 không 3xx, sha256) trên một domain, vd. `https://mochigames.online` |
| `npm run e2e` | Playwright + axe; lần đầu chạy `npx playwright install chromium`; trỏ vào URL preview bằng `BASE_URL` (xem `site/` để biết tên biến chính xác) |
| `npm run preview` | Xem site build cục bộ |
| `npm run deploy` | `wrangler deploy` — **chỉ CI làm**, không chạy tay trừ khi rollback / khẩn cấp |

Thứ tự khuyên trước khi mở PR: `build` → `test:unit` → `check:dist` → `lint` → `links`.

> Danh sách script lấy theo thoả thuận với FE; nếu `site/package.json` có khác, `package.json` là chuẩn.

**Không sửa** các file pháp lý trong `site/public/` (7 file + `assets/styles.css`) và `site/legal-manifest.json` — `check:dist` sẽ fail (xem tech-stack §1).

## 4. CI/CD làm gì

File: `.github/workflows/`. Chi tiết, URL và rollback: [docs/ops/environments.md](../ops/environments.md).

| Khi | Workflow | Việc |
|---|---|---|
| PR vào `main` / `release/**` | `ci.yml` | build + lint + test + `check:dist` + links → preview Workers (`pr-<số>`) → smoke pháp lý + e2e trên preview → comment URL vào PR; Lighthouse (chưa chặn) |
| Push `main` | `ci.yml` | như trên → Environment `production` → `wrangler deploy` → smoke `mochigames.online` → lỗi thì rollback |
| Mỗi ngày 01:00 UTC | `legal-smoke-daily.yml` | smoke pháp lý `mochigames.online` + `mochigamescoltd-arch.github.io` |

Secret (chỉ tên; giá trị trong GitHub, không bao giờ trong repo):
- `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` — repo secret (preview) và Environment `production` (deploy).

Thiết lập tài khoản / token / domain: [docs/ops/cloudflare-setup-guide.md](../ops/cloudflare-setup-guide.md).

## 5. Quy ước làm việc

- Mỗi task một branch → PR vào branch phase `release/website-v2` (không commit thẳng `main`).
- Tài liệu nội bộ `docs/` tiếng Việt; tên file, biến, route, commit message tiếng Anh.
- Không commit `site/dist/`, `node_modules/`, secret.
