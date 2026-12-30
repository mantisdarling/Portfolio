import { pageMetadata } from "@/lib/pageMetadata";
import { CvPageView } from "@/components/pages/CvPageView";

export default function CvPage() {
  return <CvPageView locale="en" />;
}

export const metadata = pageMetadata("/cv");
