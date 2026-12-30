import { PageSchema } from "@/lib/PageSchema";
import { pageMetadata } from "@/lib/pageMetadata";
import { CvPageView } from "@/components/pages/CvPageView";

export default function CvPage() {
  return (
    <>
      <PageSchema path="/cv" />
      <CvPageView locale="en" />
    </>
  );
}

export const metadata = pageMetadata("/cv");
