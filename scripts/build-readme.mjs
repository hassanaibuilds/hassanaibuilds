/**
 * Builds README.md from the portfolio's public feed, so this profile always
 * says what the website says. It stays short: the portfolio has the details.
 *   node scripts/build-readme.mjs
 */
import { writeFile } from 'node:fs/promises';

const FEED = 'https://hassanaibuilds.com/profile.json';

/** Projects shown here, in this order. The portfolio lists the rest. */
const SELECTED = ['creative-flow', 'kine', 'motionwright', 'astra-chat'];

const response = await fetch(FEED, { signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`${FEED} answered ${response.status}`);
const profile = await response.json();

const link = (label, url) => `[${label}](${url})`;
const sentences = (text, count) =>
  text.split(/(?<=\.)\s+(?=[A-Z])/).slice(0, count).join(' ');

const projects = SELECTED.map((slug) => {
  const project = profile.projects.find((p) => p.url.endsWith(`/${slug}`));
  if (!project) throw new Error(`The feed has no project "${slug}"`);
  return `- **${link(project.name, project.url)}**: ${sentences(project.summary, 1)}`;
});

const { contact, site } = profile;

const readme = `<!-- Generated from ${FEED} by scripts/build-readme.mjs. Edits made here are overwritten. -->

# Hi, I’m ${profile.name}

${sentences(profile.about, 2)}

**See my work, case studies and writing at ${link(new URL(site).host, site)}**

## A few things I’ve built

${projects.join('\n')}

## Get in touch

${link('Email', `mailto:${contact.email}`)} · ${link('LinkedIn', contact.linkedin)}
`;

// Stop instead of publishing a broken README if the feed changes shape.
if (/undefined|\[object/.test(readme)) {
  throw new Error('A field is missing from the feed');
}

await writeFile(new URL('../README.md', import.meta.url), readme);
