import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Typography,
  Paper,
  Box,
  Chip,
  Divider,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Link,
} from '@mui/material';
import { getSubmission } from '../../api/endpoints';
import SubmissionStatusStepper from '../../components/SubmissionStatusStepper';
import EmptyState from '../../components/EmptyState';

export default function SubmissionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ['submission', id],
    queryFn: () => getSubmission(Number(id)),
    enabled: !!id,
  });

  const submission = data?.data;

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (!submission) {
    return <EmptyState message="Submission not found." />;
  }

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Submission to {submission.journal_name}
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        {submission.window_title}
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <SubmissionStatusStepper status={submission.status} />
      </Paper>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Details</Typography>
        <Box display="flex" gap={2} mb={2}>
          <Chip label={`Status: ${submission.status.replace(/_/g, ' ')}`} />
          {submission.on_longlist && <Chip label="Longlisted" color="info" />}
          {submission.on_finallist && <Chip label="Finallisted" color="success" />}
        </Box>
        <Typography variant="body2" color="text.secondary">
          Submitted {new Date(submission.created_at).toLocaleString()}
        </Typography>
      </Paper>

      {submission.cover_letter && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Cover Letter</Typography>
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
            {submission.cover_letter}
          </Typography>
        </Paper>
      )}

      {submission.author_bio && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Author Bio</Typography>
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
            {submission.author_bio}
          </Typography>
        </Paper>
      )}

      {submission.document && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Document</Typography>
          <Link href={submission.document} target="_blank" rel="noopener">
            Download Document
          </Link>
        </Paper>
      )}

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Pieces ({submission.pieces.length})</Typography>
        <Divider sx={{ mb: 1 }} />
        <List>
          {submission.pieces.map((piece) => (
            <ListItem key={piece.id}>
              <ListItemText
                primary={piece.title}
                secondary={piece.piece_type || 'No type specified'}
              />
            </ListItem>
          ))}
        </List>
      </Paper>
    </>
  );
}
