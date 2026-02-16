import { useQuery } from '@tanstack/react-query';
import {
  Typography,
  Card,
  CardContent,
  CardActions,
  Grid,
  Button,
  Chip,
  Box,
  CircularProgress,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { getJournals, getSubmissions } from '../api/endpoints';
import { useAuth } from '../contexts/AuthContext';

export default function EditorDashboard() {
  const { user } = useAuth();

  const { data: journalsData, isLoading: journalsLoading } = useQuery({
    queryKey: ['journals'],
    queryFn: () => getJournals(),
  });

  const { data: submissionsData, isLoading: submissionsLoading } = useQuery({
    queryKey: ['submissions'],
    queryFn: () => getSubmissions(),
  });

  const journals = journalsData?.data.results || [];
  const submissions = submissionsData?.data.results || [];
  const pendingReviews = submissions.filter(
    (s) => s.status === 'received' || s.status === 'under_consideration'
  );

  const isLoading = journalsLoading || submissionsLoading;

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Welcome, {user?.first_name || user?.username}
      </Typography>

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h3">{journals.length}</Typography>
                  <Typography variant="body2" color="text.secondary">Journals</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h3">{pendingReviews.length}</Typography>
                  <Typography variant="body2" color="text.secondary">Pending Reviews</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h3">{submissions.length}</Typography>
                  <Typography variant="body2" color="text.secondary">Total Submissions</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Typography variant="h5" gutterBottom>Your Journals</Typography>
          {journals.length === 0 ? (
            <Typography color="text.secondary">No journals yet.</Typography>
          ) : (
            <Grid container spacing={2} sx={{ mb: 4 }}>
              {journals.map((journal) => (
                <Grid item xs={12} sm={6} md={4} key={journal.id}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6">{journal.name}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {journal.description}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <Button
                        size="small"
                        component={RouterLink}
                        to={`/editor/journals/${journal.slug}`}
                      >
                        Manage
                      </Button>
                      <Button
                        size="small"
                        component={RouterLink}
                        to={`/editor/journals/${journal.slug}/windows`}
                      >
                        Windows
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          <Typography variant="h5" gutterBottom>Pending Reviews</Typography>
          {pendingReviews.length === 0 ? (
            <Typography color="text.secondary">No pending reviews.</Typography>
          ) : (
            <Grid container spacing={2}>
              {pendingReviews.slice(0, 5).map((submission) => (
                <Grid item xs={12} key={submission.id}>
                  <Card>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box>
                          <Typography variant="h6">
                            {submission.journal_name} — {submission.pieces.length} piece(s)
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            by {submission.writer.username}
                          </Typography>
                        </Box>
                        <Box display="flex" gap={1} alignItems="center">
                          <Chip label={submission.status.replace('_', ' ')} size="small" />
                          <Button
                            size="small"
                            variant="outlined"
                            component={RouterLink}
                            to={`/editor/submissions/${submission.id}`}
                          >
                            Review
                          </Button>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </>
      )}
    </>
  );
}
