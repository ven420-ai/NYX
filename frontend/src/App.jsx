
import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { NyxProvider } from './context/NyxContext';
import DashboardLayout from './layouts/DashboardLayout';
import LoadingSpinner from './components/common/Loading';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AgentsPage = lazy(() => import('./pages/AgentsPage'));
const IntelligencePage = lazy(() => import('./pages/IntelligencePage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const PaymentsPage = lazy(() => import('./pages/PaymentsPage'));
const ActionCenterPage = lazy(() => import('./pages/ActionCenterPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

function App() {
  return (
    <NyxProvider>
      <BrowserRouter>
        <Suspense fallback={<LoadingSpinner label="Loading NYX module..." />}>
          <Routes>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/agents" element={<AgentsPage />} />
              <Route path="/intelligence" element={<IntelligencePage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/payments" element={<PaymentsPage />} />
              <Route path="/actions" element={<ActionCenterPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </NyxProvider>
  );
}

export default App;
