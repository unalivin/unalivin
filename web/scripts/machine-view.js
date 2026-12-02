import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PUBLIC_DATA_FILES } from "./lib/data-files.js";
import { newsHash } from "./lib/news-hash.js";

const SITE = "https://unalivin.pages.dev/";

const DASHES = /\p{Pd}/gu;
const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu;
const clean = (value) =>
   String(value ?? "")
      .replaceAll(DASHES, "-")
      .replaceAll(EMOJI, "")
      .replaceAll(/\s{2,}/g, " ")
      .trim();

const stripLeadToken = (text) => clean(String(text).replace(/^\S+\s/, ""));

const titleCase = (key) => {
   const words = key.replaceAll("_", " ");
   return words[0].toUpperCase() + words.slice(1);
};

const sectionLines = (sections = {}) =>
   Object.entries(sections)
      .filter(([id]) => !["education", "achievements", "skills"].includes(id))
      .map(
         ([id, copy]) =>
            `- [${clean(copy.title).replaceAll("*", "")}](${SITE}#${id}): ${clean(copy.subtitle)}`,
      );

const highlightLines = (highlights = []) =>
   highlights.map((h) => {
      const note = h.note ? ` (${clean(h.note)})` : "";
      return `- ${clean(h.label)}: ${clean(h.value)}${note}`;
   });

const platformFact = ([key, value]) => {
   const label = key.replaceAll("_", " ");
   if (key === "submission_weeks") {
      const total = value.reduce((sum, n) => sum + n, 0);
      return `submissions in the last year ${total}`;
   }
   if (key === "rating_history") {
      const [firstDate, firstRating] = value[0] ?? [];
      const [lastDate, lastRating] = value.at(-1) ?? [];
      return `${label} ${firstRating} (${firstDate}) to ${lastRating} (${lastDate})`;
   }
   let text = clean(value);
   if (key === "languages") {
      text = value.map((l) => `${clean(l.name)} ${l.percent}%`).join(", ");
   } else if (value !== null && typeof value === "object") {
      text = Object.entries(value)
         .map(([k, v]) => `${k} ${clean(v)}`)
         .join(", ");
   }
   return `${label} ${text}`;
};

const sortedValues = (record) =>
   Object.keys(record ?? {})
      .sort((a, b) => Number(a) - Number(b))
      .map((key) => record[key]);

function loadData(rootDir) {
   const read = (name) =>
      JSON.parse(readFileSync(join(rootDir, "data", `${name}.json`), "utf8"));
   const data = Object.fromEntries(
      PUBLIC_DATA_FILES.map((name) => [name, read(name)]),
   );
   const options = read("contact").contact_options ?? [];
   const email = options
      .find((o) => o.link?.startsWith("mailto:"))
      ?.link.slice("mailto:".length);
   return { ...data, contact: { email } };
}

const socialLink = (personal, name) =>
   personal.social_profiles?.find((p) => p.name === name)?.link;

const link = (label, url) => (url && url !== "#" ? `[${label}](${url})` : "");

function projectLine(project, { long }) {
   const head = [
      `**${clean(project.title)}**`,
      project.date && `(${clean(project.date)})`,
      project.organization === "aws-samples" &&
         !project.description?.startsWith("Published as a solution") &&
         "- Published as a solution under aws-samples",
   ]
      .filter(Boolean)
      .join(" ");
   const links = [link("GitHub", project.github), link("Live", project.live)]
      .filter(Boolean)
      .join(" | ");
   const description = clean(project.description);
   const summary = long
      ? description
      : (/^.+?[.!?](\s|$)/.exec(description)?.[0] ?? description).trim();
   const lines = [`- ${head}: ${summary}`];
   if (project.tools_tech?.length) {
      lines.push(`  - Tech: ${project.tools_tech.map(clean).join(", ")}`);
   }
   const brief = project.case_study;
   if (long && brief) {
      lines.push(
         `  - Problem: ${clean(brief.problem)}`,
         `  - What I built: ${clean(brief.built)}`,
         `  - Key decisions: ${brief.decisions.map(clean).join("; ")}`,
         `  - Outcome: ${clean(brief.outcome)}`,
      );
   }
   if (links) lines.push(`  - Links: ${links}`);
   return lines.join("\n");
}

function contactLines({ personal, contact }) {
   return [
      contact.email && `- Email: ${contact.email}`,
      ...["GitHub", "X", "Instagram", "LeetCode"].map((name) => {
         const url = socialLink(personal, name);
         return url && `- ${name}: ${url}`;
      }),
   ].filter(Boolean);
}

const isActive = (cert, today) => !cert.expiryDate || cert.expiryDate >= today;

const bullets = (record) =>
   sortedValues(record).map((bullet) => `- ${clean(bullet)}`);

const aboutBlock = (personal) => [
   "## About",
   "",
   ...Object.entries(personal.about ?? {}).map(
      ([key, line]) =>
         `- ${key === "story" ? clean(line) : stripLeadToken(line)}`,
   ),
   "",
];

function engagementLines(project) {
   const date = project.date ? ` (${clean(project.date)})` : "";
   const skills = project.skills?.length
      ? [`- Skills: ${project.skills.map(clean).join(", ")}`]
      : [];
   return [
      `#### ${clean(project.name)}${date}`,
      "",
      ...bullets(project.description),
      ...skills,
      "",
   ];
}

function jobLines(job) {
   const extras = [
      ...(job.internal_contributions ?? []),
      ...(job.internal_achievements ?? []),
   ];
   const recognition = extras.length
      ? [
           "#### Samples, reviews, talks and recognition",
           "",
           ...extras.map(
              (item) => `- ${clean(item.title)} (${clean(item.year)})`,
           ),
           "",
        ]
      : [];
   return [
      `### ${clean(job.title)}, ${clean(job.company)}`,
      "",
      [job.date, job.location, job.position]
         .filter(Boolean)
         .map(clean)
         .join(" | "),
      "",
      ...(job.summary ? [clean(job.summary), ""] : []),
      ...bullets(job.description),
      "",
      ...(job.projects ?? []).flatMap(engagementLines),
      ...recognition,
   ];
}

const positionLines = (role) => [
   `### ${clean(role.title)}, ${clean(role.company)}`,
   "",
   clean(role.date),
   "",
   ...bullets(role.description),
   "",
];

const experienceBlock = (experience) => [
   "## Experience",
   "",
   ...(experience.professional_experience ?? []).flatMap(jobLines),
   ...(experience.positions_of_responsibility ?? []).flatMap(positionLines),
];

const PROJECT_GROUPS = [
   ["collaborative_projects", "Collaborative"],
   ["other_projects", "Other"],
   ["community_projects", "Community and tools"],
];

const projectsBlock = (projects) => [
   "## Projects",
   "",
   "### Featured",
   "",
   ...(projects.featured_projects ?? []).map((project) =>
      projectLine(project, { long: true }),
   ),
   "",
   ...PROJECT_GROUPS.filter(([key]) => projects[key]?.length).flatMap(
      ([key, label]) => [
         `### ${label}`,
         "",
         ...projects[key].map((project) =>
            projectLine(project, { long: false }),
         ),
         "",
      ],
   ),
];

function openSourceBlock(projects) {
   const prs = (projects.open_source_contributions ?? []).map((pr) => {
      const merged = pr.merged_at ? `, ${pr.merged_at}` : "";
      return `- ${clean(pr.repo)}: [${clean(pr.title)}](${pr.url}) (${clean(pr.status)}${merged})`;
   });
   const answers = (projects.community_discussions ?? []).map(
      (item) =>
         `- ${clean(item.repo)}: [${clean(item.title)}](${item.url}) (${clean(item.status)})`,
   );
   return [
      "## Open source contributions",
      "",
      ...prs,
      "",
      ...(answers.length ? ["### Community answers", "", ...answers, ""] : []),
   ];
}

const skillsBlock = (skills) => [
   "## Skills",
   "",
   ...Object.entries(skills)
      .filter(([key, list]) => key !== "hero_stack" && Array.isArray(list))
      .map(([key, list]) => {
         const label = skills.categories?.[key]?.label ?? titleCase(key);
         return `- ${clean(label)}: ${list.map(clean).join(", ")}`;
      }),
   "",
];

const certificationsBlock = ({ achievements, today }) => [
   "## Certifications",
   "",
   ...(achievements.certifications ?? [])
      .filter((cert) => isActive(cert, today))
      .map((cert) => {
         const expiry = cert.expiryDate ? `, expires ${cert.expiryDate}` : "";
         return `- ${link(clean(cert.name), cert.badgeUrl)}, ${clean(cert.issuer)}. Issued ${cert.issueDate}${expiry}`;
      }),
   "",
];

const platformLine =
   (platforms) =>
   ([platform, stats]) => {
      const facts = Object.entries(stats)
         .filter(
            ([key, value]) =>
               key !== "url" &&
               key !== "username" &&
               value !== "" &&
               value !== 0 &&
               value !== "0" &&
               value != null &&
               (!Array.isArray(value) || value.length > 0) &&
               (typeof value !== "object" ||
                  Array.isArray(value) ||
                  Object.values(value).some(Boolean)),
         )
         .map(platformFact)
         .join(", ");
      const name = platforms?.[platform]?.label;
      return `- ${link(name ? clean(name) : titleCase(platform), stats.url)}: ${facts}`;
   };

const achievementsBlock = ({ achievements, personal }) => [
   "## Coding Stats",
   "",
   ...(achievements.achievements ?? []).map(
      (item) =>
         `- ${clean(item.title)}, ${clean(item.organizer)} (${clean(item.date)})`,
   ),
   ...Object.entries(achievements.coding_platform_stats ?? {}).map(
      platformLine(personal.stats?.platforms),
   ),
   "",
];

const servicesBlock = (services) => [
   "## Focus areas",
   "",
   ...(services ?? []).map((service) => `- ${clean(service.title)}`),
   "",
];

function newsBlock(news) {
   const recent = [...(news ?? [])]
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
      .slice(0, 10);
   return [
      "## Recent news",
      "",
      ...recent.map((item) => {
         const text = clean(item.text);
         return `- ${item.date}: ${item.link ? link(text, item.link) : text}`;
      }),
      "",
   ];
}

function buildMarkdown(d) {
   const { personal } = d;
   return [
      `# ${clean(personal.name)}`,
      "",
      `${clean(personal.title)}. ${clean(personal.location)}.`,
      "",
      clean(personal.intro),
      "",
      "## Sections",
      "",
      ...sectionLines(d.sections),
      "",
      ...aboutBlock(personal),
      ...experienceBlock(d.experience),
      ...projectsBlock(d.projects),
      ...openSourceBlock(d.projects),
      ...(Object.values(d.skills).some(
         (value) => Array.isArray(value) && value.length,
      )
         ? skillsBlock(d.skills)
         : []),
      ...(d.achievements.certifications?.length ? certificationsBlock(d) : []),
      ...achievementsBlock(d),
      ...servicesBlock(d.services),
      ...newsBlock(d.news),
      "## Contact",
      "",
      ...contactLines(d),
      "",
      clean(d.ui.footer.disclaimer),
      "",
   ].join("\n");
}

function buildLlmsTxt(d) {
   const { personal, projects, achievements, today } = d;
   const activeCerts = (achievements.certifications ?? []).filter((c) =>
      isActive(c, today),
   );
   const awsSamples = (projects.featured_projects ?? []).filter(
      (p) => p.organization === "aws-samples",
   );
   const merged = (projects.open_source_contributions ?? []).filter(
      (p) => p.status === "merged",
   );
   const mergedPrs = merged.filter((p) => p.url?.includes("/pull/"));
   const mergedRepos = [...new Set(mergedPrs.map((p) => clean(p.repo)))];
   const coAuthored = merged.length - mergedPrs.length;
   const prsTile = personal.stats?.tiles?.merged_prs ?? {};
   const coAuthoredNote =
      coAuthored === 1
         ? prsTile.note_coauthored_one
         : prsTile.note_coauthored_many?.replaceAll("{count}", coAuthored);
   const credit =
      coAuthored > 0 && coAuthoredNote ? `. ${clean(coAuthoredNote)}` : "";
   const facts = [
      ...highlightLines(personal.highlights),
      awsSamples.length > 0 &&
         `- Solutions published under aws-samples: ${awsSamples.map((p) => clean(p.title)).join(", ")}`,
      mergedPrs.length > 0 &&
         `- Merged open source PRs: ${mergedPrs.length}, in ${mergedRepos.join(", ")}${credit}`,
      activeCerts.length > 0 &&
         `- Active certifications: ${activeCerts.map((c) => clean(c.name)).join(", ")}`,
   ].filter(Boolean);

   return [
      `# ${clean(personal.name)}`,
      "",
      `> ${clean(personal.title)}, based in ${clean(personal.location)}. ${clean(personal.intro)}`,
      "",
      ...facts,
      "",
      "## Pages",
      "",
      `- [Full profile](${SITE}index.md): the whole portfolio as Markdown`,
      `- [vCard](${SITE}unalivin.vcf): contact card`,
      `- [Website](${SITE}): interactive portfolio`,
      "",
      "## Sections",
      "",
      ...sectionLines(d.sections),
      "",
      "## Data",
      "",
      ...PUBLIC_DATA_FILES.map(
         (name) => `- [${name}.json](${SITE}data/${name}.json)`,
      ),
      "",
      "## Contact",
      "",
      ...contactLines(d),
      "",
      clean(d.ui.footer.disclaimer),
      "",
   ].join("\n");
}

function fold(line) {
   const parts = [];
   let current = "";
   let bytes = 0;
   for (const char of line) {
      const size = Buffer.byteLength(char);
      const limit = parts.length === 0 ? 75 : 74;
      if (bytes + size > limit) {
         parts.push(current);
         current = "";
         bytes = 0;
      }
      current += char;
      bytes += size;
   }
   parts.push(current);
   return parts.join("\r\n ");
}

function buildVcard() {
   return (
      [
         "BEGIN:VCARD",
         "VERSION:3.0",
         "FN:Unalivin",
         "N:;Unalivin;;;",
         "EMAIL;TYPE=INTERNET:unalivin@proton.me",
         "TITLE:Network & Software Engineer",
         "ORG:Sonix-Devs",
         "ADR:;;;;;;Greece",
         "X-SOCIALPROFILE;TYPE=github:https://github.com/unalivin",
         "X-SOCIALPROFILE;TYPE=x:https://x.com/unalivinx",
         "X-SOCIALPROFILE;TYPE=instagram:https://instagram.com/unalivinx",
         "X-SOCIALPROFILE;TYPE=leetcode:https://leetcode.com/u/unalivin/",
         "END:VCARD",
      ]
         .map(fold)
         .join("\r\n") + "\r\n"
   );
}

const xmlEscape = (text) =>
   String(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

const rfc822 = (date) => {
   const [y, m = "01", d = "01"] = date.split("-");
   return new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))).toUTCString();
};

function buildRss({ personal, news }) {
   const items = [...news]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 40)
      .map((item) => {
         const text = clean(item.text);
         const link = item.link || `${SITE}#news`;
         return [
            "    <item>",
            `      <title>${xmlEscape(text)}</title>`,
            `      <link>${xmlEscape(link)}</link>`,
            `      <guid isPermaLink="false">news-${newsHash(item)}</guid>`,
            `      <pubDate>${rfc822(item.date)}</pubDate>`,
            `      <category>${xmlEscape(item.type)}</category>`,
            "    </item>",
         ].join("\n");
      });
   return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
      "  <channel>",
      `    <title>${xmlEscape(clean(personal.name))}: news</title>`,
      `    <link>${SITE}#news</link>`,
      `    <atom:link href="${SITE}rss.xml" rel="self" type="application/rss+xml" />`,
      `    <description>${xmlEscape(clean(personal.intro))}</description>`,
      "    <language>en</language>",
      ...items,
      "  </channel>",
      "</rss>",
      "",
   ].join("\n");
}

export function buildMachineFiles(rootDir) {
   const today = new Date().toISOString().slice(0, 10);
   const data = { ...loadData(rootDir), today };
   return new Map([
      ["llms.txt", buildLlmsTxt(data)],
      ["index.md", buildMarkdown(data)],
      ["unalivin.vcf", buildVcard(data)],
      ["rss.xml", buildRss(data)],
   ]);
}
