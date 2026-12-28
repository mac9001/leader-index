import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { LeaderDetailPage } from './pages/LeaderDetailPage';
import { GroupPage } from './pages/GroupPage';
import { ListPage } from './pages/ListPage';
import { LegalPage } from './pages/LegalPage';
import { RetroArtPage } from './pages/RetroArtPage';
import { ConnectionsPage } from './pages/ConnectionsPage';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/leaders/:id/" element={<LeaderDetailPage />} />
        <Route path="/leaders/:id" element={<LeaderDetailPage />} />
        <Route path="/categories/:id/" element={<GroupPage kind="category" />} />
        <Route path="/categories/:id" element={<GroupPage kind="category" />} />
        <Route path="/regions/:id/" element={<GroupPage kind="region" />} />
        <Route path="/regions/:id" element={<GroupPage kind="region" />} />
        <Route path="/eras/:id/" element={<GroupPage kind="era" />} />
        <Route path="/eras/:id" element={<GroupPage kind="era" />} />
        <Route path="/countries/:id/" element={<GroupPage kind="country" />} />
        <Route path="/countries/:id" element={<GroupPage kind="country" />} />
        <Route path="/lists/" element={<ListPage />} />
        <Route path="/lists" element={<ListPage />} />
        <Route path="/lists/:id/" element={<ListPage />} />
        <Route path="/lists/:id" element={<ListPage />} />
        <Route path="/retro-art/" element={<RetroArtPage />} />
        <Route path="/retro-art" element={<RetroArtPage />} />
        <Route path="/connections/" element={<ConnectionsPage />} />
        <Route path="/connections" element={<ConnectionsPage />} />
        <Route path="/privacy/" element={<LegalPage type="privacy" />} />
        <Route path="/privacy" element={<LegalPage type="privacy" />} />
        <Route path="/terms/" element={<LegalPage type="terms" />} />
        <Route path="/terms" element={<LegalPage type="terms" />} />
        <Route path="/about/" element={<LegalPage type="about" />} />
        <Route path="/about" element={<LegalPage type="about" />} />
        <Route path="/contact/" element={<LegalPage type="contact" />} />
        <Route path="/contact" element={<LegalPage type="contact" />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  );
}
