import { publicProfile } from "@/lib/publicProfile";

export const dynamic = "force-static";

export function GET() {
  return Response.json(publicProfile);
}
