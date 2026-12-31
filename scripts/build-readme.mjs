/**
 * Builds README.md. The words come from the portfolio's public feed, so this
 * profile always says what the website says. Layout and badges live here.
 *   node scripts/build-readme.mjs
 */
import { writeFile } from 'node:fs/promises';

const FEED = 'https://hassanaibuilds.com/profile.json';

/** Featured projects, in this order. The portfolio lists the rest. */
const FEATURED = [
  ['creative-flow', '🎬'],
  ['kine', '🎞️'],
  ['motionwright', '✨'],
  ['astra-chat', '🔐'],
  ['quran-ai', '🕌'],
];

/** Label, colour, shields.io logo, logo colour. */
const STACK = [
  ['React', '20232A', 'react', '61DAFB'],
  ['Next.js', '000000', 'next.js', 'white'],
  ['React Native', '20232A', 'react', '61DAFB'],
  ['Expo', '000020', 'expo', 'white'],
  ['TypeScript', '007ACC', 'typescript', 'white'],
  ['Tailwind CSS', '38B2AC', 'tailwind-css', 'white'],
  ['Electron', '47848F', 'electron', 'white'],
  ['Node.js', '339933', 'node.js', 'white'],
  ['Firebase', '039BE5', 'firebase', 'white'],
  ['Supabase', '3ECF8E', 'supabase', 'white'],
  ['SQLite', '07405E', 'sqlite', 'white'],
  ['Stripe', '635BFF', 'stripe', 'white'],
  ['MCP', '000000', 'modelcontextprotocol', 'white'],
  ['Claude', 'D97757', 'anthropic', 'white'],
];

const response = await fetch(FEED, { signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`${FEED} answered ${response.status}`);
const profile = await response.json();
const { contact, site } = profile;

const link = (label, url) => `[${label}](${url})`;
const firstSentence = (text) => text.split(/(?<=\.)\s+(?=[A-Z])/)[0];
const badge = (label, color, logo, logoColor) =>
  `![${label}](https://img.shields.io/badge/${encodeURIComponent(label)}-${color}?style=for-the-badge&logo=${logo}&logoColor=${logoColor})`;

const projects = FEATURED.map(([slug, emoji]) => {
  const p = profile.projects.find((project) => project.url.endsWith(`/${slug}`));
  if (!p) throw new Error(`The feed has no project "${slug}"`);
  const links = [
    link('Case study', p.url),
    p.live && link('Live', p.live),
    p.github && link('GitHub', p.github),
  ].filter(Boolean);
  return `### ${emoji} ${link(p.name, p.url)}
**${p.role}** | *${p.timeline}*

${firstSentence(p.summary)}

**Tech:** ${p.technologies.slice(0, 6).join(', ')} · ${links.join(' · ')}`;
});

// Oldest first, by the year each job started.
const jobs = profile.experience.toReversed().map((job) => {
  const year = job.period.match(/\d{4}/)?.[0];
  if (!year) throw new Error(`No start year in "${job.period}"`);
  return `    ${year} : ${job.role} @ ${job.company}`;
});

const readme = `<!-- Generated from ${FEED} by scripts/build-readme.mjs. Edits made here are overwritten. -->

<div align="center">

# 👋 ${profile.name}

### ${profile.title} | React Native | Next.js | MCP

[${badge('Portfolio', 'FF5722', 'google-chrome', 'white')}](${site})
[${badge('LinkedIn', '0077B5', 'linkedin', 'white')}](${contact.linkedin})
[${badge('Email', 'D14836', 'gmail', 'white')}](mailto:${contact.email})

</div>

---

## About Me

${profile.about}

**Open to:** ${profile.openTo.join(', ').toLowerCase()} work.

---

## Professional Journey

\`\`\`mermaid
timeline
    title Career Timeline
${jobs.join('\n')}
\`\`\`

---

## Tech Stack

${STACK.map((item) => badge(...item)).join('\n')}

---

## Featured Projects

${projects.join('\n\n')}

**${link('See all projects and case studies on my portfolio →', `${site}/projects`)}**

---

## Let's Connect

- 💼 **Portfolio:** ${link(new URL(site).host, site)}
- 💌 **Email:** ${link(contact.email, `mailto:${contact.email}`)}
- 💬 **WhatsApp:** [+92 339 3700010](https://wa.me/923393700010)
- 🔗 **LinkedIn:** ${link('linkedin.com/in/hassanaibuilds', contact.linkedin)}
`;

// Stop instead of publishing a broken README if the feed changes shape.
if (/undefined|\[object/.test(readme)) {
  throw new Error('A field is missing from the feed');
}

await writeFile(new URL('../README.md', import.meta.url), readme);
