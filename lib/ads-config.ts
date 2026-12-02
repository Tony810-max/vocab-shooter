// Cấu hình Google AdSense qua biến môi trường.
// Chưa có ID thật -> chỉ hiển thị khung quảng cáo mẫu, không tải script AdSense.
export const ADSENSE_CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-XXXXXXXXXXXXXXXX";

export const AD_SLOTS = {
  topBanner: process.env.NEXT_PUBLIC_AD_SLOT_TOP_BANNER || "0000000000",
  bottomBanner: process.env.NEXT_PUBLIC_AD_SLOT_BOTTOM_BANNER || "0000000000",
  leftRail: process.env.NEXT_PUBLIC_AD_SLOT_LEFT_RAIL || "0000000000",
  rightRail: process.env.NEXT_PUBLIC_AD_SLOT_RIGHT_RAIL || "0000000000",
  // Banner ngay dưới popup kết thúc game (ngoài popup, không trong game).
  gameOverBanner: process.env.NEXT_PUBLIC_AD_SLOT_GAME_OVER_BANNER || "0000000000",
} as const;

export type AdSlotName = keyof typeof AD_SLOTS;

export function hasRealClientId(): boolean {
  const id = ADSENSE_CLIENT_ID.trim();
  return id.startsWith("ca-pub-") && !id.includes("X") && id.length > 10;
}

export function hasRealSlot(slot: string): boolean {
  return /^\d{10,}$/.test(slot.trim());
}
