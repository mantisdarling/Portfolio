import { PageSchema } from "@/lib/PageSchema";
import { pageMetadata } from "@/lib/pageMetadata";
import { ProjectDetailView } from "@/components/pages/ProjectDetailView";
import { PROJECTS } from "@/data/portfolio";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <>
      <PageSchema path={"/projects/" + slug} />
      <ProjectDetailView slug={slug} locale="en" />
    </>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return pageMetadata("/projects/" + slug);
}
