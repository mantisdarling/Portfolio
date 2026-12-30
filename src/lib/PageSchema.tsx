import { headers } from "next/headers";
import type { Locale } from "@/data/locales";
import { pageGraph } from "./pageGraph";

export async function PageSchema({ path, locale = "en" }: { path: string; locale?: Locale }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const graph = pageGraph(path, locale);
  if (!graph.length) return null;
  const data = { "@context": "https://schema.org", "@graph": graph };
  return (
    <script type="application/ld+json" nonce={nonce}>
      {JSON.stringify(data).replace(/</g, "\\u003c")}
    </script>
  );
}
