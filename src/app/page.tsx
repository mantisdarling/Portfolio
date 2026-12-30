import { PageSchema } from "@/lib/PageSchema";
import { pageMetadata } from "@/lib/pageMetadata";
import { PortfolioHome } from "@/components/sections/PortfolioHome";

export default function HomePage() {
  return (
    <>
      <PageSchema path="/" />
      <PortfolioHome />
    </>
  );
}

export const metadata = pageMetadata("/");
