# Đội hình — Mochi Games website v2

> Nguồn: `/define-team website-v2` · Sửa giữa dự án: `/pm-team add|remove|update <người>` · Cập nhật: 2026-12-10
> Git user = `git config user.name` trên máy người đó — dùng cho `next`, `--me`, `/pm-status --lanes`.
> GitHub (tuỳ chọn) = tài khoản GitHub — `kcgames task sync --github` gán issue của task cho người này. Không dùng → để trống.

## Thành viên

| Người | Vai trò | Mảng | % thời gian | Git user | GitHub | Account AI | Ghi chú |
|---|---|---|---|---|---|---|---|
| Kiên | Product Owner (chủ dự án) + việc người | — | 25% (~2 giờ/ngày) | mochigamesglobal | mochigamesglobal | Claude Max · Codex | Mua domain, tài khoản Cloudflare + API token, cấp tài sản (N2), sửa store listing (cutover), duyệt mọi cổng; có mặt N1, N3, N6 |
| agent | Business Analyst | — | — | — | — | (account Kiên) | Người duyệt: Kiên |
| agent | Product Designer | — | — | — | — | (account Kiên) | Người duyệt: Kiên |
| agent | Tech Expert (kiến trúc + review code) | — | — | — | — | (account Kiên) | Người duyệt: Kiên |
| agent (Codex) | Developer | FE | — | — | — | Codex (account Kiên) | Claude điều phối; fallback Claude subagent khi hết quota |
| agent | DevOps Engineer | — | — | — | — | (account Kiên) | Secret / DNS / store do Kiên làm tay |
| agent | Content Writer | — | — | — | — | (account Kiên) | Người duyệt: Kiên |
| agent | QA / Tester | — | — | — | — | (account Kiên) | Người duyệt: Kiên |

Không cần: Backend (site tĩnh, không API), Mobile (không có app).

Mảng: Unity · FE · BE · Mobile (Developer) · 2D · 3D (Artist) · — (vai trò khác).

Account AI: một người chạy toàn bộ agent bằng account Claude Max + Codex của Kiên. Gói đề xuất do `/define-estimate` tính (ghi `budget.md`).

## Người duyệt theo cổng

| Cổng | Người duyệt |
|---|---|
| Definition (scope) | Kiên |
| Spec (`/feature-spec`) | Kiên |
| Màn hình (`/feature-ui`) | Kiên |
| Mốc Development (preview / nghiệm thu N6) | Kiên |
| Launch (site live, cutover) | Kiên |

## Năng lực mỗi tuần (tự tính)

| Vai trò · mảng | Số người | Người-ngày / tuần | WIP tối đa |
|---|---|---|---|
| Product Owner (người) | 1 | 1.25 (25% × 5 ngày; ~10 giờ) | — |
| Developer · FE (agent Codex) | 1 agent | theo quota account | 2 (= số Dev + 1) |

> Cảnh báo: việc người ước 11–13 giờ (scope §5) > năng lực ~10 giờ/tuần → tài sản phải gửi đúng hạn N2, hoặc cắt F-08 / dời VI trong ngưỡng ≤ 3 ngày.
