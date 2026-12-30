import { PageSchema } from "@/lib/PageSchema";
import { pageMetadata } from "@/lib/pageMetadata";
import { ContactPageView } from "@/components/pages/ContactPageView";

export default function ContactPage() {
  return (
    <>
      <PageSchema path="/contact" />
      <ContactPageView locale="en" />
    </>
  );
}

export const metadata = pageMetadata("/contact");
