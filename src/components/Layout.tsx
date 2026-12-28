import { Link, NavLink } from 'react-router-dom';
import type { ReactNode } from 'react';
import { dataset } from '../data/db';

interface Props {
  children: ReactNode;
}

export function Layout({ children }: Props) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-link">
            <span className="brand-monogram" aria-hidden="true">LI</span>
            <span className="brand-text">
              <strong>Leader Index</strong>
              <small>leaderindex.fun</small>
            </span>
          </Link>

          <nav className="site-nav" aria-label="Primary navigation">
            <ul>
              <li>
                <NavLink to="/" end>
                  Explore ({dataset.counts.leaders.toLocaleString()})
                </NavLink>
              </li>
              <li>
                <NavLink to="/categories/rulers-statesmen/">Statesmen</NavLink>
              </li>
              <li>
                <NavLink to="/categories/scientists-inventors/">Scientists</NavLink>
              </li>
              <li>
                <NavLink to="/categories/philosophers-thinkers/">Thinkers</NavLink>
              </li>
              <li>
                <NavLink to="/lists/">Top Lists</NavLink>
              </li>
              <li>
                <NavLink to="/retro-art/">Retro Art</NavLink>
              </li>
              <li>
                <NavLink to="/connections/">Landmarks</NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main className="site-main">{children}</main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <strong>Leader Index</strong> &mdash; Normalized open-data archive of{' '}
            {dataset.counts.leaders.toLocaleString()} historical world figures across{' '}
            {dataset.counts.countries} countries (deceased through 2022).
          </div>
          <nav aria-label="Footer links" className="footer-links">
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
            <a href="https://mainindex.fun" target="_blank" rel="noreferrer">
              mainindex.fun Network
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
