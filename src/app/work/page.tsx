import { PageSchema } from "@/lib/PageSchema";
import { pageMetadata } from "@/lib/pageMetadata";
import { WorkPageView } from "@/components/pages/WorkPageView";

export default function WorkPage() {
  return (
    <>
      <PageSchema path="/work" />
      <WorkPageView locale="en" />
    </>
  );
}

export const metadata = pageMetadata("/work");
