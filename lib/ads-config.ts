// Cấu hình Google AdSense qua biến môi trường.
// Chưa có ID thật -> chỉ hiển thị khung quảng cáo mẫu, không tải script AdSense.
export const ADSENSE_CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-XXXXXXXXXXXXXXXX";

// Mã slot của 5 vị trí quảng cáo (tạo trong AdSense 2026-12-04).
// Slot ID KHÔNG phải bí mật — nó hiện công khai trong HTML của mọi trang
// (thẻ <ins data-ad-slot="...">) nên để trực tiếp ở đây làm mặc định;
// biến môi trường NEXT_PUBLIC_AD_SLOT_* (nếu có) sẽ thắng mặc định này.
export const AD_SLOTS = {
  topBanner: process.env.NEXT_PUBLIC_AD_SLOT_TOP_BANNER || "1189631920",
  bottomBanner: process.env.NEXT_PUBLIC_AD_SLOT_BOTTOM_BANNER || "6705235373",
  leftRail: process.env.NEXT_PUBLIC_AD_SLOT_LEFT_RAIL || "7691013981",
  rightRail: process.env.NEXT_PUBLIC_AD_SLOT_RIGHT_RAIL || "7571207440",
  // Banner ngay dưới popup kết thúc game (ngoài popup, không trong game).
  gameOverBanner: process.env.NEXT_PUBLIC_AD_SLOT_GAME_OVER_BANNER || "4081273161",
} as const;

export type AdSlotName = keyof typeof AD_SLOTS;

export function hasRealClientId(): boolean {
  const id = ADSENSE_CLIENT_ID.trim();
  return id.startsWith("ca-pub-") && !id.includes("X") && id.length > 10;
}

export function hasRealSlot(slot: string): boolean {
  return /^\d{10,}$/.test(slot.trim());
}
