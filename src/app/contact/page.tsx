import { pageMetadata } from "@/lib/pageMetadata";
import { ContactPageView } from "@/components/pages/ContactPageView";

export default function ContactPage() {
  return <ContactPageView locale="en" />;
}

export const metadata = pageMetadata("/contact");
