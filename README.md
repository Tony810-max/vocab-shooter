# 🎯 Vocab Shooter — Xạ thủ bắn từ vựng

Game luyện từ vựng tiếng Anh qua gõ phím, lấy cảm hứng từ video **Bvocab** trên TikTok:
cá bơi qua màn hình mang theo từ tiếng Anh, bạn gõ đúng từ để "bắn" hạ con cá.
Vòng lặp đơn giản mà gây nghiện: **nhìn từ → gõ → bắn cá → nhớ từ**.

> A typing shooter vocabulary game inspired by the Bvocab TikTok video: fish swim across an
> underwater scene carrying English words — type the word to shoot the fish. Simple, addictive loop:
> see the word, type it, shoot the fish.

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
   **danh sách từ bị thoát** để ôn lại.

**Phím tắt:** `Esc` / `P` tạm dừng • `M` bật/tắt tiếng • `Enter` bắt đầu/chơi lại.
**Trên điện thoại:** chạm vào game để mở bàn phím ảo; từ đang nhắm hiển thị to ở phía dưới.

## Chạy local / Run locally

Không cần build, không cần npm. Chỉ cần một static server (mở file trực tiếp bằng `file://`
cũng chạy được, nhưng dùng server sẽ chuẩn hơn):

```bash
cd vocab-shooter
python3 -m http.server 8000
# Mở http://localhost:8000
```

## Deploy lên GitHub Pages

1. Tạo repo mới trên GitHub (ví dụ `vocab-shooter`).
2. Push toàn bộ thư mục này lên repo:
   ```bash
   git init
   git add .
   git commit -m "Vocab Shooter — game luyện từ vựng qua gõ phím"
   git branch -M main
   git remote add origin https://github.com/<tên-tài-khoản>/vocab-shooter.git
   git push -u origin main
   ```
3. Vào repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, thư mục `/ (root)` → Save.
4. Game sẽ chạy tại `https://<tên-tài-khoản>.github.io/vocab-shooter/`.

## Bật quảng cáo Google AdSense / Enable Google AdSense

> ⚠️ AdSense **không hiển thị quảng cáo trên localhost** và **không hiển thị trước khi được Google duyệt**.
> Khi chưa cấu hình, game hiển thị khung quảng cáo mẫu để bố cục không bị vỡ.

1. **Tạo tài khoản AdSense** tại https://adsense.google.com và lấy **Publisher ID**
   (dạng `ca-pub-1234567890123456`).
2. **Dán Publisher ID** vào `js/config.js` (thay `ca-pub-XXXXXXXXXXXXXXXX`), và thay
   `pub-XXXXXXXXXXXXXXXX` trong `ads.txt` bằng `pub-<số ID của bạn>`.
3. **Tạo ad unit** trong AdSense (Display ads) cho 3 vị trí, copy mã slot (chỉ gồm chữ số) và
   dán vào `AD_SLOTS` trong `js/config.js`:
   - `topBanner` — banner trên game
   - `bottomBanner` — banner dưới game
   - `gameOverRectangle` — hình chữ nhật trên màn hình Game Over
4. **Deploy lên domain thật** (ví dụ GitHub Pages ở trên), rồi vào AdSense → **Sites → Add site**,
   thêm domain và chờ Google duyệt (thường vài ngày). Nhớ upload `ads.txt` cùng với site
   (file đã có sẵn ở thư mục gốc).
5. Sau khi được duyệt, quảng cáo sẽ tự hiển thị — không cần sửa thêm code.

## Cấu trúc project / Project structure

```
vocab-shooter/
├── index.html        # Trang chính: HUD, canvas, màn hình start/pause/game over, vị trí quảng cáo
├── privacy.html      # Chính sách bảo mật (VI + EN), nhắc tới AdSense/cookie
├── ads.txt           # Khai báo seller AdSense (thay pub-... bằng ID thật)
├── css/style.css     # Toàn bộ giao diện
├── js/
│   ├── config.js     # Cấu hình: AdSense Publisher ID, slot ID, bật/tắt ads, thông số game
│   ├── data.js       # 120 từ vựng A1–B2 (từ, nghĩa TV, ví dụ, level, topic)
│   ├── game.js       # Logic game (canvas, cá, gõ phím, combo, level, âm thanh WebAudio)
│   └── ads.js        # Chỉ tải script AdSense khi có ID thật, nếu không hiện placeholder
├── README.md
└── .gitignore
```

## Thêm từ mới / Add words

Mở `js/data.js`, thêm một dòng vào mảng `VOCAB`:

```js
{ word: "example", meaning: "ví dụ", example: "This is an example.", level: "B1", topic: "daily" },
```

- `level`: `"A1" | "A2" | "B1" | "B2"` — trình độ xuất hiện của từ.
- `topic`: `"daily" | "work" | "travel"` — chủ đề (chọn "Tất cả" sẽ dùng mọi chủ đề).
- Từ có thể chứa khoảng trắng (cụm từ), ví dụ `"red herring"` — người chơi gõ cả dấu cách.
- Không thêm trùng từ đã có. Sau khi sửa, chỉ cần refresh trang (không cần build).

## Ghi chú

- Game vẽ hoàn toàn bằng Canvas + WebAudio, không dùng ảnh/âm thanh ngoài, không cần build.
- Đây là game **tương tự về ý tưởng** với video Bvocab, không sao chép asset hay thương hiệu Bvocab.
