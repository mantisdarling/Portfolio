import { pageMetadata } from "@/lib/pageMetadata";
import { PortfolioHome } from "@/components/sections/PortfolioHome";

export default function HomePage() {
  return <PortfolioHome />;
}

export const metadata = pageMetadata("/");
