import { useAuth } from '../contexts/AuthContext';
import WriterDashboard from './WriterDashboard';
import EditorDashboard from './EditorDashboard';

export default function DashboardPage() {
  const { user } = useAuth();

  if (user?.user_type === 'editor' || user?.user_type === 'admin') {
    return <EditorDashboard />;
  }
  return <WriterDashboard />;
}
