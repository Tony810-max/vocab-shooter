# 🎯 Vocab Shooter — Xạ thủ bắn từ vựng

Game luyện từ vựng tiếng Anh qua gõ phím, lấy cảm hứng từ video **Bvocab** trên TikTok:
cá bơi qua màn hình mang theo từ tiếng Anh, bạn gõ đúng từ để "bắn" hạ con cá.
Vòng lặp đơn giản mà gây nghiện: **nhìn từ → gõ → bắn cá → nhớ từ**.

> A typing shooter vocabulary game inspired by the Bvocab TikTok video: fish swim across an
> underwater scene carrying English words — type the word to shoot the fish. Simple, addictive loop:
> see the word, type it, shoot the fish.

## Có gì mới ở bản Next.js (v2.0)

Bản này migrate từ site tĩnh (HTML/CSS/JS thuần) sang **Next.js 15 + App Router + TypeScript**,
giữ nguyên 100% luật chơi và 120 từ vựng, nhưng thêm:

- **SEO thật:** trang chủ + trang từ vựng (120 trang từ, 4 trang level) + trang cách chơi
  và chính sách bảo mật đều được **pre-render thành HTML tĩnh** — Google đọc được từ, nghĩa,
  ví dụ mà không cần chạy JavaScript.
- **Trang riêng cho mỗi từ:** ví dụ `/tu-vung/b1/register` — có nghĩa, ví dụ, từ liên quan và
  nút "Chơi từ này trong game" (mở game với đúng từ đó là con cá đầu tiên).
- **Quảng cáo quanh game, không trong game:** 5 vị trí (banner trên/dưới, rail trái/phải,
  banner ngay dưới popup kết thúc game).
  Toàn màn hình hoặc Phóng to sẽ ẩn toàn bộ quảng cáo.
- **Nhanh hơn:** game tải lười (không chặn first paint), quảng cáo chỉ tải khi cuộn tới gần,
  font tiếng Việt tự host (Be Vietnam Pro, `display: swap`).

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
npm run build   # build + static export ra thư mục out/
```

Kiểm tra chất lượng (đều phải pass trước khi deploy):

```bash
npx tsc --noEmit        # TypeScript strict
npm run lint            # ESLint (next/core-web-vitals + next/typescript)
npx prettier --check .  # Prettier
```

Xem trước bản production đã build: `npx serve out` (hoặc bất kỳ static server nào),
rồi mở `http://localhost:3000`.

## Deploy

Site là **static export** (`output: 'export'` trong `next.config.mjs`) — thư mục `out/`
chạy được ở mọi static host.

### Vercel (khuyên dùng)

1. Import repo lên [Vercel](https://vercel.com/new), framework preset **Next.js**.
2. Build command mặc định (`npm run build`), output directory mặc định.
3. Thêm biến môi trường (xem mục AdSense bên dưới) nếu cần, rồi deploy.

### GitHub Pages

```bash
GITHUB_PAGES=true npm run build   # thêm basePath '/vocab-shooter'
```

Sau đó deploy thư mục `out/` lên Pages (ví dụ bằng GitHub Actions `upload-pages-artifact` +
`deploy-pages`, hoặc push `out/` lên branch `gh-pages`). Vào repo → **Settings → Pages** →
Source: **GitHub Actions** (hoặc branch `gh-pages`).
Game sẽ chạy tại `https://<tên-tài-khoản>.github.io/vocab-shooter/`.

> `NEXT_PUBLIC_SITE_URL` (xem `.env.example`) nên trỏ đúng domain deploy để canonical,
> sitemap và Open Graph chính xác. Mặc định:
> `https://tony810-max.github.io/vocab-shooter`.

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
│   │   ├── page.tsx          # Index 120 từ theo level
│   │   ├── [level]/page.tsx  # /tu-vung/a1..b2: bảng 30 từ + ItemList JSON-LD
│   │   └── [level]/[word]/page.tsx  # /tu-vung/b1/register: WordCard + DefinedTerm JSON-LD
│   ├── cach-choi/page.tsx    # Hướng dẫn chơi VI+EN
│   ├── privacy/page.tsx      # Chính sách bảo mật VI+EN (AdSense/cookie)
│   ├── sitemap.ts            # Sitemap: trang chính + 4 level + 120 từ
│   └── robots.ts             # Robots: allow all + trỏ sitemap
├── components/
│   ├── VocabGame.tsx         # Game canvas (client, tải lười ssr:false)
│   ├── GameShell.tsx         # Khung game + 5 vị trí quảng cáo + fullscreen/phóng to
│   ├── AdSlot.tsx            # Một vị trí quảng cáo AdSense (lazy theo viewport)
│   ├── WordCard.tsx          # Thẻ chi tiết một từ vựng
│   ├── Breadcrumbs.tsx       # Breadcrumb nav (semantic)
│   ├── Faq.tsx               # FAQ + JSON-LD FAQPage
│   ├── JsonLd.tsx            # Render <script type="application/ld+json">
│   └── SiteHeader.tsx        # Header: h1 ở trang chủ, p ở trang khác (1 h1/trang)
├── lib/
│   ├── vocab.ts              # 120 từ vựng A1–B2 (type + helpers, nguồn duy nhất)
│   ├── seo.ts                # Helper metadata + JSON-LD (schema-dts, dùng chung mọi trang)
│   ├── site.ts               # SITE_URL (từ NEXT_PUBLIC_SITE_URL)
│   └── ads-config.ts         # Cấu hình AdSense từ biến môi trường
├── scripts/
│   └── generate-og-image.mjs # Tạo public/og-image.png từ og-image.svg (sharp)
├── public/
│   ├── ads.txt               # Khai báo seller AdSense (thay pub-... bằng ID thật)
│   ├── favicon.svg           # Favicon hình bia ngắm (tự vẽ)
│   ├── og-image.svg/.png     # Ảnh Open Graph 1200x630
├── next.config.mjs           # output: export + basePath khi GITHUB_PAGES=true + bundle analyzer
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

| Thư viện                                                 | Vì sao có                                                                                                |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `next`, `react`, `react-dom`                             | Core: App Router, SSG/static export, Metadata API                                                        |
| `clsx`                                                   | Ghép class name có điều kiện cho gọn (AdSlot, GameShell, Breadcrumbs, WordCard)                          |
| `schema-dts`                                             | Type-safe JSON-LD (WebApplication, FAQPage, BreadcrumbList, ItemList, DefinedTerm)                       |
| `sharp`                                                  | Tạo `public/og-image.png` từ SVG (`npm run og-image`); sẵn cho `next/image` nếu sau này bỏ static export |
| `typescript`, `@types/*` (dev)                           | Type-check strict                                                                                        |
| `eslint`, `eslint-config-next`, `@eslint/eslintrc` (dev) | Lint (Next 15 dùng FlatCompat vì eslint-config-next@15 chỉ có config legacy)                             |
| `prettier` (dev)                                         | Format code thống nhất (`npm run format`, `npx prettier --check .`)                                      |
| `@next/bundle-analyzer` (dev)                            | Phân tích bundle: `ANALYZE=1 npm run build` → báo cáo HTML ở `.next/analyze/`                            |

Không dùng: `next-seo` (deprecated cho App Router — dùng Metadata API có sẵn), Tailwind/UI
framework, thư viện state, thư viện analytics (không gắn analytics mặc định; nếu cần thì thêm
sau với cờ env tắt mặc định).

## SEO — đã làm gì và kiểm tra thế nào

Đã làm:

- **Pre-render tĩnh toàn bộ:** 133 trang HTML (`/`, `/tu-vung`, 4 trang level, 120 trang từ,
  `/cach-choi`, `/privacy`) + `sitemap.xml` (128 URL) + `robots.txt`. Google đọc được nội dung
  mà không cần JavaScript.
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
npm run build            # phải liệt kê 120 trang từ + 4 trang level (133 trang)
npx serve out            # rồi curl:
curl -s http://localhost:3000/ | grep -o "FAQPage"                       # JSON-LD trang chủ
curl -s http://localhost:3000/tu-vung/b1/register | grep -o "đăng ký"    # nội dung pre-render
curl -s http://localhost:3000/tu-vung/b1/register | grep -o "DefinedTerm" # JSON-LD trang từ
curl -s http://localhost:3000/sitemap.xml | grep -c "<loc>"              # 128 URL
```

Sau khi deploy, kiểm tra thêm bằng
[Google Rich Results Test](https://search.google.com/test/rich-results) (dán URL trang từ để
xem Breadcrumb + DefinedTerm) và Google Search Console (sitemap, coverage).

## Ghi chú

- Game vẽ hoàn toàn bằng Canvas + WebAudio, không dùng ảnh/âm thanh ngoài.
- Đây là game **tương tự về ý tưởng** với video Bvocab, không sao chép asset hay thương hiệu Bvocab.
- Không gắn analytics mặc định.
