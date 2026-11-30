import { SITE, awards, education, profile, projects, receipts, stack, work } from "@/lib/content";

export const dynamic = "force-static";

/* Plain-text summary for language models, generated from lib/content.ts
   so it can never drift from the page. */
export function GET() {
  const lines = [
    `# ${profile.name}`,
    "",
    `> ${profile.role} in ${profile.location}, currently at ${profile.current}. ${profile.lead}`,
    "",
    profile.bio,
    "",
    "## Contact",
    `- Email: ${profile.email}`,
    `- Résumé: ${profile.cv}`,
    `- GitHub: ${profile.github}`,
    `- LinkedIn: ${profile.linkedin}`,
    `- Site: ${SITE}`,
    "",
    "## Receipts",
    ...receipts.map((r) => `- ${r.value} ${r.label}`),
    "",
    "## Work",
    ...work.flatMap((w) =>
      w.end === null
        ? [`### ${w.company} (${w.period})`, ""]
        : [
            `### ${w.company}: ${w.role} (${w.period})`,
            w.summary,
            ...w.points.map((p) => `- ${p}`),
            ...(w.link ? [`- ${w.link.label}: ${w.link.href}`] : []),
            ...(w.note ? [w.note] : []),
            "",
          ]
    ),
    "## Projects",
    ...projects.flatMap((p) => [
      `### ${p.name}: ${p.kind} (${p.year}, ${p.status})`,
      p.pitch,
      `The hard part: ${p.constraint}`,
      ...p.stats.map((s) => `- ${s.value} ${s.label}`),
      ...p.links.map((l) => `- ${l.label}: ${l.href}`),
      "",
    ]),
    "## Awards",
    ...awards.map(
      (a) => `- ${a.place}${a.prize ? ` (${a.prize})` : ""}: ${a.event}${a.note ? `, ${a.note}` : ""}`
    ),
    "",
    "## Education",
    `${education.school}, ${education.degree}, ${education.period}`,
    "",
    "## Stack",
    ...stack.map((g) => `- ${g.group}: ${g.items.join(", ")}`),
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
