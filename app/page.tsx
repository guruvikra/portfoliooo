import Desktop from '@/components/Desktop';
import { profile } from '@/data/profile';
import { getGitHub } from '@/lib/github';
import { shellHTML } from '@/lib/shell';
import { siteUrl } from '@/lib/site';

export const revalidate = 21600; // rebuild the page with fresh GitHub numbers every 6 hours

export default async function Home() {
  const github = await getGitHub();
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.role,
    url: siteUrl,
    email: `mailto:${profile.email}`,
    image: profile.photo ? new URL(profile.photo, siteUrl).toString() : github.avatar,
    address: { '@type': 'PostalAddress', addressCountry: 'IN' },
    sameAs: [profile.github, profile.linkedin].filter(Boolean),
    knowsAbout: profile.layers.flatMap((l) => l.skills.map((s) => s.name)),
  };

  return (
    <>
      {/* The desktop. The engine in lib/desktop.js fills these containers in the browser. */}
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: shellHTML(profile) }} />

      {/* The same content as plain text, for screen readers and search engines. */}
      <article className="sr-only">
        <h1>
          {profile.name}, {profile.role}
        </h1>
        <p>Based in {profile.based}. Open to freelance work.</p>
        <ul>
          {profile.stats.map(([n, plus, label]) => (
            <li key={String(label)}>
              {n}
              {plus} {label}
            </li>
          ))}
        </ul>
        <h2>Projects</h2>
        <ul>
          {profile.work.map((w) => (
            <li key={w.key}>
              <h3>{w.url ? <a href={w.url}>{w.name}</a> : w.name}</h3>
              <p>
                {w.cat}. {w.desc} Built with {w.tags.join(', ')}.
              </p>
            </li>
          ))}
        </ul>
        <h2>Open source</h2>
        <ul>
          {github.repos.map((r) => (
            <li key={r.name}>
              <a href={r.url}>{r.name}</a>: {r.desc}
            </li>
          ))}
        </ul>
        <h2>Contact</h2>
        <p>
          Email <a href={`mailto:${profile.email}`}>{profile.email}</a> · GitHub <a href={profile.github}>{profile.github.replace('https://', '')}</a>
        </p>
      </article>

      <noscript>
        <p style={{ position: 'fixed', inset: 'auto 0 0 0', zIndex: 99999, padding: 24, fontSize: 16, background: '#fff', color: '#111' }}>
          {profile.name}, {profile.role}. This portfolio works like a desktop and needs JavaScript. Email <a href={`mailto:${profile.email}`}>{profile.email}</a> or see{' '}
          <a href={profile.github}>{profile.github.replace('https://', '')}</a>.
        </p>
      </noscript>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} />
      <Desktop profile={profile} github={github} />
    </>
  );
}
