import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout/Layout';
import { JournalPage } from './pages/JournalPage/JournalPage';
import { WorkTypesPage } from './pages/WorkTypesPage/WorkTypesPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

export const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/journal" replace />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/work-types" element={<WorkTypesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </QueryClientProvider>
);
