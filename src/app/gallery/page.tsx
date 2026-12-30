import { PageSchema } from "@/lib/PageSchema";
import { pageMetadata } from "@/lib/pageMetadata";
import { GalleryPageView } from "@/components/pages/GalleryPageView";

export default function GalleryPage() {
  return (
    <>
      <PageSchema path="/gallery" />
      <GalleryPageView locale="en" />
    </>
  );
}

export const metadata = pageMetadata("/gallery");
