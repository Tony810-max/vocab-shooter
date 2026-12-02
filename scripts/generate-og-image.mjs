// Tạo public/og-image.png (1200x630) từ public/og-image.svg bằng sharp.
// Chạy: npm run og-image — chạy lại mỗi khi đổi thiết kế og-image.svg.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "public", "og-image.svg");
const dest = join(root, "public", "og-image.png");

await sharp(src).resize(1200, 630).png().toFile(dest);
console.log(`og-image.png created: ${dest}`);
