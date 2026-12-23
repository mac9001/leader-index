import { Link } from 'react-router-dom';
import { dataset } from '../data/db';

type PageType = 'privacy' | 'terms' | 'about' | 'contact';

interface Props {
  type: PageType;
}

const TITLES: Record<PageType, string> = {
  privacy: 'Privacy Policy',
  terms: 'Terms of Use',
  about: 'About Leader Index',
  contact: 'Contact',
};

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? '';

export function LegalPage({ type }: Props) {
  const n = dataset.counts.leaders.toLocaleString();
  return (
    <div className="container legal-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{TITLES[type]}</span>
      </nav>

      <article className="legal-card">
        <h1>{TITLES[type]}</h1>
        {type === 'about' && (
          <>
            <p>
              Leader Index (<code>leaderindex.fun</code>) is a free, open-data reference to {n} influential
              historical world figures across {dataset.counts.countries} modern nations, six historical eras, and
              eight domains. Every profile includes biographical dates, polity, birthplace coordinates, notable works,
              legacy notes, related figures, and a true-scale lifespan overlap comparer.
            </p>
            <h2>Strict historical cutoff policy</h2>
            <p>
              To maintain historical perspective and avoid partisan commentary on active public life, Leader Index
              includes only deceased, historically attested individuals born in or before 1945 who died in or before
              2022. Living leaders, current officeholders, and mythological deities are excluded.
            </p>
            <h2>Cultural sensitivity</h2>
            <p>
              Figures from living religious traditions and Indigenous nations undergo a cultural sensitivity review
              tracked in <code>db/seed/cultural_reviews.csv</code>. Entries governed by Islamic aniconic traditions
              are marked <code>text-only</code> with no portraits; revered teachers and Indigenous leaders carry a
              respectful cultural note and disallow cartoon or caricatured depictions.
            </p>
            <h2>Part of the mainindex.fun network</h2>
            <p>
              Leader Index shares its normalized open-data structure with the other sites in the{' '}
              <a href="https://mainindex.fun">mainindex.fun</a> network.
            </p>
          </>
        )}
        {type === 'contact' && (
          <>
            <p>
              Corrections to dates, birthplaces, spellings, or biographies are welcome. Please include the figure&apos;s
              name, what should be updated, and a reliable reference (an academic source or Wikipedia article).
            </p>
            {CONTACT_EMAIL ? (
              <p>
                Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </p>
            ) : (
              <p>
                Reach the team through the <a href="https://mainindex.fun">mainindex.fun</a> network hub.
              </p>
            )}
          </>
        )}
        {type === 'privacy' && (
          <>
            <p>
              Leader Index (<code>leaderindex.fun</code>) is a static open-data reference site in the{' '}
              <strong>mainindex.fun</strong> network. It has no user accounts and does not request personal information.
            </p>
            <h2>Analytics and advertising</h2>
            <p>
              When enabled, Google Analytics, Google Tag Manager, and Google AdSense may set cookies and receive
              standard technical data such as IP address, browser type, and pages visited. See{' '}
              <a href="https://policies.google.com/technologies/partner-sites">
                how Google uses data from sites that use its services
              </a>
              .
            </p>
            <h2>Fonts, images &amp; external links</h2>
            <p>
              Fonts load from Google Fonts. External links such as Wikipedia are governed by their operators&apos;
              privacy policies.
            </p>
          </>
        )}
        {type === 'terms' && (
          <>
            <p>
              Data in Leader Index is compiled for educational and historical reference. Approximate dates for ancient
              figures reflect prevailing historical consensus and may differ slightly across scholarly traditions.
            </p>
            <p>
              Text and structured data are provided as is, without warranty. You may link to any page; please credit
              Leader Index when reusing compiled records and respect the licences of linked external sources.
            </p>
          </>
        )}
      </article>
    </div>
  );
}
