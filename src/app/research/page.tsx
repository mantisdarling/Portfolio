import { pageMetadata } from "@/lib/pageMetadata";
import { ResearchPageView } from "@/components/pages/ResearchPageView";

export default function ResearchPage() {
  return <ResearchPageView locale="en" />;
}

export const metadata = pageMetadata("/research");
