import { LOCALE_COPY } from "@/data/locales";
import { EXPERIENCE_HIGHLIGHTS, PROJECTS, SITE } from "@/data/portfolio";
import { personId, profiles, projectCredit } from "./identity";
import { origin } from "./siteOrigin";

const pages = {
  Home: origin + "/",
  About: origin + "/about",
  Research: origin + "/research",
  Work: origin + "/work",
  Gallery: origin + "/gallery",
  CV: origin + "/cv",
  Contact: origin + "/contact",
};

const professionalOrgs = new Set(["Stealth", "XY COMBINATOR", "Alignerr", "SkillMe"]);

export const publicProfile = {
  id: personId,
  name: SITE.name,
  alternateName: SITE.brand,
  role: SITE.role,
  location: SITE.location,
  description: LOCALE_COPY.en.hero.bio,
  profiles,
  pages,
  research: EXPERIENCE_HIGHLIGHTS.filter(item => item.org === "The University of Texas at Austin"),
  professionalExperience: [
    ...EXPERIENCE_HIGHLIGHTS.filter(item => professionalOrgs.has(item.org)),
    { org: "Stealth AI Startup", role: "AI & Security Researcher", period: "Jan 2026 to Present" },
    { org: "The Wonderland Studio", role: "Quality Assurance Engineer", period: "Sep 2026 to Present" },
    { org: "Multiplayer Infrastructure", role: "Sandbox Systems Administrator", period: "Apr 2019 to Jun 2025" },
  ],
  community: [
    ...EXPERIENCE_HIGHLIGHTS.filter(item => item.org === "US Army (DoD VDP)"),
    { org: "NASA Dark Energy Explorers", role: "Citizen Scientist", period: "Oct 2026 to Present" },
    { org: "NSF and DOE Vera C. Rubin Observatory", role: "Citizen Scientist", period: "Oct 2026 to Present" },
    { org: "Open Source Connect", role: "Open Source Contributor", period: "Aug 2026 to Nov 2026" },
    { org: "MultiGP Drone Racing League", role: "FPV Pilot, MANTISDARLING (ID 50772)", period: "Dec 2026 to Present" },
    { org: "Google Developer Groups", role: "Chapter Member", period: "Aug 2026 to Present" },
  ],
  education: [
    "IIT Madras, Bachelor of Science in Data Science (May 2026 to May 2030, in progress)",
    "Open Source Society University (OSSU), self-directed Computer Science curriculum",
    "Y Combinator Startup School, founder participant (Sep 2026 to Present)",
    "Replicathon Star Performer, IIT Madras and Not Your College (Sep 2026)",
  ],
  writing: {
    title: "Ethical Implications and Human Agency in the Age of Artificial Intelligence",
    url: SITE.articleUrl,
    date: "2026-07-17",
  },
  projects: PROJECTS.map(p => ({
    slug: p.slug,
    title: p.title,
    url: origin + "/projects/" + p.slug,
    year: p.year,
    role: p.role,
    credit: projectCredit(p.slug),
    ...(p.slug === "wonderbroadcast" && { context: "Team hackathon project" }),
    description: p.summary,
    stack: p.stack,
    repository: p.repoUrl,
    demo: p.liveUrl,
  })),
};

function links(entries: Record<string, string>) {
  return Object.entries(entries).map(([name, url]) => "- [" + name + "](" + url + ")");
}

export function profileText(full: boolean) {
  const p = publicProfile;
  const lines = [
    "# " + p.name + " (" + p.alternateName + ")",
    "",
    "> " + p.role + " based in " + p.location + ". " + p.description,
    "",
    "## Portfolio",
    "",
    ...links({ ...pages, "Machine-readable profile": origin + "/profile.json",
      ...(full ? { "Short profile": origin + "/llms.txt" } : { "Full profile": origin + "/llms-full.txt" }) }),
    "",
    "## Identity",
    "",
    ...links(profiles),
    "- [Email](mailto:" + SITE.email + ")",
  ];

  if (full) {
    const groups = {
      "Research affiliations": p.research,
      "Professional experience and leadership": p.professionalExperience,
      "Volunteering, public programs and community": p.community,
    };
    for (const [label, roles] of Object.entries(groups)) {
      lines.push("", "## " + label, "");
      for (const item of roles) {
        lines.push("- " + item.role + ", " + item.org + " (" + item.period + ")" +
          ("summary" in item ? ". " + item.summary : ""));
      }
    }
    lines.push("", "## Education and honors", "", ...p.education.map(item => "- " + item),
      "", "## Published writing", "", "- [" + p.writing.title + "](" + p.writing.url + ") (" + p.writing.date + ")");
  }

  lines.push("", "## Projects and contributions", "");
  for (const project of p.projects) {
    lines.push("- [" + project.title + "](" + project.url + ") — " + project.role +
      (project.context ? " · " + project.context : ""));
    if (full) {
      lines.push("  - " + project.description, "  - " + project.stack.join(", "),
        "  - [Repository](" + project.repository + ") · [Demo](" + project.demo + ")");
    }
  }
  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
