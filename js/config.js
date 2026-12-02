// ============================================================
// CẤU HÌNH GAME — Vocab Shooter
// Chỉ cần sửa file này để bật quảng cáo Google AdSense.
// ============================================================

const CONFIG = {
  // --- Google AdSense ---
  // Dán Publisher ID thật của bạn vào đây, ví dụ: "ca-pub-1234567890123456"
  // Để nguyên giá trị placeholder thì game vẫn chạy bình thường,
  // chỉ hiển thị khung quảng cáo mẫu (không gọi AdSense thật).
  ADSENSE_CLIENT_ID: "ca-pub-XXXXXXXXXXXXXXXX",

  // ID của các ad unit đã tạo trong tài khoản AdSense.
  // Dán mã số slot (chỉ gồm chữ số) của từng vị trí.
  AD_SLOTS: {
    topBanner: "0000000000",          // Banner ngang phía trên game
    bottomBanner: "0000000000",       // Banner ngang phía dưới game
    gameOverRectangle: "0000000000"   // Hình chữ nhật trên màn hình Game Over
  },

  // Bật/tắt toàn bộ quảng cáo (kể cả khung placeholder).
  ADS_ENABLED: true,

  // --- Game ---
  START_HEARTS: 5,        // Số tim ban đầu
  CATCHES_PER_LEVEL: 8,   // Số cá bắt được để lên 1 level
  BASE_SCORE: 10,         // Điểm cơ bản mỗi lần bắt cá (nhân với combo)
  CANVAS_WIDTH: 960,
  CANVAS_HEIGHT: 540
};
