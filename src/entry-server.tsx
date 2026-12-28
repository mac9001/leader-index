/* oxlint-disable react/only-export-components */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { App } from './App';

export { CURATED_LISTS, buildLeaderFaqs, leadersMap } from './data/db';
export { LISTS_INDEX_FAQS, buildGroupFaqs, buildListFaqs } from './data/prose';

export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>
  );
}
