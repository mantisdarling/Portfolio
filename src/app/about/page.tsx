import { pageMetadata } from "@/lib/pageMetadata";
import { AboutPageView } from "@/components/pages/AboutPageView";

export default function AboutPage() {
  return <AboutPageView locale="en" />;
}

export const metadata = pageMetadata("/about");
