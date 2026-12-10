# PROJECT CONTEXT — mochigamescoltd-arch.github.io

> File ngữ cảnh chung cho mọi agent. Cập nhật lần cuối: 2026-12-10 bởi `/pm-context --lifecycle`.
> Agent: đọc file này TRƯỚC, rồi mở file gốc theo đường dẫn khi cần chi tiết.

## 1. Sản phẩm tóm tắt
| Mục | Nội dung | Nguồn |
|---|---|---|
| Là gì | Website tĩnh của studio **Mochi Games**: landing giới thiệu công ty + danh sách game Google Play, các chính sách quyền riêng tư theo từng game, chính sách xoá dữ liệu, `app-ads.txt` cho mạng quảng cáo | `index.html`, thư mục gốc |
| Cho ai | Người chơi (đọc chính sách), Google Play / App Store (URL chính sách bắt buộc), mạng quảng cáo (crawl `app-ads.txt`) | suy ra từ nội dung |
| Nền tảng | Web tĩnh (HTML + CSS), không JS framework, không backend | code |
| Giai đoạn | **Đang chạy (live)** — deploy tự động mỗi lần push `main` | `.github/workflows/static.yml` |
| Mô hình doanh thu | Không trực tiếp; hỗ trợ doanh thu Ads (AdMob, Unity, ironSource, Pangle, Liftoff) của các game | `app-ads.txt` |

## 2. Tech stack (phát hiện từ code)
| Hạng mục | Giá trị | Nguồn |
|---|---|---|
| Frontend | HTML tĩnh + `assets/styles.css`, font Google Fonts (Nunito) | `index.html` |
| Backend / DB | Không có | — |
| Hosting / deploy | GitHub Pages qua GitHub Actions; upload **toàn bộ repo** (`path: '.'`) | `.github/workflows/static.yml` |
| Tên miền | `mochigamescoltd-arch.github.io` (không có file `CNAME`); `app-ads.txt` khai `OWNERDOMAIN=mochigames.store` | `app-ads.txt` |
| Test / lint / build | Không có | — |
| Liên hệ | email công ty trong footer `index.html` | `index.html` |

## 3. Bản đồ nội dung
| Đường dẫn | Nội dung | Ghi chú |
|---|---|---|
| `index.html` | Landing: About, Our games (Bigger Fire: Idle Miner, Spirits Idle Merge, Mermaid Escape), Contact | Link chính sách trỏ `privacy-policy.html` |
| `privacy-policy.html` | Chính sách — **Burning Fire** (hiệu lực 25/11/2026) | Là chính sách chung được link từ landing |
| `Burning_Fire_Privacy_Policy.txt` | Bản text cũ của chính sách Burning Fire | Có thể trùng `privacy-policy.html` |
| `goldrush/privacy-policy.html` | Gold Rush: Coin Drop — Android, publisher MOCHIGAMES (2/12/2026) | |
| `iosgoldrush/privacy-policy.html` | Gold Rush: Coin Drop — iOS, có nhắc KCGAMES (2/12/2026) | |
| `mowrush/privacy-policy.html` | Mow Rush — iOS, publisher KCGAMES, data controller MOCHIGAMES (30/11/2026) | |
| `USERDATADELETIONPOLICY.html` | Chính sách xoá dữ liệu người dùng | Ngày hiệu lực chưa đọc được bằng grep |
| `app-ads.txt` | 240 dòng: DIRECT (AdMob, Unity, ironSource, Pangle, Liftoff) + RESELLER | |
| `assets/games/*.webp` | Icon 3 game trên landing | |

## 4. Chỉ mục tài liệu
| Tài liệu | Loại | Còn đúng? |
|---|---|---|
| `docs/project/` | chỉ có README placeholder | — |
| `docs/{plan,design,qa,reviews,analytics}/` | README placeholder | — |
| `docs/{art,ui,monetization,recovery}/` | README placeholder — thư mục của **bộ game**, không dùng cho web | ⚠️ thừa |

Chưa có: scope, spec, team, tech-stack, ops, gates. Chưa đọc được: không có.

## 5. Thuật ngữ
| Thuật ngữ | Nghĩa |
|---|---|
| MOCHIGAMES / Mochi Games | Studio phát hành trên Google Play; data controller trong chính sách |
| KCGAMES | Publisher trên App Store (Mow Rush, Gold Rush iOS) |
| app-ads.txt | File IAB khai báo người bán quảng cáo hợp lệ cho app |

## 6. Mâu thuẫn & lỗi thời
> Thứ tự nguồn: code > tài liệu · Mốc code tham chiếu: không có.

| # | Mô tả | Chặn việc? | Ghi chú |
|---|---|---|---|
| 1 | Landing link "Privacy Policy" chung tới `privacy-policy.html` nhưng file này là chính sách riêng **Burning Fire**; Burning Fire không có trong danh sách game | Không (nhưng nên rà — pháp lý) | đề xuất `/pm-change` |
| 2 | Gold Rush, Mow Rush có chính sách nhưng không có trên landing | Không | |
| 3 | `OWNERDOMAIN=mochigames.store` khác tên miền đang host (`*.github.io`, không CNAME) | Có thể ảnh hưởng xác minh app-ads | cần xác nhận domain nào khai trong store listing |
| 4 | Workflow Pages upload toàn bộ repo → `docs/`, `.agents/`, `.codex/` nếu commit sẽ **công khai trên web** | Có (lộ tài liệu nội bộ) | xem Câu hỏi mở 1 |
| 5 | `.kcgames/project.md` còn mục Unity / "Tên game" / "Mobile casual F2P" — không khớp dự án web tĩnh | Không | đề xuất sửa |
| 6 | Hai commit trùng tiêu đề "add Gold Rush: Coin Drop iOS privacy policy" (65306ea, 7ddeba7) | Không | lịch sử, không cần sửa |

## 7. Quyết định đã chốt (người dùng ghi tay — agent không xoá)
-

## 8. Câu hỏi mở
1. `docs/` (tài liệu AIDD) có commit vào repo không? Nếu có → cần loại khỏi artifact Pages (đổi `path` workflow sang thư mục `site/` hoặc thêm bước lọc), nếu không → thêm `docs/` vào `.gitignore`.
2. Tên miền chuẩn: `mochigames.store` có trỏ về site này không?
3. Landing có cần chính sách chung cho công ty + danh sách đủ game (gồm Burning Fire, Gold Rush, Mow Rush)?
