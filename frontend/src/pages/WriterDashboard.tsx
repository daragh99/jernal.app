import { useQuery } from '@tanstack/react-query';
import {
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Box,
  CircularProgress,
} from '@mui/material';
import { getSubmissions } from '../api/endpoints';
import { useAuth } from '../contexts/AuthContext';
import type { Submission } from '../types';

const STATUS_COLORS: Record<string, 'default' | 'info' | 'warning' | 'success' | 'error'> = {
  received: 'default',
  under_consideration: 'info',
  reviewed: 'warning',
  accepted: 'success',
  rejected: 'error',
};

export default function WriterDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['submissions'],
    queryFn: () => getSubmissions(),
  });

  const submissions = data?.data.results || [];

  const statusCounts = submissions.reduce<Record<string, number>>((acc, s) => {
    acc[s.status] = (acc[s.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Welcome, {user?.first_name || user?.username}
      </Typography>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        {Object.entries(statusCounts).map(([status, count]) => (
          <Grid item xs={6} sm={3} key={status}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h3">{count}</Typography>
                <Chip
                  label={status.replace('_', ' ')}
                  color={STATUS_COLORS[status] || 'default'}
                  size="small"
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant="h5" gutterBottom>Recent Submissions</Typography>
      {isLoading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : submissions.length === 0 ? (
        <Typography color="text.secondary">
          No submissions yet. Browse journals to get started.
        </Typography>
      ) : (
        <Grid container spacing={2}>
          {submissions.slice(0, 5).map((submission: Submission) => (
            <Grid item xs={12} key={submission.id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="h6">{submission.journal_name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {submission.window_title} &middot; {submission.pieces.length} piece(s)
                      </Typography>
                    </Box>
                    <Chip
                      label={submission.status.replace('_', ' ')}
                      color={STATUS_COLORS[submission.status] || 'default'}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </>
  );
}
