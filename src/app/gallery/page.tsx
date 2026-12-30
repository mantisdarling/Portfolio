import { pageMetadata } from "@/lib/pageMetadata";
import { GalleryPageView } from "@/components/pages/GalleryPageView";

export default function GalleryPage() {
  return <GalleryPageView locale="en" />;
}

export const metadata = pageMetadata("/gallery");
