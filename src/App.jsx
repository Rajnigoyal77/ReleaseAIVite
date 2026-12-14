import { Routes, Route, Navigate } from 'react-router-dom';
import { ReleaseProvider } from './context/ReleaseContext.jsx';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ReleaseWorkspace from './pages/ReleaseWorkspace.jsx';
import VersionHistoryPage from './pages/VersionHistoryPage.jsx';
import FinalBriefPage from './pages/FinalBriefPage.jsx';

export default function App() {
  return (
    <ReleaseProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="workspace" element={<ReleaseWorkspace />} />
          <Route path="workspace/:id" element={<ReleaseWorkspace />} />
          <Route path="history" element={<VersionHistoryPage />} />
          <Route path="history/:id" element={<VersionHistoryPage />} />
          <Route path="brief" element={<FinalBriefPage />} />
          <Route path="brief/:id" element={<FinalBriefPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </ReleaseProvider>
  );
}
