import { expect, it } from "vitest";
import { bios, experience } from "@/data/biography";
import { caseStudies } from "@/data/caseStudies";
import { fieldNotes, galleryItems } from "@/data/fieldCopy";
import { PROJECTS } from "@/data/portfolio";
import { HETDEX_NODES, NEUROSCHED_NODES } from "@/data/architecture";
import { inspectorNodes } from "@/data/inspectorCopy";

it.each(["hi", "ru"] as const)("localizes portfolio content in %s while preserving project identity", locale => {
  const script = locale === "hi" ? /\p{Script=Devanagari}/u : /\p{Script=Cyrillic}/u;
  const copy = bios[locale];
  const nodes = [...HETDEX_NODES, ...NEUROSCHED_NODES];
  const translated = inspectorNodes(nodes, locale);
  expect(translated.map(node => node.id)).toEqual(nodes.map(node => node.id));
  const passages = [
    ...translated.map(node => node.detail),
    copy.profile, ...copy.about,
    ...experience(locale).flatMap(item => [item.role, item.summary]),
    ...fieldNotes(locale).map(note => note.quote),
    ...galleryItems(locale).filter(item => item.id !== "g2").map(item => item.title),
  ];
  const projects = caseStudies(locale);
  for (const [index, project] of projects.entries()) {
    const original = PROJECTS[index]!;
    expect(project.slug).toBe(original.slug);
    expect(project.repoUrl).toBe(original.repoUrl);
    expect(project.liveUrl).toBe(original.liveUrl);
    expect(project.highlights).toHaveLength(original.highlights.length);
    passages.push(project.subtitle, project.summary, project.challenge, project.architecture,
      ...project.highlights, ...project.metrics.map(item => item.label));
  }
  for (const text of passages) expect(text).toMatch(script);
});
