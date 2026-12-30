import { pageMetadata } from "@/lib/pageMetadata";
import { WorkPageView } from "@/components/pages/WorkPageView";

export default function WorkPage() {
  return <WorkPageView locale="en" />;
}

export const metadata = pageMetadata("/work");
