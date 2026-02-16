import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { SnackbarProvider } from 'notistack';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';

// Writer pages
import JournalListPage from './pages/writer/JournalListPage';
import JournalDetailPage from './pages/writer/JournalDetailPage';
import SubmitPage from './pages/writer/SubmitPage';
import MySubmissionsPage from './pages/writer/MySubmissionsPage';
import SubmissionDetailPage from './pages/writer/SubmissionDetailPage';

// Editor pages
import ManageJournalPage from './pages/editor/ManageJournalPage';
import ManageWindowsPage from './pages/editor/ManageWindowsPage';
import ReviewQueuePage from './pages/editor/ReviewQueuePage';
import SubmissionReviewPage from './pages/editor/SubmissionReviewPage';
import ListManagementPage from './pages/editor/ListManagementPage';
import EmailTemplatesPage from './pages/editor/EmailTemplatesPage';

const queryClient = new QueryClient();
const theme = createTheme();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SnackbarProvider maxSnack={3} autoHideDuration={4000}>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                  element={
                    <ProtectedRoute>
                      <Layout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={<DashboardPage />} />

                  {/* Writer routes */}
                  <Route path="/journals" element={<JournalListPage />} />
                  <Route path="/journals/:slug" element={<JournalDetailPage />} />
                  <Route path="/submissions/windows/:slug/submit" element={<SubmitPage />} />
                  <Route path="/submissions" element={<MySubmissionsPage />} />
                  <Route path="/submissions/:id" element={<SubmissionDetailPage />} />

                  {/* Editor routes */}
                  <Route path="/editor/journals/:slug" element={
                    <ProtectedRoute allowedRoles={['editor', 'admin']}><ManageJournalPage /></ProtectedRoute>
                  } />
                  <Route path="/editor/journals/:slug/windows" element={
                    <ProtectedRoute allowedRoles={['editor', 'admin']}><ManageWindowsPage /></ProtectedRoute>
                  } />
                  <Route path="/editor/queue" element={
                    <ProtectedRoute allowedRoles={['editor', 'admin']}><ReviewQueuePage /></ProtectedRoute>
                  } />
                  <Route path="/editor/submissions/:id" element={
                    <ProtectedRoute allowedRoles={['editor', 'admin']}><SubmissionReviewPage /></ProtectedRoute>
                  } />
                  <Route path="/editor/journals/:slug/lists" element={
                    <ProtectedRoute allowedRoles={['editor', 'admin']}><ListManagementPage /></ProtectedRoute>
                  } />
                  <Route path="/editor/journals/:slug/templates" element={
                    <ProtectedRoute allowedRoles={['editor', 'admin']}><EmailTemplatesPage /></ProtectedRoute>
                  } />
                </Route>
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </SnackbarProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
