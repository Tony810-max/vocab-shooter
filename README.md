# 🎯 Vocab Shooter — Xạ thủ bắn từ vựng

Game luyện từ vựng tiếng Anh qua gõ phím, lấy cảm hứng từ video **Bvocab** trên TikTok:
cá bơi qua màn hình mang theo từ tiếng Anh, bạn gõ đúng từ để "bắn" hạ con cá.
Vòng lặp đơn giản mà gây nghiện: **nhìn từ → gõ → bắn cá → nhớ từ**.

> A typing shooter vocabulary game inspired by the Bvocab TikTok video: fish swim across an
> underwater scene carrying English words — type the word to shoot the fish. Simple, addictive loop:
> see the word, type it, shoot the fish.

## Có gì mới ở bản Next.js (v2.0)

Bản này migrate từ site tĩnh (HTML/CSS/JS thuần) sang **Next.js 15 + App Router + TypeScript**,
giữ nguyên 100% luật chơi và 120 từ vựng gốc, nhưng thêm:

- **SEO thật:** trang từ vựng (1.414 trang từ, 4 trang level) + trang cách chơi
  và chính sách bảo mật đều được **pre-render thành HTML tĩnh** (từ bản v2.1, trang
  chủ và các trang index chuyển sang server-render theo yêu cầu vì header cần
  đọc session — Google vẫn đọc được nội dung đầy đủ, xem mục SEO bên dưới).
- **Trang riêng cho mỗi từ:** ví dụ `/tu-vung/b1/register` — có nghĩa, ví dụ, từ liên quan và
  nút "Chơi từ này trong game" (mở game với đúng từ đó là con cá đầu tiên).
- **Quảng cáo quanh game, không trong game:** 5 vị trí (banner trên/dưới, rail trái/phải,
  banner ngay dưới popup kết thúc game).
  Toàn màn hình hoặc Phóng to sẽ ẩn toàn bộ quảng cáo.
- **Nhanh hơn:** game tải lười (không chặn first paint), quảng cáo chỉ tải khi cuộn tới gần,
  font tiếng Việt tự host (Be Vietnam Pro, `display: swap`).

## Có gì mới ở bản v2.1 — Đăng nhập & lưu tiến trình (Supabase)

- **Đăng nhập / đăng ký** bằng email + mật khẩu (`/dang-nhap`, `/dang-ky`), Supabase Auth.
- **Lưu tiến trình:** kết quả mỗi ván (điểm, level, WPM, độ chính xác, từ đúng/sai kèm nghĩa)
  được lưu vào Postgres (bảng `game_sessions`, RLS chỉ cho xem hàng của mình) và xem lại
  ở trang **Hồ sơ** (`/ho-so`). Khách vẫn chơi bình thường, không bị ép đăng nhập.
- **Deploy đổi sang Vercel (server):** đã bỏ static export vì auth cần server — xem mục
  "Đăng nhập & lưu tiến trình (Supabase)" và "Deploy" bên dưới.

## Có gì mới ở bản v2.2 — TOEIC + đa ngôn ngữ + streak + fix đạn (2026-12-04)

- **Từ vựng TOEIC (1.312 từ):** trích từ file PDF "1500 từ vựng TOEIC thường gặp" bằng
  `scripts/parse-toeic.py` (dùng `pdftotext -raw`) → `scripts/gen-toeic-ts.py` → `lib/toeic.ts`.
  Parser tách phiên âm IPA, loại từ, nghĩa và ví dụ; độ khó xếp bằng heuristic (độ dài từ +
  số âm tiết + cụm từ): A2 86 / B1 513 / B2 713. 18 từ trùng với 120 từ gốc thì giữ bản gốc
  (chỉ bổ sung phiên âm). Tổng cộng **1.414 từ** → 1.414 trang từ tĩnh + sitemap 1.422 URL.
  Trang chi tiết từ luôn hiện **phiên âm** (khi có) + loại từ; bảng trang level có thêm cột
  phiên âm. Chạy lại 2 lệnh trong `scripts/` khi muốn cập nhật dữ liệu TOEIC (không sửa tay
  `lib/toeic.ts`).
- **Đa ngôn ngữ Anh–Việt:** nút **VI | EN** ở header đổi ngôn ngữ giao diện (header, game,
  form đăng nhập/đăng ký/đổi mật khẩu, hồ sơ, nhãn trang từ). Lựa chọn lưu vào cookie
  `locale` (Server Component đọc để dịch nhãn tĩnh) + localStorage. Từ điển ở `lib/i18n.ts`
  (thêm key phải thêm đủ 2 ngôn ngữ — TypeScript bắt lỗi nếu thiếu). Nội dung SEO (trang chủ,
  trang từ, FAQ) giữ tiếng Việt để Google index một bản duy nhất.
- **Chuỗi ngày chơi (streak, chỉ khi đăng nhập):** chơi xong 1 ván thì chuỗi cập nhật
  (`POST /api/progress` → bảng `user_streaks`, xem `lib/streak.ts` — "hôm nay" tính theo giờ
  Việt Nam). Hiện ở header (🔥 N, bấm vào xem hồ sơ), trang Hồ sơ (chuỗi hiện tại / dài nhất)
  và popup kết thúc game. Cần chạy migration `supabase/migrations/002_streaks.sql` trong
  Supabase SQL Editor (sau 001); chưa chạy thì streak chỉ không hiện, không lỗi.
- **Fix đạn bắn cá:** trước đây gõ xong chữ cuối thì cá biến mất ngay, đạn đang bay dở mất
  mục tiêu và vỡ thành bong bóng. Giờ cá được gõ xong sẽ bơi chậm lại, đạn homing vẫn bám theo,
  và cá chỉ nổ khi viên đạn bay tới chạm vào (tối đa ~1,3s) — điểm + combo tính lúc đạn chạm
  cá, không tính lúc gõ. Đạn cũng bay nhanh hơn (950 → 1.250 px/s).

## Cách chơi / How to play

1. Chọn **trình độ** (A1 / A2 / B1 / B2) và **chủ đề** (Đời sống / Công việc & Học tập / Du lịch), bấm **Bắt đầu chơi**.
2. Cá bơi từ phải sang trái, mỗi con mang một từ tiếng Anh. Nghĩa tiếng Việt hiện phía trên con cá đang nhắm.
3. Gõ chữ cái đầu tiên của một từ để nhắm bắn con cá đó (con gần mép trái nhất được ưu tiên).
   Gõ tiếp các chữ còn lại — chữ đúng chuyển màu xanh lá, đạn bong bóng bay ra từ bạch tuộc.
4. Gõ xong cả từ: cá bị bắt, **+10 điểm × combo** (combo tối đa x5).
5. Gõ sai không mất tim, chỉ rung cá và tính vào độ chính xác. Cá thoát khỏi màn hình: **mất 1 ❤️**
   (bắt đầu với 5 tim), combo reset. Hết tim là hết game.
6. Bắt đủ **8 cá** lên 1 level: cá bơi nhanh hơn, từ dài hơn.
7. Màn hình kết thúc hiển thị điểm, WPM, độ chính xác, kỷ lục (lưu trên trình duyệt) và
   hai danh sách **từ đã bắt đúng** và **từ bị thoát** — mỗi từ kèm nghĩa tiếng Việt.

**Phím tắt:** `Esc` tạm dừng / chơi tiếp • `Enter` bắt đầu/chơi lại. Chữ `P` và `M` trong từ vẫn gõ bình thường (không còn pause/mute oan khi gõ từ có P/M như apple, moon).
**Trên điện thoại:** chạm vào game để mở bàn phím ảo; từ đang nhắm hiển thị to ở phía dưới.
**Toàn màn hình / Phóng to:** nút `⛶ Toàn màn hình` (Fullscreen API) và `🔍 Phóng to` trên game —
khi bật, toàn bộ quảng cáo xung quanh sẽ ẩn để chỉ còn game; thoát ra thì quảng cáo hiện lại.

## Chạy local / Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # build production (server mode, không còn static export)
```

Kiểm tra chất lượng (đều phải pass trước khi deploy):

```bash
npx tsc --noEmit        # TypeScript strict
npm run lint            # ESLint (next/core-web-vitals + next/typescript)
npx prettier --check .  # Prettier
```

Xem trước bản production đã build: `npm run start`, rồi mở `http://localhost:3000`.

## Đăng nhập & lưu tiến trình (Supabase)

Game có **đăng nhập / đăng ký bằng email + mật khẩu** (Supabase Auth, Postgres).
Khách vẫn chơi bình thường; chỉ khi đã đăng nhập thì kết quả mỗi ván mới được
lưu vào tài khoản (bảng `game_sessions`) và xem lại ở trang **Hồ sơ** (`/ho-so`):
điểm cao nhất, số ván, tổng từ bắt đúng, WPM cao nhất và 20 ván gần nhất.
Popup kết thúc game sẽ báo "✅ Đã lưu tiến trình vào tài khoản của bạn" (hoặc
nhắc đăng nhập nếu đang chơi với tư cách khách).

### Cài đặt (làm 1 lần)

1. **Chạy migration SQL:** mở Supabase Dashboard → **SQL Editor**, dán toàn bộ
   nội dung file `supabase/migrations/001_auth_progress.sql` rồi bấm Run.
   File này tạo 2 bảng (`profiles`, `game_sessions`), bật RLS (mỗi user chỉ
   thấy/sửa hàng của chính mình) và trigger tự tạo profile khi có user đăng ký.
   Sau đó chạy tiếp `supabase/migrations/002_streaks.sql` (bảng `user_streaks`
   cho tính năng chuỗi ngày chơi — chưa chạy thì streak chỉ không hiện, game
   và tiến trình vẫn lưu bình thường).
2. **Đặt biến môi trường** (local: tạo file `.env.local` từ `.env.example`;
   Vercel: Settings → Environment Variables):
   - `NEXT_PUBLIC_SUPABASE_URL` — Project URL (Dashboard → Project Settings → API)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — anon public key (cùng chỗ trên)
   - Chỉ dùng **anon key**, KHÔNG bao giờ dùng service_role key trong app.
   - Để placeholder thì game vẫn chơi được, chỉ không đăng nhập được.
3. **Xác nhận email (tùy chọn):** mặc định Supabase yêu cầu bấm link xác nhận
   trong email sau khi đăng ký. Muốn đăng ký xong đăng nhập luôn thì tắt ở
   Supabase Dashboard → **Authentication → Providers → Email → Confirm email**.

### Quên / đổi mật khẩu

- Form đăng nhập có link **Quên mật khẩu?**: nhập email để nhận link đặt lại,
  bấm link trong email sẽ đăng nhập rồi về trang Hồ sơ để đặt mật khẩu mới.
- Trang **Hồ sơ** (`/ho-so`) có form **Đổi mật khẩu** (mật khẩu mới + nhập lại,
  có nút hiện/ẩn mật khẩu).

### Lưu ý vận hành

- Supabase gói **Free ($0)**: Postgres chạy liên tục, không có cold start như
  Neon (đăng nhập là chạy ngay). Chỉ có 1 lưu ý: project Free không có ai dùng
  trong 7 ngày sẽ bị tạm dừng và cần bấm **Resume project** trong dashboard để
  chạy lại (dữ liệu còn nguyên). Tránh việc này bằng workflow keep-alive
  `.github/workflows/keep-alive.yml` (ping Supabase mỗi 6 giờ) hoặc lên Pro
  $25/tháng (không bao giờ bị tạm dừng).

## Deploy

Từ bản v2.1, app **cần server** (middleware làm mới session Supabase, API route
`/api/progress`, trang `/ho-so` động) nên **không còn static export** — đã bỏ
`output: 'export'` khỏi `next.config.mjs`. **Deploy trên Vercel, không còn deploy
tĩnh lên GitHub Pages.**

### Vercel (khuyên dùng)

1. Import repo lên [Vercel](https://vercel.com/new), framework preset **Next.js**.
2. Build command mặc định (`npm run build`), output directory mặc định.
3. Thêm biến môi trường: 2 biến Supabase (mục trên) + biến AdSense (mục dưới),
   rồi deploy.

> `NEXT_PUBLIC_SITE_URL` (xem `.env.example`) nên trỏ đúng domain deploy để canonical,
> sitemap và Open Graph chính xác. Mặc định:
> `https://www.vocab-shoot.io.vn` (domain chính thức từ 2026-12-04).

## Bật quảng cáo Google AdSense / Enable Google AdSense

> ⚠️ AdSense **không hiển thị quảng cáo trên localhost** và **không hiển thị trước khi được Google duyệt**.
> Khi chưa cấu hình, game hiển thị khung quảng cáo mẫu để bố cục không bị vỡ.

Quảng cáo chỉ hiển thị **xung quanh khu vực game, không có trong game**:

| Vị trí                     | Biến môi trường                        | Hiển thị                    |
| -------------------------- | -------------------------------------- | --------------------------- |
| Banner trên game           | `NEXT_PUBLIC_AD_SLOT_TOP_BANNER`       | Mọi màn hình                |
| Banner dưới game           | `NEXT_PUBLIC_AD_SLOT_BOTTOM_BANNER`    | Mọi màn hình                |
| Rail trái (dọc, cạnh game) | `NEXT_PUBLIC_AD_SLOT_LEFT_RAIL`        | Chỉ màn hình rộng (≥1280px) |
| Rail phải (dọc, cạnh game) | `NEXT_PUBLIC_AD_SLOT_RIGHT_RAIL`       | Chỉ màn hình rộng (≥1280px) |
| Banner dưới popup kết thúc | `NEXT_PUBLIC_AD_SLOT_GAME_OVER_BANNER` | Khi game kết thúc           |

1. **Tạo tài khoản AdSense** tại https://adsense.google.com và lấy **Publisher ID**
   (dạng `ca-pub-1234567890123456`).
2. Đặt biến môi trường (Vercel: Settings → Environment Variables; local: tạo file `.env.local`
   từ `.env.example`):
   - `NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-...`
   - 5 biến `NEXT_PUBLIC_AD_SLOT_*` ở bảng trên (mã slot chỉ gồm chữ số).
   - Thay `pub-XXXXXXXXXXXXXXXX` trong `public/ads.txt` bằng `pub-<số ID của bạn>`.
3. **Tạo 5 ad unit** trong AdSense (Display ads) cho 5 vị trí trên, copy mã slot.
4. **Deploy lên domain thật**, rồi vào AdSense → **Sites → Add site**, thêm domain và chờ
   Google duyệt (thường vài ngày). Nhớ `ads.txt` đã nằm trong `public/` nên deploy cùng site.
5. Sau khi được duyệt, quảng cáo sẽ tự hiển thị — không cần sửa thêm code.

Cơ chế kỹ thuật: script AdSense chỉ được tải khi đã có Publisher ID thật **và** khi khung
quảng cáo cuộn tới gần viewport (IntersectionObserver, `components/AdSlot.tsx`), nên quảng
cáo không chặn LCP. Khi chưa có ID thật, chỉ hiện khung placeholder (không tải script, không
cookie quảng cáo). Toàn màn hình / Phóng to ẩn quảng cáo qua React state
(`components/GameShell.tsx` + listener `fullscreenchange`).

## Cấu trúc project / Project structure

```
vocab-shooter/
├── app/
│   ├── layout.tsx            # Metadata site, font Be Vietnam Pro, header/footer, JSON-LD WebApplication
│   ├── page.tsx              # Trang chủ: game + nội dung SEO + FAQ
│   ├── globals.css           # Toàn bộ giao diện (migrate từ css/style.css cũ)
│   ├── tu-vung/
│   │   ├── page.tsx          # Index toàn bộ từ theo level (số lượng động)
│   │   ├── [level]/page.tsx  # /tu-vung/a1..b2: bảng 30 từ + ItemList JSON-LD
│   │   └── [level]/[word]/page.tsx  # /tu-vung/b1/register: WordCard + DefinedTerm JSON-LD
│   ├── cach-choi/page.tsx    # Hướng dẫn chơi VI+EN
│   ├── privacy/page.tsx      # Chính sách bảo mật VI+EN (AdSense/cookie)
│   ├── dang-nhap/page.tsx    # Đăng nhập (AuthForm, mode login)
│   ├── dang-ky/page.tsx      # Đăng ký (AuthForm, mode register)
│   ├── ho-so/page.tsx        # Hồ sơ: tổng kết + lịch sử chơi (yêu cầu đăng nhập)
│   ├── auth/callback/route.ts # Đổi code xác nhận email lấy session
│   ├── api/progress/route.ts # POST lưu ván chơi / GET tổng kết (yêu cầu đăng nhập)
│   ├── sitemap.ts            # Sitemap: trang chính + 4 level + toàn bộ từ (không gồm trang auth)
│   └── robots.ts             # Robots: allow all + disallow /api/, /auth/, /ho-so + trỏ sitemap
├── components/
│   ├── VocabGame.tsx         # Game canvas (client, tải lười ssr:false)
│   ├── GameShell.tsx         # Khung game + 5 vị trí quảng cáo + fullscreen/phóng to
│   ├── AdSlot.tsx            # Một vị trí quảng cáo AdSense (lazy theo viewport)
│   ├── WordCard.tsx          # Thẻ chi tiết một từ vựng
│   ├── Breadcrumbs.tsx       # Breadcrumb nav (semantic)
│   ├── Faq.tsx               # FAQ + JSON-LD FAQPage
│   ├── GoogleAnalytics.tsx   # GA4: chỉ tải khi có NEXT_PUBLIC_GA_MEASUREMENT_ID (G-...)
│   ├── JsonLd.tsx            # Render <script type="application/ld+json">
│   ├── SiteHeader.tsx        # Header (server): tiêu đề + trạng thái đăng nhập
│   ├── SiteTitle.tsx         # Tiêu đề h1/p theo trang (client, dùng usePathname)
│   ├── SignOutButton.tsx     # Nút đăng xuất (client)
│   └── AuthForm.tsx          # Form đăng nhập / đăng ký (client)
├── lib/
│   ├── vocab.ts              # 120 từ gốc A1–B2 + gộp từ TOEIC (type + helpers, nguồn duy nhất)
│   ├── toeic.ts              # 1.312 từ TOEIC (tạo tự động từ PDF, xem scripts/parse-toeic.py)
│   ├── i18n.ts               # Từ điển Anh–Việt cho giao diện (VI | EN)
│   ├── i18n-server.ts        # Đọc cookie `locale` cho Server Component
│   ├── streak.ts             # Chuỗi ngày chơi: tính theo giờ VN (Asia/Bangkok)
│   ├── seo.ts                # Helper metadata + JSON-LD (schema-dts, dùng chung mọi trang)
│   ├── site.ts               # SITE_URL (từ NEXT_PUBLIC_SITE_URL)
│   ├── ads-config.ts         # Cấu hình AdSense từ biến môi trường
│   ├── progress.ts           # Tổng kết tiến trình từ game_sessions (dùng chung API + /ho-so)
│   └── supabase/
│       ├── client.ts         # Supabase client cho trình duyệt (@supabase/ssr)
│       └── server.ts         # Supabase client cho server (cookies) + getSessionUser()
├── middleware.ts             # Làm mới session Supabase + chặn /ho-so khi chưa đăng nhập
├── supabase/
│   └── migrations/
│       ├── 001_auth_progress.sql # Bảng profiles + game_sessions + RLS + trigger (chạy 1 lần)
│       └── 002_streaks.sql       # Bảng user_streaks cho chuỗi ngày chơi (chạy 1 lần, sau 001)
├── scripts/
│   ├── parse-toeic.py        # Parse PDF "1500 từ vựng TOEIC" thành JSON (phiên âm + level)
│   ├── gen-toeic-ts.py       # JSON → lib/toeic.ts (chạy prettier sau khi gen)
│   └── generate-og-image.mjs # Tạo public/og-image.png từ og-image.svg (sharp)
├── public/
│   ├── ads.txt               # Khai báo seller AdSense (thay pub-... bằng ID thật)
│   ├── favicon.svg           # Favicon hình bia ngắm (tự vẽ)
│   ├── og-image.svg/.png     # Ảnh Open Graph 1200x630
├── next.config.mjs           # Bundle analyzer (không còn static export — cần server cho auth)
├── eslint.config.mjs         # ESLint 9 flat config (next/core-web-vitals + next/typescript)
├── .prettierrc.json          # Prettier
├── .env.example              # Mẫu biến môi trường
└── README.md
```

Quy ước code: TypeScript strict, ESLint + Prettier, tiếng Anh cho code, tiếng Việt cho chuỗi
hiển thị. Dữ liệu từ vựng chỉ có một nguồn duy nhất (`lib/vocab.ts`); metadata/JSON-LD chỉ có
một helper duy nhất (`lib/seo.ts`).

## Thêm từ mới / Add words

Mở `lib/vocab.ts`, thêm một dòng vào mảng `VOCAB`:

```ts
{ word: "example", meaning: "ví dụ", example: "This is an example.", level: "B1", topic: "daily" },
```

- `level`: `"A1" | "A2" | "B1" | "B2"` — trình độ xuất hiện của từ.
- `topic`: `"daily" | "work" | "travel"` — chủ đề (chọn "Tất cả" sẽ dùng mọi chủ đề).
- Từ có thể chứa khoảng trắng (cụm từ), ví dụ `"red herring"` — người chơi gõ cả dấu cách
  (slug trang từ sẽ là `red-herring`).
- Không thêm trùng từ đã có. Sau khi sửa, chạy `npm run build` để sinh lại các trang từ.

## Thư viện / Dependencies

| Thư viện                                                 | Vì sao có                                                                          |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `next`, `react`, `react-dom`                             | Core: App Router, Metadata API, server + client components                         |
| `@supabase/supabase-js`, `@supabase/ssr`                 | Auth + Postgres qua Supabase: đăng nhập/đăng ký, session (cookies), RLS            |
| `clsx`                                                   | Ghép class name có điều kiện cho gọn (AdSlot, GameShell, Breadcrumbs, WordCard)    |
| `schema-dts`                                             | Type-safe JSON-LD (WebApplication, FAQPage, BreadcrumbList, ItemList, DefinedTerm) |
| `sharp`                                                  | Tạo `public/og-image.png` từ SVG (`npm run og-image`)                              |
| `typescript`, `@types/*` (dev)                           | Type-check strict                                                                  |
| `eslint`, `eslint-config-next`, `@eslint/eslintrc` (dev) | Lint (Next 15 dùng FlatCompat vì eslint-config-next@15 chỉ có config legacy)       |
| `prettier` (dev)                                         | Format code thống nhất (`npm run format`, `npx prettier --check .`)                |
| `@next/bundle-analyzer` (dev)                            | Phân tích bundle: `ANALYZE=1 npm run build` → báo cáo HTML ở `.next/analyze/`      |

Không dùng: `next-seo` (deprecated cho App Router — dùng Metadata API có sẵn), Tailwind/UI
framework, thư viện state. Analytics: GA4 qua `components/GoogleAnalytics.tsx`, chỉ tải khi
đã set `NEXT_PUBLIC_GA_MEASUREMENT_ID` — không gắn mặc định.

## SEO — đã làm gì và kiểm tra thế nào

Đã làm:

- **Pre-render tĩnh các trang từ:** 4 trang level + 1.414 trang từ (SSG) + `sitemap.xml`
  (1.422 URL: trang chính + 4 level + 1.414 từ + `/cach-choi` + `/privacy`) + `robots.txt`
  (chặn `/api/`, `/auth/`, `/ho-so`). Trang chủ, `/tu-vung`, `/cach-choi`, `/privacy` được
  server-render theo yêu cầu (vẫn là HTML đầy đủ cho Google đọc) vì header tài
  khoản cần đọc session ở server — phần header stream qua Suspense để không
  chặn nội dung trang.
- **Trang đăng nhập / đăng ký / hồ sơ không được index:** `/dang-nhap`, `/dang-ky`,
  `/ho-so` có `robots: noindex` và không có trong sitemap — Google chỉ index nội
  dung có giá trị tìm kiếm.
- **Canonical đúng domain deploy:** `SITE_URL` mặc định là `https://www.vocab-shoot.io.vn`
  (domain chính thức từ 2026-12-04, bản www — apex 308 về www). Domain Vercel cũ
  `vocab-shooter.vercel.app` được 301 về domain mới (`next.config.mjs` → `redirects()`)
  để giữ thứ hạng và tránh trùng nội dung. Khi đổi domain, set `NEXT_PUBLIC_SITE_URL`
  thành domain mới trong Vercel env (env thắng default này), nếu không toàn bộ
  canonical + sitemap + Open Graph sẽ trỏ sai domain.
- **Tối ưu ảnh:** đã bỏ `images.unoptimized` còn sót từ thời static export — deploy trên
  Vercel thì dùng tối ưu ảnh mặc định của Next.js.
- **Metadata mọi trang** qua một helper (`lib/seo.ts`): title template, description, keywords,
  canonical (từ `NEXT_PUBLIC_SITE_URL`), Open Graph + Twitter card với `og:image` tĩnh
  1200×630 (`public/og-image.png`, tạo bằng sharp từ `og-image.svg`).
- **JSON-LD type-safe (schema-dts):** WebApplication (layout), FAQPage (trang chủ),
  BreadcrumbList (mọi trang từ/level), ItemList (trang level + index từ vựng),
  DefinedTerm (mỗi trang từ).
- **Semantic HTML:** đúng một `<h1>` mỗi trang (header là `h1` ở trang chủ, `<p>` ở trang
  khác), heading đúng thứ bậc, `<nav>`/`<main>`/`<footer>`, breadcrumb `<nav>` + `<ol>`,
  link text mô tả rõ (tên từ, tên level).
- **Internal linking:** trang chủ → 4 trang level + ví dụ từ; trang level → 30 trang từ của nó;
  trang từ → trang level, 6 từ cùng level, nút "Chơi từ này trong game" (`/?word=<slug>#game`).
- **Hiệu năng (Core Web Vitals):** game tải lười bằng `next/dynamic` (`ssr: false`) nên không
  chặn first paint; AdSense chỉ tải khi slot gần viewport; font Be Vietnam Pro tự host với
  `display: swap`; khung game giữ tỉ lệ 16:9 và khung quảng cáo giữ `min-height` để tránh
  layout shift (CLS); trang từ là server component thuần — chỉ ~166 B JS riêng mỗi trang.

Kiểm tra:

```bash
npm run build            # phải liệt kê 1.414 trang từ + 4 trang level (SSG, ● trong bảng routes)
npm run start            # rồi curl:
curl -s http://localhost:3000/ | grep -o "FAQPage"                       # JSON-LD trang chủ
curl -s http://localhost:3000/tu-vung/b1/register | grep -o "đăng ký"    # nội dung pre-render
curl -s http://localhost:3000/tu-vung/b1/register | grep -o "DefinedTerm" # JSON-LD trang từ
curl -s http://localhost:3000/sitemap.xml | grep -c "<loc>"              # 1.422 URL
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/ho-so    # 307 -> /dang-nhap?next=/ho-so
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/progress # 401 khi chưa đăng nhập
curl -s http://localhost:3000/dang-nhap | grep -o "noindex"              # trang auth không index
```

Sau khi deploy, kiểm tra thêm bằng
[Google Rich Results Test](https://search.google.com/test/rich-results) (dán URL trang từ để
xem Breadcrumb + DefinedTerm) và Google Search Console (sitemap, coverage).

### Search Console + GA4 — làm gì sau khi deploy (1 lần)

SEO trên code chỉ là một nửa — Google chỉ biết tới site khi site đã live và đã
được khai báo. Làm theo thứ tự:

1. **Deploy lên Vercel** (xem mục Deploy) — domain chính thức là
   `https://www.vocab-shoot.io.vn` (đã thêm vào project Vercel 2026-12-04).
2. **Google Search Console** (https://search.google.com/search-console):
   thêm property = `https://www.vocab-shoot.io.vn` → xác minh quyền sở hữu
   (cách dễ nhất: DNS TXT record ở nhà cung cấp domain `.io.vn`; nếu cần xác
   minh bằng thẻ HTML thì lấy mã rồi báo lại, sẽ thêm vào site) → vào
   **Sitemaps** nộp `https://www.vocab-shoot.io.vn/sitemap.xml` → chờ Google
   crawl, xem mục **Pages** (trang nào đã index, trang nào lỗi) và
   **Performance** (từ khóa nào đang mang lượt click). Vì đây là đổi domain,
   vào thêm **Settings → Change of address** từ property cũ
   (`vocab-shooter.vercel.app`, nếu đã khai báo) sang property mới để Google
   chuyển thứ hạng sang domain mới nhanh hơn.
3. **Google Analytics 4** (https://analytics.google.com → Admin → Create Property →
   Data Streams → Web): lấy **Measurement ID** dạng `G-XXXXXXXXXX`, set vào Vercel
   env `NEXT_PUBLIC_GA_MEASUREMENT_ID` rồi redeploy. Code GA4 đã có sẵn trong
   `components/GoogleAnalytics.tsx` — chỉ tải khi có ID thật, chưa set thì không
   tải gì thêm. GA4 cho biết người dùng làm gì trên site (số người chơi, chơi bao
   lâu, từ trang nào vào); Search Console cho biết Google đưa người dùng tới bằng
   từ khóa nào — cần cả hai.
4. **Duy trì:** đăng thêm nội dung mới đều đặn (vd: thêm từ mới vào `lib/vocab.ts`
   — mỗi từ là một trang mới Google có thể index), chia sẻ link trang từ lên
   Facebook/TikTok để có backlink đầu tiên, và xem Search Console mỗi tuần để sửa
   trang lỗi index (nếu có).

## Ghi chú

- Game vẽ hoàn toàn bằng Canvas + WebAudio, không dùng ảnh/âm thanh ngoài.
- Đây là game **tương tự về ý tưởng** với video Bvocab, không sao chép asset hay thương hiệu Bvocab.
- Analytics: GA4 chỉ tải khi đã set `NEXT_PUBLIC_GA_MEASUREMENT_ID` (xem mục SEO).
