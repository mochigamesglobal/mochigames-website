# Hướng dẫn Kiên tự làm trên dashboard — Cloudflare + GitHub + UptimeRobot

| Mục | Nội dung |
|---|---|
| Dành cho | Kiên (người không chuyên) — làm theo thứ tự, mỗi bước có "Kiểm xong chưa" |
| Nguồn | [tech-stack §2–§3](../architecture/tech-stack.md) · tài liệu Cloudflare (developers.cloudflare.com, đối chiếu 2026-12-10) |
| Quy tắc vàng | **Không dán token / mật khẩu vào chat, vào file, vào commit.** Chỉ nhập trong ô secret của trình duyệt. Nhắn lại cho AI chỉ cần: "xong bước N" |
| Tên nút / menu | Giao diện Cloudflare đổi thường xuyên. Chỗ nào ghi *(kiểm lại trên dashboard)* là tên có thể lệch — làm theo ý, đừng bí khi tên khác một chút |

Thứ tự: 1 → 2 → 3 → 4 → 5 → 6. Bước 2 (domain) có thể mất tới 24 giờ chờ DNS nên làm sớm.

---

## Bước 1. Tài khoản Cloudflare (gói Free)

1. Mở https://dash.cloudflare.com/sign-up, đăng ký bằng email công ty (Gmail đang dùng).
2. Bấm link xác minh trong email. (Cloudflare yêu cầu email đã xác minh mới mua / chuyển domain được.)
3. Bật xác thực 2 bước (2FA): avatar góc phải trên → **My Profile** → **Authentication** → bật Two-Factor *(kiểm lại trên dashboard)*. Lưu mã khôi phục ở nơi an toàn.

**Kiểm xong chưa:** vào https://dash.cloudflare.com thấy trang Home của tài khoản, không còn banner "verify your email".

---

## Bước 2. Đưa domain `mochigames.online` vào Cloudflare

Chọn **một** trong hai đường.

### Đường A — Chưa mua domain: mua ngay tại Cloudflare Registrar (đơn giản nhất)

1. Dashboard → **Domains** → **Register domains** *(kiểm lại trên dashboard)* → tìm `mochigames.online`.
2. Cloudflare Registrar không hỗ trợ mọi đuôi. **Nếu không thấy `.online`** → dùng Đường B.
3. Cần thêm phương thức thanh toán và thông tin chủ sở hữu (registrant). Dùng thông tin công ty thật. Giá ~1–5 $ năm đầu, gia hạn cao hơn (*giả định*, xem giá trên màn hình mua).
4. Domain mua tại Cloudflare tự dùng nameserver Cloudflare, bỏ qua bước nameserver bên dưới.
5. Xác minh email chủ sở hữu domain (ICANN yêu cầu; không xác minh domain bị khoá).

### Đường B — Domain mua ở nhà đăng ký khác (hoặc `.online` không mua được ở Cloudflare)

1. Mua `mochigames.online` ở nơi bạn chọn (ghi lại đăng nhập ở nơi an toàn).
2. Cloudflare dashboard → **Domains** → **Onboard a domain** → nhập `mochigames.online` → **Continue** → chọn gói **Free** *(kiểm lại trên dashboard)*.
3. Cloudflare quét bản ghi DNS có sẵn; domain mới thì có thể trống, không sao. **Không** tạo bản ghi `mochigames.online` kiểu A/CNAME tay — `wrangler deploy` sẽ tự tạo khi deploy lần đầu.
4. Cloudflare hiện **2 nameserver** (dạng `xxx.ns.cloudflare.com`). Chép lại.
5. Vào trang quản lý ở nhà đăng ký → mục **Nameservers** → đổi sang "Custom" → dán 2 nameserver trên → Save. Nếu nhà đăng ký có **DNSSEC** đang bật → tắt trước, nếu không DNS sẽ lỗi.
6. Quay lại Cloudflare → chọn domain → **Overview** → **Re-check now**. Trạng thái đổi từ **Pending** sang **Active** (thường vài phút, tối đa 24 giờ).

**Kiểm xong chưa:** trong Cloudflare, domain `mochigames.online` hiện trạng thái **Active** (chấm xanh). Hoặc chạy trong Terminal: `dig NS mochigames.online +short` ra 2 dòng `*.ns.cloudflare.com`.

> Chưa xong bước này vẫn làm được bước 3–5; chỉ riêng deploy production lên `mochigames.online` cần domain Active.

---

## Bước 3. Lấy Account ID và tạo API token

### 3a. Account ID

1. Dashboard → bấm vào tên tài khoản (hoặc **Workers & Pages**) → ID nằm ở thanh bên phải hoặc trong URL `dash.cloudflare.com/<ACCOUNT_ID>/...` *(kiểm lại trên dashboard)*. Tài liệu: "Find account and zone IDs".
2. Chép ID (32 ký tự chữ-số). Đây là thông tin định danh, không phải mật khẩu nhưng vẫn **chỉ nhập vào GitHub Secrets**.

### 3b. Token production (quyền tối thiểu — tech-stack §3)

1. Dashboard → avatar → **My Profile** → **API Tokens** → **Create Token** *(hoặc Manage Account → Account API tokens; kiểm lại trên dashboard)*.
2. Chọn **Create Custom Token** → **Get started**.
3. Tên token: `github-actions-mochigames-production`.
4. **Permissions** (thêm 4 dòng; tên có thể hiển thị hơi khác nhau, ý như sau):
   | Loại | Mục | Quyền |
   |---|---|---|
   | Account | Workers Scripts | Edit |
   | Zone | Workers Routes | Edit |
   | Zone | DNS | Edit |
   | Zone | Zone | Read |
5. **Account Resources**: Include → **chỉ tài khoản của bạn**.
6. **Zone Resources**: Include → **Specific zone** → `mochigames.online` (không chọn All zones). *Nếu domain chưa Active, token này chưa tạo được — quay lại bước 2.*
7. (Khuyên) **TTL** (hết hạn): đặt 1 năm và ghi nhắc đổi token vào lịch.
8. **Continue to summary** → kiểm lại đúng 4 quyền + đúng 1 account + 1 zone → **Create Token**.
9. Cloudflare hiện token **một lần duy nhất**. Giữ trang mở, đi sang bước 4 và dán thẳng vào GitHub. Đừng chụp màn hình, đừng gửi vào chat.

**Kiểm xong chưa:** màn "token summary" liệt kê đúng 4 quyền trên và đúng 1 zone. (Token chạy thật được kiểm ở `/setup-verify`; nếu `wrangler deploy` báo thiếu quyền, bổ sung quyền theo lỗi — tech-stack §3 ghi "cần kiểm".)

### 3c. Token preview (tuỳ chọn nhưng nên làm — quyền nhỏ hơn)

Lặp lại 3b nhưng tên `github-actions-mochigames-preview`, **chỉ 1 quyền**: Account → Workers Scripts → Edit; không cần Zone. Nếu sau này job preview báo thiếu quyền, dùng lại token production cho preview (tech-stack cho phép).

---

## Bước 4. GitHub: Environment `production` và secret

Repo: `https://github.com/mochigamesglobal/mochigames-website` (private). Cần quyền admin repo.

### 4a. Tạo Environment `production` chỉ cho branch `main`

1. Repo → **Settings** → **Environments** → **New environment** → tên đúng: `production` → **Configure environment**.
2. **Deployment branches and tags** → chọn **Selected branches and tags** → **Add deployment branch or tag rule** → nhập `main` → Add.
3. (Khuyên) bật **Required reviewers** và chọn Kiên nếu muốn bấm duyệt tay mỗi lần deploy — *tuỳ chọn*; bật thì mỗi lần merge vào `main` phải bấm Approve mới deploy.

**Kiểm xong chưa:** trang Environment `production` hiện "Deployment branches: main".

### 4b. Secret của Environment `production` (token production)

1. Trong Environment `production` → **Environment secrets** → **Add environment secret**.
2. Name: `CLOUDFLARE_API_TOKEN` → Value: dán token **production** (bước 3b) → Add secret.
3. Name: `CLOUDFLARE_ACCOUNT_ID` → Value: Account ID (bước 3a) → Add secret.

### 4c. Secret cấp repo (cho job preview)

1. Repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
2. `CLOUDFLARE_API_TOKEN` = token preview (bước 3c) — hoặc token production nếu bỏ qua 3c.
3. `CLOUDFLARE_ACCOUNT_ID` = Account ID.

Giải thích: job deploy có `environment: production` nên dùng secret của Environment (ghi đè secret cùng tên cấp repo); job preview dùng secret cấp repo.

**Kiểm xong chưa:** Settings → Secrets and variables → Actions liệt kê 2 tên ở "Repository secrets" và 2 tên ở "Environment secrets (production)". Giá trị không xem lại được — đúng như thiết kế.

### 4d. Hạn mức Actions (repo private)

Repo → Settings (hoặc tài khoản) → **Billing** → **Actions** → xem số phút miễn phí còn lại. Ghi lại con số cho DevOps (tech-stack giả định 2 000 phút/tháng, chưa kiểm).

### 4e. Việc nhỏ khác đã chốt trước đó

- Xoá các branch `release/website-v2`, `docs/scope-website-v2` trên **repo public** `mochigamescoltd-arch/mochigamescoltd-arch.github.io` (trong `docs/` có budget, team, scope đang đọc được). Agent không được xoá branch.
- (Khuyên) bật Branch protection `main` trên repo public để đóng băng.

---

## Bước 5. Chạy thử pipeline

Sau khi Codex đã dựng `site/` và PR chứa `.github/workflows/` + `site/` được merge:

1. Mở PR thử → tab **Checks** thấy `Build + test` xanh, `Preview (PR)` xanh; trong PR có comment `Preview: https://pr-<số>-mochigames-site...workers.dev`. Mở URL → thấy site.
2. Workflow smoke hằng ngày chỉ chạy khi file đã nằm trên `main`: sau khi merge, vào **Actions** → **Legal smoke daily** → **Run workflow**. Domain `mochigames.online` chưa có thì job báo **warning** (vàng) và bỏ qua — bình thường.
3. Lần merge đầu vào `main`: job **Deploy production** tạo Worker `mochigames-site` và gắn `mochigames.online`.

**Kiểm xong chưa:** mở `https://mochigames.online/` thấy site; `https://mochigames.online/app-ads.txt` trả nội dung văn bản (không chuyển hướng).

---

## Bước 6. UptimeRobot (giám sát)

1. Đăng ký https://uptimerobot.com (gói Free), xác minh email.
2. **Add New Monitor** → loại **HTTP(s)** (hoặc Keyword nếu muốn kiểm nội dung).
3. Tạo 2 monitor (thêm 2 cái tương ứng cho `https://mochigames.online/...` sau khi live):
   | Tên | URL |
   |---|---|
   | pages-burning-fire-privacy | `https://mochigamescoltd-arch.github.io/privacy-policy.html` |
   | pages-app-ads | `https://mochigamescoltd-arch.github.io/app-ads.txt` |
4. **Monitoring interval:** 5 phút. **Alert contacts:** email Kiên.
5. Trong phần nâng cao/Advanced của monitor: **tắt "Follow redirects"** nếu có. Gói free có thể không có tuỳ chọn này *(kiểm lại trên dashboard)* — khi đó smoke hằng ngày (GitHub Actions) sẽ bắt 3xx / đổi nội dung.

**Kiểm xong chưa:** cả hai monitor hiện **Up** (xanh). Thử tạm đổi URL sai 1 ký tự để thấy **Down** + nhận email, rồi sửa lại (tuỳ chọn).

---

## Tóm tắt việc cần làm tay

| # | Việc | Nơi làm | Xong khi |
|---|---|---|---|
| 1 | Tạo tài khoản Cloudflare Free + 2FA | dash.cloudflare.com | Thấy dashboard |
| 2 | Mua / chuyển `mochigames.online` vào Cloudflare | Cloudflare + nhà đăng ký | Trạng thái Active |
| 3 | Lấy Account ID, tạo token production (+ preview) | Cloudflare | Token summary đúng quyền |
| 4 | Tạo Environment `production` (chỉ `main`), nhập 2 secret + 2 secret cấp repo | GitHub repo private | Danh sách secret đủ tên |
| 5 | Xoá branch phase/scope trên repo public, (tuỳ chọn) bảo vệ `main` | GitHub repo public | Branch biến mất |
| 6 | Tạo monitor UptimeRobot | uptimerobot.com | Monitor Up |
| 7 | Báo AI "xong bước N" (không gửi token) | Chat | — |
