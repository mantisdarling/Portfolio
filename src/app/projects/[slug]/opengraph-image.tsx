import { PROJECTS } from "@/data/portfolio";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og-card";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Project Case Study | mantisdarling.in";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    return renderOgCard({
      badge: "CASE STUDY",
      title: "Project Archive",
      subtitle: "Engineering and research case studies on mantisdarling.in.",
    });
  }

  return renderOgCard({
    badge: `${project.index} / ${project.category}`,
    title: project.title,
    subtitle: project.subtitle,
    accent: project.accent,
  });
}
