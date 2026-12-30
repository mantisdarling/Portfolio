import { profileText } from "@/lib/publicProfile";

export const dynamic = "force-static";

export function GET() {
  return profileText(false);
}
