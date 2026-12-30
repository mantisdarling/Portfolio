import { headers } from "next/headers";
import type { Locale } from "@/data/locales";
import { pageGraph } from "./pageGraph";

export async function PageSchema({ path, locale = "en" }: { path: string; locale?: Locale }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const data = { "@context": "https://schema.org", "@graph": pageGraph(path, locale) };
  return (
    <script type="application/ld+json" nonce={nonce}>
      {JSON.stringify(data).replace(/</g, "\\u003c")}
    </script>
  );
}
