import { useMemo } from 'react';

import { parseLegalContent } from '@/components/legal/LegalScreen';
import { SiteShell } from '@/components/site/SiteChrome';

/** A legal document (the same text the app shows) as a page of the website. */
export function LegalPage({ title, text }: { title: string; text: string }) {
  const sections = useMemo(() => parseLegalContent(text), [text]);

  return (
    <SiteShell>
      <article className="mw-legal" aria-labelledby="legal-title">
        <div className="mw-wrap mw-legal-inner">
          {/* Back link, hidden for now (the header and logo already lead home):
          <a href="/" className="mw-legal-back">
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
              <path d="M16 10H5m4-4-4 4 4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back to Moments
          </a>
          */}
          <h1 id="legal-title" className="mw-h2">
            {title}
          </h1>
          {sections.map((section, i) => (
            <section key={i} className="mw-legal-section">
              {section.title ? <h2>{section.title}</h2> : null}
              {section.paragraphs.map((p, j) => (
                <p key={j}>{p}</p>
              ))}
            </section>
          ))}
        </div>
      </article>
    </SiteShell>
  );
}
