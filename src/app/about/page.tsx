import { PageSchema } from "@/lib/PageSchema";
import { pageMetadata } from "@/lib/pageMetadata";
import { AboutPageView } from "@/components/pages/AboutPageView";

export default function AboutPage() {
  return (
    <>
      <PageSchema path="/about" />
      <AboutPageView locale="en" />
    </>
  );
}

export const metadata = pageMetadata("/about");
