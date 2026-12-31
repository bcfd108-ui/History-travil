import { renderIcon } from "@/lib/iconArt";

export const runtime = "edge";

export function GET() {
  return renderIcon(512, true);
}
