import { PageSchema } from "@/lib/PageSchema";
import { pageMetadata } from "@/lib/pageMetadata";
import { ResearchPageView } from "@/components/pages/ResearchPageView";

export default function ResearchPage() {
  return (
    <>
      <PageSchema path="/research" />
      <ResearchPageView locale="en" />
    </>
  );
}

export const metadata = pageMetadata("/research");
