/**
 * Builds README.md from the portfolio's public feed, so this profile always
 * says what the website says. To change the text, change the portfolio.
 *   node scripts/build-readme.mjs
 */
import { writeFile } from 'node:fs/promises';

const FEED = 'https://hassanaibuilds.com/profile.json';

/** Projects shown here, in this order. The portfolio lists the rest. */
const SELECTED = [
  'creative-flow',
  'kine',
  'motionwright',
  'astra-chat',
  'quran-ai',
  'nemrah-ahmad-lms',
  'mate-ecosystem',
];
const POST_COUNT = 4;

const response = await fetch(FEED, { signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`${FEED} answered ${response.status}`);
const profile = await response.json();

// Stop here instead of publishing a half-empty README if the feed changes shape.
for (const key of ['goodFitFor', 'experience', 'projects', 'posts']) {
  if (!profile[key]?.length) throw new Error(`The feed has no "${key}"`);
}

const projects = SELECTED.map((slug) => {
  const project = profile.projects.find((p) => p.url.endsWith(`/${slug}`));
  if (!project) throw new Error(`The feed has no project "${slug}"`);
  return project;
});

const link = (label, url) => `[${label}](${url})`;
const cell = (text) => text.replaceAll('|', '\\|');

const names = new Map([
  ...profile.projects.map((p) => [p.url, p.name]),
  ...profile.posts.map((p) => [p.url, p.title]),
  [profile.contact.about, 'About me'],
  [`${profile.site}/how-i-think`, 'How I think'],
]);

const fits = profile.goodFitFor.map(({ need, proof, sources }) => {
  const proofLinks = sources.map((url) => link(names.get(url) ?? url, url));
  return `**${need}**<br>\n${proof} ${proofLinks.join(' · ')}`;
});

const work = projects.map((p) => {
  const links = [
    link('Case study', p.url),
    p.live && link('Live', p.live),
    p.github && link('Code', p.github),
  ].filter(Boolean);
  return `### ${link(p.name, p.url)}

*${p.role} · ${p.timeline}*

${p.summary}

${p.technologies.map((t) => `\`${t}\``).join(' ')}

${links.join(' · ')}`;
});

const jobs = profile.experience.map(
  (job) => `| ${cell(job.role)} | ${cell(job.company)} | ${cell(job.period)} |`
);

const posts = profile.posts
  .slice(0, POST_COUNT)
  .map((post) => `- ${link(post.title, post.url)}`);

const { contact } = profile;

const readme = `<!-- Generated from ${FEED} by scripts/build-readme.mjs. Edits made here are overwritten. -->

# ${profile.name}

**${profile.title}** · ${profile.location} · Open to ${profile.openTo.join(', ').toLowerCase()} work

${profile.about}

${[
  link('Portfolio', profile.site),
  link('Resume', contact.resume),
  link('LinkedIn', contact.linkedin),
  link('Email', `mailto:${contact.email}`),
].join(' · ')}

## What I can help with

${fits.join('\n\n')}

## Selected work

${work.join('\n\n')}

${link('All projects', `${profile.site}/projects`)}

## Experience

| Role | Company | Dates |
| --- | --- | --- |
${jobs.join('\n')}

## Writing

${posts.join('\n')}

${link('All posts', `${profile.site}/blog`)}

## Get in touch

If you’re hiring, send me the role. If you’re building something, tell me what it is and where it’s stuck. Email is fastest: ${link(contact.email, `mailto:${contact.email}`)}
`;

if (/undefined|\[object/.test(readme)) {
  throw new Error('A field is missing from the feed');
}

await writeFile(new URL('../README.md', import.meta.url), readme);
