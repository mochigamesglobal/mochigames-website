# Tech stack — Mochi Games website v2

| Mục | Giá trị |
|---|---|
| Trạng thái | **Approved** (Kiên, 2026-12-10) — bản v2 sửa theo expert review vòng 2, chờ vòng 3 (chỉ mục phụ thuộc pháp lý) |
| Ngày | 2026-12-10 |
| Người soạn | Tech Expert (agent) |
| Đầu vào | [scope-website-v2 §3, §6](../plan/scope-website-v2.md) · [team.md](../plan/team.md) · [budget.md](../plan/budget.md) · `.kcgames/project.md` (Ngưỡng Gate, Ngôn ngữ) · code hiện có (`index.html`, `assets/`, `*/privacy-policy.html`, `USERDATADELETIONPOLICY.html`, `app-ads.txt`, `Burning_Fire_Privacy_Policy.txt`, `.github/workflows/static.yml`) · [review vòng 1](../reviews/website-v2-arch-review.md) |
| ADR | [0001 — script build Node](adr/0001-static-build-script-node.md) · [0002 — hosting Cloudflare Workers static assets](adr/0002-hosting-cloudflare-workers-static-assets.md) |

> Phiên bản trong bảng lấy từ `npm view <gói> version` ngày 2026-12-10; hành vi Cloudflare lấy từ tài liệu chính thức developers.cloudflare.com (cùng ngày). Khi cài: dùng bản mới nhất cùng major, ghi bản thật vào `package-lock.json`.
> Không có `overview.md` riêng: mục 1 của file này là overview (sơ đồ, môi trường, repo) — đủ cho site tĩnh.

## 1. Tóm tắt

- **Site tĩnh**, không backend, không DB, không đăng nhập, không thu dữ liệu cá nhân (liên hệ = `mailto`).
- **Hai repo** (quyết định Kiên 2026-12-10):
  - **Private** `mochigamesglobal/mochigames-website` (git remote `origin`): toàn bộ mã nguồn + `docs/`. Mọi PR, CI, deploy Workers chạy ở đây.
  - **Public** `mochigamescoltd-arch/mochigamescoltd-arch.github.io` (remote `public`): **giữ nguyên** `main` (commit `7ddeba7`) + `static.yml` → GitHub Pages tiếp tục phục vụ đúng file pháp lý + `app-ads.txt` hiện có ≥ 30 ngày. **Không** đổi nguồn deploy Pages, **không** `git mv` ở repo này. Chỉ sửa ở cutover M4 (cập nhật `app-ads.txt` nếu cần, rồi tắt Pages).
- **Build**: script Node (`site/scripts/build.mjs`) đọc template + `games.json` + `i18n/{en,vi}.json` → ghi **chỉ** `site/dist/`. Schema JSON sai → build fail. Script tự sinh `sitemap.xml`, hreflang, canonical, `_redirects`.
- **File pháp lý**: **chép** (không đổi byte, giữ path) từ repo public vào `site/public/` — 7 file pháp lý **và** tài nguyên chúng nạp cùng origin (`assets/styles.css`); `site/legal-manifest.json` ghi sha256 của cả 8 file. Build + smoke so hash trên **cả 2 domain**. Trang pháp lý có CSP riêng (mục 3) vì còn nạp Google Fonts + `<style>` inline.
- **Hosting**: Cloudflare Workers static assets (chỉ assets, không Worker script) — $0. Domain `*.github.io` do repo public phục vụ, pipeline mới không deploy vào đó.
- **CI**: GitHub Actions trên repo private — PR: build + test + preview (`wrangler versions upload --preview-alias`); `main`: deploy production (`wrangler deploy`) + smoke; lịch hằng ngày: smoke cả 2 domain.
- **Không** React / framework JS. JS phía trình duyệt chỉ khi thật cần (menu mobile).

### Luồng build → deploy
```mermaid
flowchart LR
  T[site/src/templates] --> B[build.mjs]
  D[site/src/data/games.json] -->|ajv schema| B
  I[site/src/i18n/en.json, vi.json] -->|ajv schema| B
  P[site/public — file pháp lý chép nguyên byte, ảnh, font, _headers] -->|chép nguyên byte| B
  M[site/legal-manifest.json] -->|so sha256| L2[L2: kiểm dist]
  B --> O[site/dist/] --> L2
  L2 -->|PR: versions upload --preview-alias| PV[Preview URL *.workers.dev]
  L2 -->|main: wrangler deploy| W[mochigames.online]
  PUB[repo public: main 7ddeba7 + static.yml — giữ nguyên] -->|Pages như hiện tại| GP[mochigamescoltd-arch.github.io]
  M -->|smoke hằng ngày, so sha256| W
  M -->|smoke hằng ngày, so sha256| GP
```

### Cấu trúc thư mục (repo private)
| Đường dẫn | Nội dung | Ai sửa |
|---|---|---|
| `site/package.json`, `site/package-lock.json` | Script `build`, `test`, `lint`, `preview`, `deploy`; `engines.node` | FE |
| `site/wrangler.jsonc` | Cấu hình Worker (mục 3) | DevOps |
| `site/scripts/build.mjs` | Script build (≤ 200 dòng; tách `render.mjs`, `seo.mjs`, `validate.mjs` khi dài) | FE |
| `site/src/templates/` | `layout`, `partials/` (header, footer, game-card), trang: `home`, `about`, `games`, `services`, `legal`, `privacy`, `404` | FE |
| `site/src/data/games.json` + `games.schema.json` | Nguồn duy nhất dữ liệu game (F-02, F-08) | BA / Content đề xuất, người dùng duyệt |
| `site/src/i18n/en.json`, `vi.json` + `i18n.schema.json` | Chữ hiển thị; VI phải đủ khoá của EN | Content |
| `site/src/styles/` | CSS + design tokens (biến CSS) → build ghi ra **`/css/site.css`** (path mới). **Cấm** ghi vào `/assets/styles.css` (path của trang pháp lý) | FE theo `docs/design/design-system.md` |
| `site/public/` | File **chép nguyên byte** từ repo public (giữ path): `privacy-policy.html`, `goldrush/`, `iosgoldrush/`, `mowrush/`, `USERDATADELETIONPOLICY.html`, `app-ads.txt`, `Burning_Fire_Privacy_Policy.txt` + **phụ thuộc pháp lý `assets/styles.css`**; thêm `assets/games/*.webp`, `fonts/`, `_headers`, `robots.txt`, favicon | DevOps / FE — file pháp lý + `assets/styles.css` **cấm sửa** trước cutover |
| `site/legal-manifest.json` | `{ "<path>": "<sha256>" }` cho **8 mục** = 7 file pháp lý + `assets/styles.css` (phụ thuộc), lấy từ `public/main` commit `7ddeba7` (lệnh: `git show 7ddeba7:<path> \| shasum -a 256`; `assets/styles.css` = `17949d4e…0566`, 4 340 byte — kiểm lại khi tạo file). Smoke L2 / L7 duyệt **mọi mục** trong manifest | DevOps (sửa chỉ khi Kiên duyệt đổi file pháp lý) |
| `site/tests/` | Smoke URL + hash, unit test (`node:test`), Playwright + axe, link checker | QA |
| `site/dist/` | Đầu ra build — **gitignore**, là thứ duy nhất được deploy | — |
| `.github/workflows/static.yml` (repo private) | Bản thừa kế từ repo cũ — **xoá / thay** bằng workflow mới (repo private không dùng Pages; giữ lại sẽ fail mỗi lần push `main`) | DevOps |

### URL
| Loại | Ví dụ | Ghi chú |
|---|---|---|
| Trang EN mới | `/`, `/about/`, `/games/`, `/services/`, `/legal/` | Thư mục + `index.html` |
| Trang VI | `/vi/`, `/vi/about/`, … | Cùng template, chữ từ `vi.json` |
| Trang riêng game (F-08, P1) | `/games/<slug>/` | Sinh từ `games.json` |
| Chính sách công ty mới (F-05) | `/privacy/` (bản VI `/vi/privacy/` nếu spec F-05 yêu cầu — BA chốt) | Path **mới**; link "Privacy" chung ở Legal hub / footer trỏ tới đây |
| Phụ thuộc pháp lý (1) | `/assets/styles.css` | Nạp bởi `privacy-policy.html` + 3 trang game (`../assets/styles.css`). **200, sha256 khớp manifest**; path **giữ riêng** cho file này — CSS site mới ở `/css/site.css` |
| URL pháp lý cũ (7) | `/privacy-policy.html` (**chính sách Burning Fire** — store Burning Fire trỏ vào đây, **không** thay bằng chính sách công ty), `/goldrush/privacy-policy.html`, `/iosgoldrush/privacy-policy.html`, `/mowrush/privacy-policy.html`, `/USERDATADELETIONPOLICY.html`, `/app-ads.txt`, `/Burning_Fire_Privacy_Policy.txt` | **200, không 3xx, sha256 khớp manifest** trên cả 2 domain (ADR-0002) |

### Môi trường
| Môi trường | Ở đâu | Deploy khi |
|---|---|---|
| Preview (= staging) | `pr-<số>-mochigames-site.<account>.workers.dev` | Mỗi PR vào `release/website-v2` / `main` |
| Production mới | `mochigames.online` | Push `main` repo private |
| Production cũ (store đang khai) | `mochigamescoltd-arch.github.io` | **Không deploy** — đóng băng tới cutover M4 |

## 2. Danh mục

| Nhóm | Mục | Lựa chọn | Phiên bản | Ưu tiên | License / chi phí | ADR | Trạng thái | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| stack | Frontend | HTML + CSS + JS thuần, sinh bởi script build Node | — | P0 | — / $0 | 0001 | Installed | — |
| stack | Runtime build | Node.js LTS | 24.x (máy Kiên đang có 24.16.0; Maintenance LTS tới 2028-04-30) | P0 | MIT / $0 | 0001 | Installed | — |
| stack | Backend / API · DB · Auth | Không có | — | — | — | — | Approved | scope §3 Hệ thống |
| stack | Hosting | Cloudflare Workers static assets (không Worker script) | `compatibility_date` = ngày tạo | P0 | Free: request tới asset miễn phí, không giới hạn; ≤ 20 000 file, ≤ 25 MiB / file / $0 | 0002 | Approved | — |
| stack | Hosting song song | GitHub Pages của **repo public cũ, giữ nguyên** (`static.yml`, `path: '.'`, commit `7ddeba7`) ≥ 30 ngày; pipeline mới không deploy vào đây | — | P0 | $0 | 0002 | Approved | Quyết định Kiên 2026-12-10 |
| libs | Template engine | `eta` (auto-escape, layout + partial, không phụ thuộc) | 4.6.1 | P0 | MIT / $0 | 0001 | Installed | — |
| libs | Kiểm schema JSON | `ajv` (draft 2020-12: `ajv/dist/2020`) + `ajv-formats` (uri, date) | 8.20.0 · 3.0.1 | P0 | MIT / $0 | 0001 | Installed | — |
| libs | Font | Nunito self-host, woff2 subset latin + vietnamese, `font-display: swap`; nguồn `@fontsource/nunito` (chép woff2 vào `public/fonts/`) | 5.3.1 | P0 | OFL-1.1 / $0 | — | Approved | — |
| libs | Minify HTML | `html-minifier-terser` — **tuỳ chọn**, chỉ bật nếu Lighthouse < 90; **không** áp cho file pháp lý + `assets/styles.css` | 7.2.0 | P2 | MIT / $0 | — | Approved | — |
| libs | i18n | Tự viết: tra khoá từ `i18n/{en,vi}.json`, schema bắt VI đủ khoá EN | — | P0 | — | 0001 | Installed | — |
| sdk | Analytics | Cloudflare Web Analytics (beacon JS, không cookie → không cần banner consent); nguồn INP / LCP / CLS thật sau live. Beacon **chèn tay trong template**, **không** bật tự chèn (auto-inject sửa byte HTML → trang pháp lý lệch hash); trang pháp lý không có beacon | — | P0 | $0 | — | Approved | — |
| sdk | Thanh toán · email · push · Sentry | Không dùng | — | — | — | — | Approved | scope §3 |
| accounts | Cloudflare | Tài khoản Free — **Kiên giữ**; Worker `mochigames-site` (tên đề xuất) | — | P0 | $0 | 0002 | Approved | — |
| accounts | Domain | `mochigames.online` mua + DNS trên Cloudflare (Workers Custom Domain, khai trong `wrangler.jsonc` — mục 3) | — | P0 | ~1–5 $ năm đầu, gia hạn cao hơn (*giả định*, kiểm khi mua) | 0002 | Approved | — |
| accounts | GitHub — repo code | **Private** `mochigamesglobal/mochigames-website` (remote `origin`). Secret **tên** `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` — token production đặt trong GitHub **Environment `production`** (chỉ branch `main`); Kiên tự nhập | — | P0 | $0 | 0002 | Approved | Quyết định Kiên 2026-12-10 |
| accounts | GitHub — repo Pages cũ | Public `mochigamescoltd-arch/mochigamescoltd-arch.github.io` (remote `public`) — chỉ đọc tới cutover M4 | — | P0 | $0 | 0002 | Approved | Quyết định Kiên 2026-12-10 |
| accounts | Email liên hệ | Gmail hiện có (mailto) | — | P0 | $0 | — | Approved | scope §8 #5 |
| mcp | Playwright | Dùng — QA, FE, Designer mở preview, chụp màn | — | P0 | $0 | — | Approved | — |
| mcp | Cloudflare | Dùng — DevOps kiểm Worker, DNS, deployment (server API mới `mcp.cloudflare.com/mcp`; bản Workers Bindings đã deprecated) | — | P1 | $0 | — | Approved | — |
| mcp | Context7 | Dùng — tra tài liệu wrangler / ajv / eta / Playwright | — | P1 | $0 | — | Approved | — |
| mcp | Firebase · Sentry · Figma | Không dùng (site không có Firebase; gần như không JS; design làm ở `docs/design/`) | — | — | — | — | Approved | — |
| tools | Package manager | npm (đi kèm Node, máy có 11.13.0) + `package-lock.json`, CI dùng `npm ci` | 11.x | P0 | Artistic-2.0 / $0 | — | Installed | — |
| tools | CLI deploy | `wrangler` (devDependency, cố định trong lockfile) | 4.173.0 (cần Node ≥ 22.19.0) | P0 | MIT OR Apache-2.0 / $0 | 0002 | Installed | — |
| tools | CI | GitHub Actions trên repo private: `actions/setup-node` v7.2.0, gọi `npx wrangler` (hoặc `cloudflare/wrangler-action` v4.1.3). Ràng buộc bảo mật ở dưới bảng | — | P0 | Private: phút miễn phí có giới hạn — *giả định* 2 000 phút / tháng (gói GitHub Free), dùng ước ~300 phút / tháng; **kiểm** Settings → Billing trước `/setup-verify` | 0002 | Installed | — |
| tools | Preview theo PR | `wrangler versions upload --preview-alias pr-<số>` → URL `*.workers.dev`; `_headers` gắn `X-Robots-Tag: noindex` theo host `*.workers.dev` (kiểm N1 — mục 3) | — | P0 | $0 | 0002 | Installed | — |
| tools | Lint (chặn PR) | `html-validate` trên trang **sinh từ template** trong `dist/` (loại trừ 7 file pháp lý — không được sửa byte); JS: `node --check` cho `site/scripts/*.mjs`. Không dùng ESLint (JS < 1 file phía trình duyệt — YAGNI) | 11.28.0 | **P0** | MIT / $0 | — | Installed | Review vòng 1 mục C |
| tools | Format | `prettier` (chỉ format, không chặn build, không chạy trên `site/public/`) | 3.10.2 | P2 | MIT / $0 | — | Approved | — |
| tools | Codex CLI | Viết code FE (vai developer) | — | P0 | Codex Plus (gói Kiên) | — | Approved | budget.md §1 |
| test | Unit test | `node:test` (có sẵn trong Node 24, không thêm gói) — test `render`, `seo` (hreflang, canonical, sitemap), sinh `_redirects`, kiểm manifest | — | P0 | $0 | 0001 | Installed | Review vòng 1 mục C |
| test | Smoke URL pháp lý + hash | Script Node: mọi mục trong `site/legal-manifest.json` (7 URL pháp lý + `/assets/styles.css`) **GET + HEAD**, không theo redirect → 200; body sha256 khớp manifest — **chặn deploy** (L2 trên `dist/`, L7 trên domain). Hash không bắt lỗi CSP → thêm kiểm hiển thị (ma trận N1, dòng "Trang pháp lý render đúng") | — | P0 | $0 | 0002 | Installed | — |
| test | E2E + trợ năng | `@playwright/test` + `@axe-core/playwright` (WCAG 2.2 AA) trên preview | 1.65.2 · 4.14.1 | P0 | Apache-2.0 · MPL-2.0 (chỉ dev, không phát hành) / $0 | — | Installed | — |
| test | Hiệu năng | `@lhci/cli` (Lighthouse CI, mobile): Performance + Accessibility ≥ 90; LCP, CLS theo Ngưỡng Gate; **TBT ≤ 200 ms** làm chỉ số thay INP (Lighthouse lab không đo INP). INP thật lấy từ Cloudflare Web Analytics sau live | 0.17.0 | P0 | Apache-2.0 / $0 | — | Installed | Review vòng 1 mục C |
| test | Link checker | `linkinator` trên `dist/` (link nội bộ) | 8.1.0 | P0 | MIT / $0 | — | Installed | — |
| test | Schema dữ liệu | `ajv` trong `build.mjs` (fail build) | như libs | P0 | MIT | 0001 | Installed | — |
| test | Smoke hằng ngày | Workflow `schedule` (1 lần / ngày) trên repo private: L7 (200 + sha256, GET + HEAD) cho **cả 2 domain** trong 30+ ngày song song; fail → email Actions tới Kiên. `schedule` chỉ chạy bản workflow trên branch mặc định `main` → đưa workflow cron vào `main` bằng PR riêng ngay ở `/setup-install` (không chờ merge `release/website-v2`) | — | P0 | $0 (trong phút Actions) | 0002 | Installed | scope §3 "hằng ngày 30 ngày đầu" |
| test | Uptime | UptimeRobot free — URL pháp lý + `app-ads.txt` 5 phút/lần, **tắt follow redirects** (*cần kiểm* gói free có tuỳ chọn; không có → dựa vào smoke hằng ngày để bắt 3xx / đổi nội dung), báo email Kiên | — | P1 | $0 | — | Approved | — |

**Ràng buộc CI / secret** (DevOps làm theo ở `/setup-install`):
- Workflow preview dùng `pull_request`; **cấm** `pull_request_target`. Bỏ qua bước preview khi PR từ fork (`github.event.pull_request.head.repo.full_name != github.repository`).
- Job deploy production khai `environment: production`; Environment `production` chỉ cho branch `main`. Token preview (nếu tách) để ở secret repo, quyền giống token production nhưng không gắn Environment.
- Mỗi job khai `permissions:` tối thiểu (mặc định `contents: read`).

> Chiến lược test chi tiết (mức, ma trận trình duyệt, ngưỡng) do QA ghi ở `docs/qa/test-strategy.md`; ngưỡng theo `.kcgames/project.md` mục Ngưỡng Gate.

## 3. Cấu hình Cloudflare đề xuất (cần kiểm ở `/setup-verify`)

```jsonc
// site/wrangler.jsonc — không có "main": chỉ static assets
{
  "name": "mochigames-site",
  "compatibility_date": "<ngày tạo>",
  "workers_dev": true,          // cần cho preview URL; trang *.workers.dev bị noindex qua _headers
  "preview_urls": true,         // bật URL preview theo version / alias
  "routes": [
    { "pattern": "mochigames.online", "custom_domain": true }
  ],
  "assets": {
    "directory": "./dist/",
    "html_handling": "none",          // /privacy-policy.html → 200, không 307
    "not_found_handling": "404-page"  // đường dẫn lạ → 404.html, mã 404
  }
}
```

- **Custom domain khai trong `routes`** (không gắn tay trên dashboard) để cấu hình nằm trong code, `wrangler deploy` không làm lệch với dashboard. Hệ quả: token cần quyền zone.
- **Quyền token tối thiểu** (`CLOUDFLARE_API_TOKEN`, *cần kiểm N1* — thiếu quyền thì `wrangler deploy` báo lỗi rõ): Account → `Workers Scripts: Edit`; Zone `mochigames.online` → `Workers Routes: Edit`, `DNS: Edit` (custom domain tạo bản ghi DNS), `Zone: Read`. Giới hạn token vào đúng 1 account + 1 zone.
- Mặc định `auto-trailing-slash` **trả 307** cho `/x.html` → vi phạm "200 không 3xx" → phải `none`.
- Với `none`, `/` và `/about/` **không** tự trả `index.html` → build sinh `_redirects` dạng proxy 200: `/ /index.html 200`, `/about/ /about/index.html 200`, … và `/about /about/ 301`.
- `_headers` (trong `public/`): khối `/*` — `Content-Security-Policy` (cho phép `static.cloudflareinsights.com` script + `cloudflareinsights.com` connect; style / font chỉ `'self'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`; cache dài cho `/fonts/*`, `/css/*`, `/assets/games/*` (**không** khai cho `/assets/*` — `/assets/styles.css` giữ cache mặc định để sửa ở cutover có hiệu lực ngay). **Không** đổi `Content-Type` của `app-ads.txt` (`text/plain`).
- **CSP riêng cho 5 trang pháp lý HTML** (đã kiểm tại `7ddeba7`: 4 trang nạp `assets/styles.css` + Google Fonts `fonts.googleapis.com` / `fonts.gstatic.com`; `USERDATADELETIONPOLICY.html` dùng `<style>` inline; không trang nào có `<script>`, `<img>`, thuộc tính `style=`, `@import` / `url()` trong CSS). Theo tài liệu Cloudflare (Workers static assets → Headers, kiểm 2026-12-10): request khớp nhiều khối **nhận header của mọi khối**, header khai 2 lần bị **nối bằng dấu phẩy** (với CSP = 2 policy cùng áp, chặt hơn); `! <tên>` chỉ gỡ header mà **khối đứng trước** đã gắn → khối pháp lý phải đặt **sau** khối `/*`, gỡ rồi đặt lại:
  ```txt
  # Khối /* (đủ header ở trên); comment chỉ đặt ở đầu dòng, ngoài khối
  /*
    Content-Security-Policy: <CSP site mới>

  # 5 khối giống nhau: /privacy-policy.html, /goldrush/privacy-policy.html,
  # /iosgoldrush/privacy-policy.html, /mowrush/privacy-policy.html, /USERDATADELETIONPOLICY.html
  /privacy-policy.html
    ! Content-Security-Policy
    Content-Security-Policy: default-src 'none'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  ```
  Khai từng path (không dùng splat / placeholder) để trang mới không vô tình nhận CSP nới. `'unsafe-inline'` chỉ cho style, không cho script; giới hạn 100 khối / file — còn dư. Google Fonts trên trang pháp lý là request bên thứ ba (khác font self-host của site mới) — **ghi nhận, không đổi trước cutover**; xem lại khi sửa chính sách ở M4.
- `Strict-Transport-Security`: lần đầu `max-age=300`, **không** `includeSubDomains`, **không** `preload`; tăng dần (1 ngày → 1 tuần → 1 năm) sau khi live ổn ≥ 2 tuần. Preload chỉ xem lại sau cutover.
- `X-Robots-Tag: noindex` theo host: `_headers` khai `https://*.workers.dev/*` (cú pháp URL đầy đủ như `_redirects`). Hỗ trợ khớp theo host trên Workers **chưa kiểm** → kiểm N1; không chạy → chấp nhận rủi ro Minor (canonical đã trỏ `.online`), ghi vào `docs/ops/`.

### Ma trận kiểm N1 (`/setup-verify`, trên preview rồi production)
`curl` không theo redirect (`-s -o /dev/null -w '%{http_code} %{redirect_url}'`), chạy cả `GET` và `HEAD` (`-I`):

| Đường dẫn | Kỳ vọng |
|---|---|
| `/`, `/vi/`, `/about/`, `/vi/about/` | 200, có header CSP (qua rewrite) |
| `/about` | 301 → `/about/` |
| `/index.html`, `/about/index.html` | 200, canonical trỏ URL thư mục |
| 7 URL pháp lý + `/assets/styles.css` | 200, sha256 khớp manifest; `/assets/styles.css` có `Content-Type: text/css` |
| 5 trang pháp lý HTML — header | Đúng **1** header `Content-Security-Policy`, giá trị = CSP pháp lý (không bị nối với CSP `/*`): `curl -sI <url> \| grep -i '^content-security-policy'` |
| Trang pháp lý render đúng (Playwright trên preview, rồi production) | Mở 5 trang: `/assets/styles.css` 200; request `fonts.googleapis.com` + `fonts.gstatic.com` 200 (4 trang có font); **0** lỗi CSP trong console / sự kiện `securitypolicyviolation`; chụp màn so với `mochigamescoltd-arch.github.io` cùng path — bố cục giống |
| `/app-ads.txt` | 200, `Content-Type: text/plain` |
| `/khong-co` · `/vi/khong-co` | 404 (trang 404 VI nếu build sinh `vi/404.html`) |
| `/_headers`, `/_redirects` | 404 (không phục vụ công khai) |
| Preview URL bất kỳ | có `X-Robots-Tag: noindex` (nếu không → ghi rủi ro, xem trên) |
| Production `mochigames.online/` | **không** có `X-Robots-Tag: noindex` |

**Ai quyết, khi nào**: dòng proxy 200 / pháp lý fail ngày N1 → **Tech Expert chọn dự phòng 1 trong ngày** (đổi cấu hình, vẫn trong ADR-0002), báo Kiên một dòng. Dự phòng 1 cũng fail → dự phòng 2 cần ADR mới + Kiên duyệt trước khi làm. Chưa có cách chạy được → **không** deploy production (domain cũ vẫn chạy, không ảnh hưởng store).

## 4. Ngoài phạm vi kỹ thuật (YAGNI — khi nào cần)
| Không làm bây giờ | Làm khi |
|---|---|
| Astro / framework SSG | Có blog / > 30 trang / cần MDX (ADR-0001) |
| Worker script (form liên hệ, rewrite động) | Phase form liên hệ; hoặc `_redirects` proxy không chạy như tài liệu |
| Lọc game phía client | > 10 game (scope §3) |
| Bundler JS / CSS | JS > 1 file hoặc CSS > ~30 KB |
| ESLint | JS phía trình duyệt > 1 file |

## 5. Rủi ro kỹ thuật
| Rủi ro | Mức | Cách giảm |
|---|---|---|
| `html_handling: none` + `_redirects` proxy không phục vụ `/` như kỳ vọng | Major | Ma trận kiểm N1 (mục 3); dự phòng ADR-0002 |
| `app-ads.txt` hiện ghi `OWNERDOMAIN=mochigames.store` (khác `.online` và `github.io`) | Major (doanh thu ads) | Không đổi tới cutover M4 (scope §6); chép nguyên byte; Kiên xác nhận domain store đang khai trước cutover |
| Ai đó sửa repo public trong 30 ngày → Pages đổi nội dung / 404 | Critical nếu xảy ra | Repo public đóng băng (đề xuất bật branch protection `main`); smoke hằng ngày so hash bắt lệch trong ≤ 24 giờ |
| Branch `release/website-v2`, `docs/scope-website-v2` đã push lên repo **public** → `docs/` (budget, team, scope) đọc được trên github.com | Minor | Kiên quyết xoá các branch đó trên repo public (agent không được xoá branch) |
| Preview `*.workers.dev` công khai, bị index | Minor | `X-Robots-Tag` theo host (kiểm N1); canonical luôn trỏ `mochigames.online` |
| Lỗi template / format làm hỏng file pháp lý | Critical nếu xảy ra | File pháp lý trong `public/`, **không qua template / minify / prettier / html-validate**; L2 so sha256 chặn PR |
| Trang pháp lý đúng byte nhưng hiển thị hỏng (CSS 404 / bị CSS mới ghi đè, CSP chặn font / `<style>`) — hash vẫn xanh | Major | `assets/styles.css` chép nguyên byte + trong manifest; CSS mới ở `/css/site.css`; CSP riêng path pháp lý; dòng N1 "Trang pháp lý render đúng". Lỗi CSP → sửa `_headers`, **không** sửa file pháp lý, **không** nới CSP `/*` |
| Hết phút GitHub Actions (repo private) | Minor | Kiểm hạn mức ở `/setup-verify`; Playwright cache trình duyệt; chỉ chạy Lighthouse trên PR đổi `site/src/` |

## 6. Câu hỏi mở
_Đã chốt (Kiên, 2026-12-10):_ Node 24 LTS · `eta` · npm · `linkinator` · `html_handling: none` + `_redirects` proxy 200 (kiểm N1, dự phòng theo ADR-0002) · chỉ preview theo PR (preview PR vào `release/website-v2` = staging) · uptime UptimeRobot free · không có iPhone thật → Safari iOS chỉ qua Playwright WebKit (rủi ro đã biết) · MCP Firebase / Sentry / Figma không dùng · repo code chuyển sang private, repo public giữ nguyên tới cutover · `/privacy-policy.html` giữ là chính sách Burning Fire (store Burning Fire trỏ vào đây), chính sách công ty ở `/privacy/`.
_Đã chốt (Tech Expert, theo review vòng 1, 2026-12-10):_ unit test `node:test` · lint = `html-validate` (nâng P0) + `node --check` · TBT thay INP trong CI.
Còn mở (không chặn):
- Store listing hiện khai domain nào (`mochigames.store` hay `*.github.io`) ← Kiên, cần trước cutover M4.
- Có bản VI của chính sách công ty (`/vi/privacy/`) không ← BA, spec F-05.
- Xoá branch `release/website-v2`, `docs/scope-website-v2` trên repo public ← Kiên.

## 7. Lịch sử thay đổi
| Phiên bản | Ngày | Thay đổi | Người duyệt |
|---|---|---|---|
| v0 | 2026-12-10 | Tạo từ `/setup-confirm all` (Tech Expert) | — |
| v1 | 2026-12-10 | Sửa theo [review vòng 1](../reviews/website-v2-arch-review.md) + quyết định Kiên: repo private / repo public giữ Pages nguyên, manifest sha256 7 file, `/privacy/` mới, cấu hình `wrangler.jsonc` (workers_dev, preview_urls, routes, quyền token), ma trận kiểm N1 + người quyết dự phòng, `node:test` + lint P0, TBT thay INP, ràng buộc secret CI, HSTS không preload, smoke hằng ngày, trạng thái thống nhất | expert review vòng 2: REQUEST CHANGES (1 Major) |
| v2 | 2026-12-10 | Sửa theo [review vòng 2](../reviews/website-v2-arch-review.md#vòng-2--2026-12-10) (chưa merge nên sửa tại chỗ): phụ thuộc trang pháp lý (`assets/styles.css` chép nguyên byte, manifest 8 mục; CSS site mới `/css/site.css`); `_headers` CSP riêng 5 trang pháp lý bằng `! Content-Security-Policy` (cú pháp kiểm theo tài liệu Cloudflare); cache dài bỏ `/assets/*`; beacon không auto-inject; 3 dòng ma trận N1 + 1 rủi ro; cron vào `main` sớm | chờ expert review vòng 3 |
