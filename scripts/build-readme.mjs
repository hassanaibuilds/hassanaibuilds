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
const sentences = (text, count) =>
  text.split(/(?<=\.)\s+(?=[A-Z])/).slice(0, count).join(' ');
const firstSentence = (text) => sentences(text, 1);
const badge = (label, color, logo, logoColor) =>
  `![${label}](https://img.shields.io/badge/${encodeURIComponent(label)}-${color}?style=flat-square&logo=${logo}&logoColor=${logoColor})`;

const projects = FEATURED.map(([slug, emoji]) => {
  const p = profile.projects.find((project) => project.url.endsWith(`/${slug}`));
  if (!p) throw new Error(`The feed has no project "${slug}"`);
  const code = p.github ? ` (${link('code', p.github)})` : '';
  return `- ${emoji} **${link(p.name, p.url)}**${code} - ${firstSentence(p.summary)}`;
});

const readme = `<!-- Generated from ${FEED} by scripts/build-readme.mjs. Edits made here are overwritten. -->

# Hi, I'm ${profile.name} 👋

📍 **${profile.location}** | 💻 **${profile.title}** | 🚀 **${profile.yearsOfExperience} years shipping**

${sentences(profile.about, 2)}

${STACK.map((item) => badge(...item)).join('\n')}

## Featured Projects

${projects.join('\n')}

👉 **Case studies, experience and writing: ${link(new URL(site).host, site)}**

## Let's Connect

💼 ${link('Portfolio', site)} · 💌 ${link('Email', `mailto:${contact.email}`)} · 🔗 ${link('LinkedIn', contact.linkedin)} · 💬 ${link('WhatsApp', 'https://wa.me/923393700010')}

Open to ${profile.openTo.join(', ').toLowerCase()} work.
`;

// Stop instead of publishing a broken README if the feed changes shape.
if (/undefined|\[object/.test(readme)) {
  throw new Error('A field is missing from the feed');
}

await writeFile(new URL('../README.md', import.meta.url), readme);
