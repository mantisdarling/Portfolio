import { PageSchema } from "@/lib/PageSchema";
import { pageMetadata } from "@/lib/pageMetadata";
import { notFound } from "next/navigation";
import { ProjectDetailView } from "@/components/pages/ProjectDetailView";
import { isSupportedLocale, SUPPORTED_LOCALES } from "@/data/locales";
import { PROJECTS } from "@/data/portfolio";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.flatMap((locale) =>
    PROJECTS.map((project) => ({ locale, slug: project.slug })),
  );
}

export default async function LocalizedProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const normalized = locale.toLowerCase();
  if (!isSupportedLocale(normalized)) notFound();
  return (
    <>
      <PageSchema path={"/projects/" + slug} locale={normalized} />
      <ProjectDetailView slug={slug} locale={normalized} />
    </>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  return pageMetadata("/projects/" + slug, locale);
}
