# Scope: Mochi Games website v2 — G0 (Web)

| Mục | Nội dung |
|---|---|
| Trạng thái | **Approved** |
| Người duyệt / ngày | Kiên, 2026-12-10 (`/define-gate`) |
| Phiên bản | v1 |
| Nguồn | brief người dùng 2026-12-10 · `/pm-change` change-website-v2 ([changes.md](changes.md)) · `/define-brief`, `/define-debate 2`, `/define-scope` 2026-12-10 · [PROJECT_CONTEXT](../PROJECT_CONTEXT.md) |
| Kế thừa | — (sản phẩm đang chạy chưa có scope; hiện trạng: [PROJECT_CONTEXT §1–3](../PROJECT_CONTEXT.md)) |

## Brief gốc
> Lọc lại toàn bộ nội dung của trang web tĩnh, thiết kế lại 1 website hoàn chỉnh cho 1 công ty game, domain tạm thời là mochigames.online, sẽ deploy lên cloudfare, Website có đầy đủ giới thiệu về công ty là 1 GameStudio, giới thiệu các sản phẩm của công ty (bổ sung các game trên Playstore và Apple Store mới nhất) Kèm các dịch vụ của công ty (Outsourcing Game châts lượng cao, nhận hỗ trợ các dịch vụ liên quan đến biến ý tưởng Game thành 1 sản phẩm hoàn chỉnh và live operation (Các Stage trong KCGames AIDD), Trước mắt là thế,
> — người dùng (chủ dự án), 2026-12-10

## 1. Tổng quan sản phẩm
| Mục | Nội dung |
|---|---|
| Một câu | Website công ty của game studio Mochi Games: giới thiệu studio, game đã phát hành, dịch vụ phát triển game, và các trang pháp lý mà store / mạng quảng cáo cần |
| Người dùng & vai trò | Khách tiềm năng thuê outsourcing / phát triển game · người chơi (tìm game, đọc chính sách) · store & mạng quảng cáo (chính sách, `app-ads.txt`) · chỉ có khách truy cập, không đăng nhập |
| Nền tảng | Web (máy tính + điện thoại), EN + VI |
| Điểm khác biệt | Studio vừa tự phát hành game thật trên Google Play + App Store vừa nhận làm game cho khách theo quy trình trọn vòng đời (ý tưởng → ra mắt → Live Ops); game đã ship là bằng chứng |

### Luồng chính
```mermaid
flowchart LR
  A[Vào trang chủ] --> B{Ai?}
  B -->|Khách B2B| C[Services + quy trình 4 nhóm] --> D[Case study = game của studio] --> E[Email liên hệ mailto]
  B -->|Người chơi| F[Games] --> G[Link Play Store / App Store]
  B -->|Store / ad network| H[Legal hub · chính sách theo game · app-ads.txt]
```

## 2. Câu trả lời của người dùng
| Chủ đề | Câu hỏi | Trả lời | Nguồn |
|---|---|---|---|
| Mục tiêu | Bản này để làm gì? KPI? | **Cả hai ngang nhau**: (a) thu khách outsourcing — số email liên hệ dịch vụ / tháng, lượt xem Services; (b) thương hiệu + hồ sơ nhà phát hành — trang pass review store, `app-ads.txt` được xác minh. Ngưỡng số: chưa có | `/define-brief` |
| Người dùng | Nhóm, vai trò / quyền | Khách truy cập công khai, không đăng nhập | brief |
| Nền tảng | Web / app | Web; domain `mochigames.online` | brief |
| Tính năng chính | P0 bản đầu | Giới thiệu studio · Games (Play Store + App Store, agent tự tra trang developer, người dùng duyệt) · Services (outsourcing; ý tưởng → sản phẩm; Live Ops theo stage AIDD) · Case study = **game của chính studio** (không nêu khách) · Legal hub · Liên hệ **mailto** | brief · `/pm-change` · `/define-brief` |
| Pháp nhân | Trình bày MOCHIGAMES / KCGAMES | MOCHIGAMES = đơn vị phát hành, KCGAMES = đơn vị sản xuất; giữ như nội dung các file policy hiện có | `/pm-change` |
| Timeline | Ngày ra mắt | **Trong 1 tuần** — ~2026-12-17 | `/define-brief` |
| Ngân sách | Hosting / tháng | **$0** — chỉ gói free Cloudflare; chi phí duy nhất: domain `.online`. Token / giờ người: chưa đặt trần | `/define-brief` |
| Ràng buộc stack / hosting | Cloud, tích hợp, dữ liệu cá nhân | Cloudflare bắt buộc; không thu thập dữ liệu cá nhân (mailto); URL cũ **chuyển hết sang `.online`** (store listing + `app-ads.txt`) | brief · `/pm-change` |
| Ngôn ngữ & thuật ngữ | Public một / nhiều ngôn ngữ; thuật ngữ | **EN + VI**; thuật ngữ ngành (Live Ops, Soft Launch, UA, Outsourcing…) **giữ tiếng Anh**, giải thích ngắn lần đầu | `/pm-change` · `/define-brief` |
| Ngoài phạm vi | Không làm | Trang tuyển dụng (Careers) · blog / tin tức (phase sau) · form liên hệ qua Worker (phase sau) · case study khách outsourcing | `/define-brief` |

## 3. Scope chốt
- **Mục tiêu & KPI** (đo bằng Cloudflare Web Analytics, không cookie): ≥ 3 email liên hệ dịch vụ / tháng sau 60 ngày · 100% URL pháp lý trả 200 trên mọi domain đang khai · `app-ads.txt` được ad network xác minh trong 14 ngày kể từ khi sửa store.
- **Nền tảng:** web responsive (360–1440px), EN ở `/`, VI ở `/vi/` · **Người dùng / vai trò:** khách truy cập công khai (khách B2B, người chơi), crawler store / ad network — không đăng nhập, không phân quyền.
- **Domain:** `mochigames.online` là **domain chính thức**. GitHub Pages (`mochigamescoltd-arch.github.io`) chạy song song ≥ 30 ngày → sau đó sửa store listing + `OWNERDOMAIN` → tắt Pages khi ad network xác minh xong.
- **Pháp nhân:** ghi theo từng game, đúng nội dung file policy (MOCHIGAMES phát hành, KCGAMES sản xuất).

### Danh sách tính năng
| # | Tính năng | Ưu tiên | Vì sao cần ở bản này | Ghi chú |
|---|---|---|---|---|
| F-01 | Home + About (studio) | P0 | Ấn tượng đầu cho B2B + người chơi | Hero 2 thông điệp (game · dịch vụ); thông tin studio do người dùng cấp N2 |
| F-02 | Games — danh sách thẻ game | P0 | Bằng chứng đã ship; thay landing cũ | `games.json` một nguồn: tên, icon, store, link, link chính sách, ngày lấy dữ liệu; agent tra Google Play + App Store, người dùng duyệt; gồm Burning Fire; không bịa rating / lượt tải |
| F-03 | Services + quy trình studio | P0 | KPI B2B | 3 dịch vụ (Outsourcing · Idea → Product · Live Ops); 11 stage gom 4 nhóm, tên công khai "studio process from idea to Live Ops"; không nêu tên công cụ nội bộ / AI |
| F-04 | Liên hệ mailto | P0 | KPI B2B | CTA ở header, footer, cuối Services; giữ email gmail hiện tại |
| F-05 | Legal hub + chính sách | P0 | Store yêu cầu; sửa BUG-001 | Trang chính sách công ty mới (link "Privacy" chung); chính sách theo game + xoá dữ liệu **giữ nguyên path, chỉ EN**; Legal hub VI link sang "(English)" |
| F-06 | Hạ tầng Cloudflare + chuyển domain | P0 | Yêu cầu brief; bảo vệ doanh thu ads | `site/` → thư mục build, Workers static assets, CI + preview, gỡ `static.yml` (`path: '.'`), `app-ads.txt` cả 2 domain, smoke 200, runbook cutover + rollback (`docs/ops/`) |
| F-07 | Bản tiếng Việt | P0 (trễ ≤ 3 ngày) | Brief: EN + VI | Home/About/Services/Contact đầy đủ, mô tả game ngắn; thuật ngữ ngành giữ tiếng Anh |
| F-08 | Trang riêng từng game + case study | P1 | Tăng sức thuyết phục B2B | Template từ `games.json`; chỉ khi có screenshot / banner |
| F-09 | 404, SEO (meta, OG, sitemap, hreflang, canonical) | P0 | Chất lượng + SEO | Sinh tự động khi build |

### Hệ thống
| Hệ thống | Có / Sau / Không | Ghi chú | Tài liệu |
|---|---|---|---|
| Đăng nhập / đăng ký | Không | Site công khai | — |
| Phân quyền theo vai trò | Không | | — |
| Trang quản trị (admin) | Không | Sửa nội dung qua JSON + PR | — |
| Thanh toán / gói thuê bao | Không | | — |
| Thông báo email | Không | mailto | — |
| Push notification | Không | | — |
| Upload file / ảnh | Không | | — |
| Tìm kiếm / lọc | Sau | Lọc game theo nền tảng khi > 10 game | — |
| Nội dung / blog / CMS | Sau | Phase sau → chuyển Astro | `docs/content/` |
| SEO | Có | meta, OG, sitemap, hreflang, canonical | `docs/spec/` |
| Analytics | Có | Cloudflare Web Analytics, không cookie → không cần banner consent | `docs/spec/` |
| Đa ngôn ngữ | Có | EN gốc, VI `/vi/`; chính sách chỉ EN | `docs/spec/` |
| Trợ năng (WCAG) & responsive | Có | WCAG 2.2 AA, 360/768/1024/1440, không dark mode | `docs/design/` |
| Tích hợp bên thứ ba | Không | Chỉ link store | — |
| Dữ liệu cá nhân & bảo mật | Có | Không thu thập dữ liệu; `_headers` (CSP…); chính sách công ty | `docs/spec/` + `docs/architecture/` |
| Môi trường, CI/CD, deploy | Có | GitHub Actions + wrangler, preview theo PR, prod từ `main` | `docs/ops/` |
| Giám sát, log, cảnh báo, sao lưu | Có | Uptime URL pháp lý + `app-ads.txt` hằng ngày 30 ngày đầu; rollback `wrangler rollback`; repo là bản sao lưu | `docs/ops/` |
| Phát hành app lên store | Không | Người dùng tự sửa store listing (cutover) | `docs/ops/` (runbook) |

**Hệ thống dùng chung (làm trước):** layout + i18n (`i18n/{en,vi}.json`), `games.json` + schema, design tokens, script build — mọi F-xx phụ thuộc.

### Stack & hosting
| Phần | Lựa chọn | Lý do | Chi phí / tháng |
|---|---|---|---|
| Frontend | HTML/CSS/JS + script build Node (template + JSON → thư mục build); Nunito self-host | Đơn giản, kịp 1 tuần; 4 điều kiện của Tech; ADR: chuyển Astro khi có blog / > 30 trang | $0 |
| Backend / API | Không | Site tĩnh | $0 |
| Database | Không | `games.json` trong repo | $0 |
| Hosting / CDN | Cloudflare Workers static assets + DNS + SSL | Free tier đủ cho site tĩnh (*giả định*, kiểm giới hạn ở ADR) | $0 |
| Dịch vụ ngoài | Cloudflare Web Analytics; domain `.online` | | $0 + domain ~1–5$ năm đầu, gia hạn cao hơn (*giả định*, kiểm giá) |

### Ngoài phạm vi
- Trang tuyển dụng (Careers) · blog / tin tức (phase sau) · form liên hệ qua Worker (phase sau) · case study khách outsourcing · dark mode · dịch chính sách sang VI · React / framework JS · email theo domain.

## 4. Lịch & mốc
| Mốc | Ngày | Điều kiện đạt |
|---|---|---|
| N1 — hạ tầng | 2026-12-11 | Người dùng mua `mochigames.online`, tài khoản Cloudflare + API token; spec duyệt; `site/` + CI preview chạy; chính sách cũ + `app-ads.txt` trả 200 trên preview |
| N2 — tài sản | 2026-12-12 | Logo SVG, thông tin studio, screenshot (nếu có); danh sách game agent tra → người dùng duyệt |
| N3 — duyệt thiết kế + EN | 2026-12-13 | Mockup Home + Services, design system, nội dung EN duyệt (G3) |
| N6 — nghiệm thu | 2026-12-16 | QA trên preview: Lighthouse ≥ 90, axe, link checker, smoke 200 |
| **M3 — site live (EN)** | **2026-12-17** | Production `mochigames.online`; Pages vẫn chạy |
| VI live | ≤ 2026-12-20 | `/vi/` + hreflang |
| M4 — cutover xong | ≥ 2027-01-16 (sau 30 ngày song song) | Sửa store listing + `OWNERDOMAIN`; ad network xác minh; rồi tắt Pages — ngoài hạn 1 tuần |

## 5. Ước lượng thô
_Giả định, từ debate; không đặt trần token (người dùng chọn); chưa có `budget.md` nên $ để trống. Lập lại ở `/define-estimate`._

| Phần việc | Claude (k token) | Codex (k token) | MCP | Thời gian agent | Giờ người | $ |
|---|---|---|---|---|---|---|
| BA spec F-01…F-09 | 150 | — | — | 40 phút | 1 | |
| Designer (design system + 6 template, mockup 2) | 220 | — | — | 1–1.5 giờ | 2 | |
| Tech ADR + review code | 300 | — | — | 1 giờ | — | |
| FE build + trang | 300 | 1 100 | Playwright | 3 giờ | 1 | |
| DevOps CI, Cloudflare, runbook | 200 | — | Cloudflare | 1 giờ | 3–4 | |
| Content EN → VI | 300 | — | — | 2 giờ | 3 | |
| QA | 150 | — | Playwright | 45 phút | 1 | |
| **Tổng** | **~1 600** | **~1 100** | | **~4–5 giờ** | **~11–13** | |

## 6. Kết quả thảo luận (debate)
> `/define-debate 2` — 2026-12-10, 2 vòng. Vai trò: PO, BA, Designer, Tech Expert, Developer (FE), DevOps, Content + Expert (gộp góc PO/BA/Designer/Tech/DevOps). Bỏ Backend (site tĩnh, không API), Mobile (không có app). Chưa chốt — chờ người dùng chọn.

### Đồng thuận
- Chỉ deploy thư mục build (`dist/`); gỡ workflow Pages `path: '.'` trong PR đầu → không lộ `docs/`, `.agents/`, `.codex/`.
- Cloudflare Workers static assets, $0/tháng; CI GitHub Actions + wrangler, preview theo PR, production từ `main`; `_headers` bảo mật, SSL Full(strict).
- URL chính sách cũ + `app-ads.txt` giữ nguyên path, trả **200 (không 3xx)** trên cả 2 domain; smoke test curl chặn deploy; kiểm `html_handling` của Workers.
- Chạy song song GitHub Pages + `.online`; tắt Pages ≥ 30 ngày sau khi ad network xác minh; không đổi `OWNERDOMAIN` ở lần deploy đầu.
- Tách 2 mốc: **site live ~2026-12-17** · **cutover xong** (store + ad network — ngoài kiểm soát agent, không tính vào hạn 1 tuần).
- EN ở gốc (`/`), VI ở `/vi/`; hreflang + canonical + sitemap sinh tự động; chính sách **chỉ EN** (bản ràng buộc), Legal hub VI link sang có nhãn "(English)".
- Pháp nhân ghi **theo từng game**, đúng nội dung file policy.
- Services: 11 stage gom **4 nhóm**, tên công khai "studio process from idea to Live Ops" — **không nêu "KCGames AIDD" / công cụ AI** trên site.
- Không bịa số liệu; case study dùng sự thật (thể loại, nền tảng, vai trò studio).
- Design hướng A: giữ Nunito + cam/vàng, cam nút đậm hơn đạt ≥ 4.5:1; bỏ dark mode; mockup chỉ Home + Services; P0 = 6 template (Home, About, Games, Services, Legal hub, 404).
- Chất lượng: Lighthouse mobile ≥ 90, LCP < 2.5s, CLS < 0.1, WCAG 2.2 AA; link checker + axe + Lighthouse CI fail pipeline khi dưới ngưỡng.
- Content: EN trước → duyệt → VI chuyển ngữ; style guide + glossary; ~2.5–3k từ EN.
- Tài sản người dùng cấp **trước N2 (~2026-12-12)**: logo SVG, screenshot/banner game, thông tin studio (năm thành lập, quy mô, vai trò từng game), tài khoản Cloudflare + domain.

### Bất đồng & quyết định
| Vấn đề | Quan điểm (vai trò) | Phương án | Người dùng chọn |
|---|---|---|---|
| Stack | V1: Tech, Expert → Astro; FE → HTML + script Node. V2 **đổi chéo**: Tech + Expert nhận script Node (4 điều kiện: chỉ ghi `dist/`, tự sinh sitemap/hreflang, schema JSON fail build, ADR nâng cấp Astro khi có blog / > 30 trang); FE nhận Astro (tối giản, chốt ngày 1). DevOps, Designer, Content: trung lập | A: HTML + script Node · B: Astro SSG | **A** — HTML + script Node (4 điều kiện của Tech); chuyển Astro khi có blog / > 30 trang (2026-12-10) |
| Thời điểm VI | PO (V2), FE: cùng N7 nếu Content kịp · BA, Tech, Designer, Expert, Content: VI trễ ≤ 3 ngày (EN duyệt trước N5) | A: cùng ngày · B: VI trễ ≤ 3 ngày | **B** — VI trễ ≤ 3 ngày (2026-12-10) |
| Trang riêng từng game | BA (V2): P0 dạng template từ `games.json`, case study P1 · PO, Designer, Content, Tech, Expert: P1 (thiếu screenshot) | A: P0 template · B: P1 | **B** — P1 (2026-12-10) |
| Khi nào sửa store listing | Expert-DevOps: ngay khi `.online` trả 200 + `.online` là domain chính thức · Tech: sau ≥ 30 ngày song song · BA: khi 200 + AdMob xác minh + domain chính thức | A: ngay khi đủ điều kiện · B: sau 30 ngày | **B** — sau ≥ 30 ngày song song (2026-12-10) |

## 7. Rủi ro
| Rủi ro | Vai trò nêu | Ảnh hưởng | Cách giảm |
|---|---|---|---|
| Đổi domain làm `app-ads.txt` mất xác minh | Tech, DevOps, Expert | Mất doanh thu ads | File ở cả 2 domain giống từng byte; đổi `OWNERDOMAIN` chỉ ở cutover; tắt Pages khi đã xác minh |
| URL chính sách 404 / 3xx | BA, Tech, Expert | Store gỡ / từ chối app | Giữ path; kiểm `html_handling`; smoke curl 200 chặn deploy |
| `docs/` lộ công khai qua Pages | Tech, DevOps | Lộ tài liệu nội bộ | PR đầu (F-06) gỡ `path: '.'` trước khi merge `docs/` vào `main` |
| Tài sản / duyệt đến muộn | PO, Content, Designer | Trễ 17/12 | Hạn N2; F-08 cắt đầu tiên; VI được trễ ≤ 3 ngày |
| Dữ liệu game sai / thiếu khi agent tự tra | BA | Hiển thị sai | Người dùng duyệt `games.json`; ghi ngày lấy dữ liệu |
| Tương phản nút cam < 4.5:1 | Designer | Không đạt WCAG | Đổi tông cam đậm hơn trong design system |
| Bản VI chất lượng kém do gấp | Content, PO | Uy tín | EN duyệt trước N5; expert review VI |
| `.online` bị đánh giá kém uy tín | Tech | SEO / tin cậy B2B | Chấp nhận (domain chính thức đã chốt); theo dõi |

## 8. Câu hỏi mở
_Đã chốt hết (2026-12-10):_
1. ~~Domain chính thức?~~ → `mochigames.online` là chính thức.
2. ~~Ngưỡng KPI?~~ → đề xuất BA (mục 3).
3. ~~Trần token?~~ → không đặt trần.
4. ~~Burning Fire?~~ → còn trên store; đưa vào Games; link "Privacy" chung → chính sách công ty mới.
5. ~~Email theo domain?~~ → giữ gmail hiện tại.
6. ~~Lịch duyệt?~~ → người dùng có mặt N1, N3, N6.

## 9. Việc tiếp theo
- `/define-debate` — PO, BA, Designer, Tech Expert, FE, DevOps, Content + expert.
- Sau đó `/define-scope` → `/define-team` → `/define-estimate` → `/define-gate`.

## 10. Lịch sử thay đổi
| Phiên bản | Ngày | Thay đổi | Người duyệt |
|---|---|---|---|
| v0 | 2026-12-10 | Nháp từ `/define-brief` (gồm change-website-v2) | — |
| v1 | 2026-12-10 | `/define-debate 2` + `/define-scope`: F-01…F-09, hệ thống, stack, mốc, hết câu hỏi mở | Kiên, 2026-12-10 |
