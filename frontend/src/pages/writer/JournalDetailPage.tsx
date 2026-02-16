import { useParams, Link as RouterLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
  Chip,
  Box,
  CircularProgress,
  Link,
} from '@mui/material';
import { getJournal, getSubmissionWindows } from '../../api/endpoints';
import EmptyState from '../../components/EmptyState';

export default function JournalDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data: journalData, isLoading: journalLoading } = useQuery({
    queryKey: ['journal', slug],
    queryFn: () => getJournal(slug!),
    enabled: !!slug,
  });

  const { data: windowsData, isLoading: windowsLoading } = useQuery({
    queryKey: ['submission-windows', slug],
    queryFn: () => getSubmissionWindows({ journal__slug: slug! }),
    enabled: !!slug,
  });

  const journal = journalData?.data;
  const windows = windowsData?.data.results || [];
  const isLoading = journalLoading || windowsLoading;

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (!journal) {
    return <EmptyState message="Journal not found." />;
  }

  return (
    <>
      <Typography variant="h4" gutterBottom>{journal.name}</Typography>
      {journal.website && (
        <Link href={journal.website} target="_blank" rel="noopener" sx={{ mb: 2, display: 'block' }}>
          {journal.website}
        </Link>
      )}
      <Typography variant="body1" sx={{ mb: 4 }}>{journal.description}</Typography>

      <Typography variant="h5" gutterBottom>Submission Windows</Typography>
      {windows.length === 0 ? (
        <EmptyState message="No submission windows available." />
      ) : (
        <Grid container spacing={2}>
          {windows.map((window) => (
            <Grid item xs={12} sm={6} key={window.id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="start">
                    <Typography variant="h6">{window.title}</Typography>
                    <Chip
                      label={window.is_open ? 'Open' : 'Closed'}
                      color={window.is_open ? 'success' : 'default'}
                      size="small"
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {new Date(window.opens_at).toLocaleDateString()} — {new Date(window.closes_at).toLocaleDateString()}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Max {window.max_pieces_per_submission} pieces per submission
                  </Typography>
                </CardContent>
                <CardActions>
                  {window.is_open && (
                    <Button
                      size="small"
                      variant="contained"
                      component={RouterLink}
                      to={`/submissions/windows/${window.slug}/submit`}
                    >
                      Submit
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </>
  );
}
