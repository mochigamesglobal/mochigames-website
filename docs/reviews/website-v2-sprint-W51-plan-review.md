# Product Owner Review: Sprint S2026-W51 (website-v2) — 2026-12-10
**Kết luận:** APPROVE WITH COMMENTS (không Blocker/Critical; có 3 Major cần sửa hoặc chấp nhận trước khi sprint bắt đầu 14/12 — theo thang KCGAMES, Major = REQUEST CHANGES; xem "Ghi chú kết luận")
**Output được review:** `docs/plan/sprints/S2026-W51.md` · **Đầu vào đối chiếu:** `scope-website-v2.md` (§4), `team.md`, `budget.md`, `backlog.md`

> Ghi chú kết luận: theo `expert-review` bước 5, có Major → `REQUEST CHANGES`. Kết luận chính thức: **REQUEST CHANGES (nhẹ)** — cả 3 Major sửa bằng chỉnh số / thêm một dòng quyết định, không cần lập lại sprint.

## Tóm tắt
Sprint bám đúng scope: mốc N6 16/12, M3 17/12, VI ≤ 20/12, tổng token / phút cộng đúng (820 / 870 / 165), đường găng và chỗ agent chờ người được nêu rõ, có đề xuất cắt C1–C4 và để Kiên chọn. Điểm yếu: tải Kiên và tải Codex bị tính **chỉ phần W51**, trong khi W50 (11–13/12) cùng đè lên một đường găng; và chiến lược branch / release cho VI chưa khớp quy trình phase.

## Giả định
Chưa có spec (`docs/spec/` chưa tồn tại) và chưa có task `T-xxx` → mọi số ở mức epic; review không kiểm được phủ AC.

## Findings

### [Major] Giờ Kiên tới M3 vượt ngưỡng 85% khi cộng W50 — S2026-W51.md#0, #1
- Vấn đề: bảng năng lực chỉ tính T2–T6 (5.5h / 8h = 69%). Nhưng đường găng tới M3 17/12 gồm N1 ~3h (11/12) + N2 ~1–1.5h + N3 ~1.5h + T2–T5 ~3h ≈ **8.75–9h**. `budget.md` §6 đã tính "~7–8h sau cắt, ≤ 8h thực". Con số 69% không phản ánh việc cùng một người gánh cả N1–N6.
- Tác động: buffer thực ≈ 0 (đúng như budget nói) nhưng sprint trình như "vừa"; một lần duyệt trễ → M3 trễ.
- Đề xuất: thêm dòng "Kiên 11–17/12 (gồm W50)" ≈ 9h / 10h danh nghĩa (90%); chốt trước hạn N1 xem áp dụng C2 / C3 ngay từ đầu hay không. Sửa luôn mâu thuẫn nhỏ: 5.5h đã gồm 1h dự phòng (mục 3) nhưng hàng "dự phòng ≤ 1.5h → 88%" cộng thêm lần nữa.

### [Major] Tải Codex "~80%" dựa trên mẫu số không phải hạn mức — S2026-W51.md#1 (Agent), budget.md#1
- Vấn đề: sprint ghi "Plus ~1 300/tuần (budget §1)", nhưng `budget.md` §1 ghi giới hạn Codex Plus là **"chưa rõ"**; ~1.3M là *nhu cầu* toàn dự án (1 100 + 20%). 80% = 1 040 / 1 300 là tự tham chiếu. Thêm nữa chỉ tính W51: Codex W50 (hoàn thiện hệ thống dùng chung ~230k) cùng cửa sổ quota → 11–20/12 ≈ 1 270–1 320k ≈ 100% của "giả định". E-08 stretch cộng thêm 100k. Codex dồn ~650k vào T2–T3 (cửa sổ 5h).
- Tác động: Codex là nhà làm toàn bộ FE; chạm trần giữa T2–T3 → trang dời → N6 / M3 trễ (buffer 0). Fallback Claude subagent làm Claude tăng ~1.1M (budget §1) — sprint chưa tính.
- Đề xuất: ghi "hạn mức Codex chưa đo"; đo mức dùng thực T2 sáng (`kcgames task usage`) và đặt ngưỡng chuyển fallback (vd. > 50% giả định sau T2). Nêu tải Claude khi fallback. Xếp E-01 / E-03 / E-05 (nhiều lưu lượng nhất) trước, chia nhỏ rải T2–T4.

### [Major] VI và quy trình phase / release chưa khớp — S2026-W51.md#3 (T4–T6), scope §3 F-07/F-09
- Vấn đề: T4 dựng `/vi/` (E-07) trên cùng `release/website-v2`, T5 `kcgames phase release` PR cả branch → `main`, T6 mới có "PR VI" sau M1. Chưa nói: (a) `/vi/` chưa duyệt có vào bản release EN 17/12 không; (b) hreflang / sitemap / Legal hub (E-09, E-05) trỏ `/vi/` — bản EN live mà VI chưa live → hreflang 404 hoặc trang VI bản nháp public; (c) sau khi `phase release` (tag + `phase close`), PR VI 18/12 vào đâu.
- Tác động: Lighthouse / link checker N6 pass nhưng production có link chết hoặc VI chưa duyệt lộ ra; hoặc phase bị đóng trước khi VI xong.
- Đề xuất: chốt một phương án ghi vào sprint: VI nằm sau cờ build (hreflang + sitemap `/vi/` chỉ bật khi VI merge) và `/vi/` loại khỏi artifact 17/12; VI merge bằng release thứ hai (không `phase close` ở T5, hoặc `phase release` 2 lần). Báo Tech Expert / DevOps xác nhận.

### [Minor] Cổng duyệt preview T2–T3 chưa là cổng có tên — #3
- Vấn đề: "xem preview" 0.5–0.75h tối T2/T3 không có kết luận Approve / sửa; G5 là review code, không phải duyệt của Kiên.
- Đề xuất: gom thành G3b "duyệt giao diện" với danh sách góp ý một lần/ngày; ghi `Trình duyệt` / `Duyệt` vào backlog để đo chờ người. Ghi ai duyệt lại bản sửa bug N6 trước deploy T5 (hiện chỉ có "QA xác nhận").

### [Minor] Cửa sổ VI sát và Q1 chưa chốt — #3 T6, #6
- Vấn đề: T6 18/12 Kiên đọc toàn bộ VI (~2.5–3k từ) ≤ 1h rồi sửa, merge cùng ngày; dự phòng T7–CN chưa xác nhận (Q1).
- Đề xuất: hỏi Kiên Q1 ngay trong lúc duyệt sprint (không để tới 18/12); nếu không có, ghi rõ VI có thể trễ 21/12 và cần Kiên đổi scope (C4) thay vì để trượt âm thầm.

### [Minor] Phút agent / "1 phiên" — #1, #3
- Vấn đề: `budget.md` giả định 1 phiên tại một thời điểm, nhưng lịch T2 / T4 có Codex + Content + QA + DevOps chạy cùng buổi sáng. Tổng 165 phút vẫn nhỏ nên chủ yếu là rõ ràng.
- Đề xuất: ghi ai điều phối song song (Claude chỉ huy; Codex tiến trình riêng) hoặc xếp tuần tự trong ngày.

### [Minor] QA sớm chưa vào lịch — #6 vs #3
- Rủi ro #6 nói QA chạy Lighthouse từ T3 nhưng bảng ngày không có. Bật chặn Lighthouse CI vào đúng sáng N6 dễ chặn PR sửa bug. Đề xuất: bật chế độ cảnh báo T3, chặn từ T4 sau lần đầu xanh.

### [Nit]
- Review cuối sprint 18/12 trước khi theo dõi 72h (đến 20/12) và VI live kết thúc; gộp báo cáo cuối vào 20/12 hoặc ghi "kết quả VI bổ sung".
- Quy tắc "VI trễ ≤ 3 ngày" nên ghi là mốc tuyệt đối 20/12 (scope §4) kể cả khi M3 trượt, để khỏi hiểu nhầm.

## Checklist
| Ý | Đạt | Ghi chú |
|---|---|---|
| Phủ scope: F-01…F-09 → epic E-01…E-09 | Đạt | F-08 là stretch đúng P1 |
| Task / AC | Chưa áp dụng | Chưa có spec / `T-xxx`; mục 4 có kế hoạch ánh xạ |
| Task ≤ 600k token / 60 phút | Đạt (mức epic) | Epic lớn nhất 250k Codex |
| Phụ thuộc, đường găng 11–20/12 | Đạt có điều kiện | Rõ N1→N3→N6→M3; buffer ≈ 0 đã nêu |
| Token / giờ vs gói | Chưa đạt | 2 Major đầu |
| Người ≤ 85% | Chưa đạt (khi gộp W50) | Major 1 |
| Agent chờ người xếp sớm | Đạt | T4 chiều N6, T6 M1 nêu rõ |
| Khớp scope VI ≤ 3 ngày | Đạt | C4 gắn cờ lệch scope, không tự cắt |
| Cổng duyệt | Một phần | Minor |
| Số liệu cộng đúng | Đạt | 820 / 870 / 165 khớp bảng |

## Câu hỏi cho người dùng / vai trò khác
- Q1 (19–20/12 làm được không)? Kiên trả lời trước 14/12.
- Chiến lược VI vs `phase release` (Major 3): Tech Expert + DevOps xác nhận.
- Hạn mức tuần thực của Codex Plus?

## Bàn giao (handoff)
- Vai trò tiếp theo: Product Owner (sửa 3 Major rồi review lại cùng file, mục "Vòng 2").
- Rủi ro còn mở: buffer ≈ 0; hạn mức Codex chưa đo; Q1 chưa chốt; chưa có spec / task.
- Backlog: không đề xuất đổi trạng thái.
- File đã tạo: `docs/reviews/website-v2-sprint-W51-plan-review.md`

## Vòng 2 — 2026-12-10
**Kết luận:** APPROVE WITH COMMENTS
**Đối chiếu:** `docs/plan/sprints/S2026-W51.md` (bản sửa vòng 1) · quyết định Kiên Q1–Q3 (không mở lại).

### Finding vòng 1 — đã xử lý chưa
| Finding | Kết quả | Ghi chú |
|---|---|---|
| [Major] Giờ Kiên chỉ tính W51 | Đã sửa | Mục 1 tính cả W50: tới M3 8.5–9h / 14h danh nghĩa (76–80% thực ×0.8; 90% theo 2h/ngày), W50 115–125% có cảnh báo. Số cộng đúng. Dự phòng không cộng trùng (là cột Buffer). C3 là cắt duy nhất, khớp Q3 |
| [Major] Codex tải % không có mẫu số | Đã sửa | Bỏ %, ghi "hạn mức chưa rõ". Nhu cầu theo ngày cộng đúng (230+480+440+120 = 1 270k; W51 870 → 1 040k). Có điểm đo T2 trưa, ngưỡng fallback (E-01 > 1.5× ước), tải Claude khi fallback (~1 540k) |
| [Major] VI vs phase / release | Đã sửa ở mức sprint | Mục 3a: cờ `VI_ENABLED`, N6 kiểm artifact cờ tắt, release 2 lần, `phase close` sau lần 2, hreflang / sitemap `/vi/` chỉ bật cùng VI. Ghi rõ "đề xuất — cần Tech / DevOps xác nhận" nên chấp nhận |
| [Minor] G3b có tên, Kiên duyệt lại bản sửa N6 | Đã sửa | Mục 3 |
| [Minor] Q1 chưa chốt | Đã sửa | Chốt 19–20/12 |
| [Minor] "1 phiên" / song song | Đã sửa | Đầu file: Claude chính điều phối, Codex + 1 subagent |
| [Minor] QA sớm, Lighthouse CI | Đã sửa | QA T3; CI cảnh báo T3 → chặn T4 |
| [Nit] Hạn VI tuyệt đối, review cuối sprint | Đã sửa | Mục tiêu sprint + mục 9 |

### Finding mới
- **[Minor] Xác nhận cờ VI trễ hơn lúc Codex dựng cờ** — mục 3a / mục 6: Codex làm `VI_ENABLED` ở N2 (12–13/12), nhưng 3a ghi xác nhận "trước 14/12" và rủi ro ghi "hỏi sau khi duyệt sprint". Nên chốt Tech / DevOps **trước 12/12** (kể cả cách `kcgames phase release` hai lần trên cùng `release/website-v2` có chạy được không), tránh Codex dựng sai rồi sửa.
- **[Minor] N6 không phủ build VI** — N6 chỉ chạy artifact cờ tắt; Lighthouse / axe / hash cho `/vi/` chỉ có "QA VI" ở E-07. Ghi rõ QA chạy lại Lighthouse + axe + link trên preview cờ bật (T6) trước release lần 2.

### Câu hỏi còn mở
- Tech Expert + DevOps xác nhận phương án cờ VI + release 2 lần (hạn đề nghị: trước 12/12).
- Hạn mức Codex Plus thực: đo T2 trưa.

### Bàn giao (handoff)
- Vai trò tiếp theo: Product Owner (xử lý 2 Minor khi tiện) → Kiên duyệt sprint.
- Rủi ro còn mở: buffer W50 âm trên đường găng (đã chấp nhận, cắt C3); hạn mức Codex chưa đo; phương án cờ VI chờ xác nhận; chưa có spec / `T-xxx`.
- Backlog: không đề xuất đổi trạng thái.
- File đã sửa: `docs/reviews/website-v2-sprint-W51-plan-review.md`
