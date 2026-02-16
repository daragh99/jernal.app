import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Typography,
  Paper,
  Box,
  Button,
  Chip,
  Divider,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Alert,
  Link,
  Card,
  CardContent,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import {
  getSubmission,
  transitionSubmission,
  toggleLonglist,
  toggleFinallist,
  getReviews,
  createReview,
} from '../../api/endpoints';
import StatusChip from '../../components/StatusChip';
import type { Piece } from '../../types';

export default function SubmissionReviewPage() {
  const { id } = useParams<{ id: string }>();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const submissionId = Number(id);

  const { data: subData, isLoading } = useQuery({
    queryKey: ['submission', id],
    queryFn: () => getSubmission(submissionId),
    enabled: !!id,
  });

  const { data: reviewsData } = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => getReviews({ piece__submission: id! }),
    enabled: !!id,
  });

  const submission = subData?.data;
  const reviews = reviewsData?.data.results || [];

  const [transitionTo, setTransitionTo] = useState('');
  const [reviewPiece, setReviewPiece] = useState<number | ''>('');
  const [reviewScore, setReviewScore] = useState<number>(0);
  const [reviewNotes, setReviewNotes] = useState('');

  const transitionMutation = useMutation({
    mutationFn: () => transitionSubmission(submissionId, transitionTo),
    onSuccess: () => {
      enqueueSnackbar('Status updated.', { variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['submission', id] });
      setTransitionTo('');
    },
    onError: () => {
      enqueueSnackbar('Transition failed.', { variant: 'error' });
    },
  });

  const longlistMutation = useMutation({
    mutationFn: () => toggleLonglist(submissionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submission', id] });
    },
  });

  const finallistMutation = useMutation({
    mutationFn: () => toggleFinallist(submissionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submission', id] });
    },
  });

  const reviewMutation = useMutation({
    mutationFn: () =>
      createReview({ piece: reviewPiece as number, score: reviewScore as 0 | 1 | 2, notes: reviewNotes }),
    onSuccess: () => {
      enqueueSnackbar('Review saved.', { variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['reviews', id] });
      setReviewPiece('');
      setReviewScore(0);
      setReviewNotes('');
    },
    onError: () => {
      enqueueSnackbar('Failed to save review.', { variant: 'error' });
    },
  });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (!submission) {
    return <Alert severity="error">Submission not found.</Alert>;
  }

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Review: {submission.journal_name}
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        by {submission.writer.username} &middot; {submission.window_title}
      </Typography>

      {/* Status & Actions */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
          <StatusChip status={submission.status} size="medium" />
          <Chip
            label={submission.on_longlist ? 'On Longlist' : 'Not Longlisted'}
            color={submission.on_longlist ? 'info' : 'default'}
            onClick={() => longlistMutation.mutate()}
            variant={submission.on_longlist ? 'filled' : 'outlined'}
          />
          <Chip
            label={submission.on_finallist ? 'On Finallist' : 'Not Finallisted'}
            color={submission.on_finallist ? 'success' : 'default'}
            onClick={() => finallistMutation.mutate()}
            variant={submission.on_finallist ? 'filled' : 'outlined'}
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box display="flex" gap={2} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Transition to</InputLabel>
            <Select
              value={transitionTo}
              label="Transition to"
              onChange={(e) => setTransitionTo(e.target.value)}
            >
              <MenuItem value="under_consideration">Under Consideration</MenuItem>
              <MenuItem value="reviewed">Reviewed</MenuItem>
              <MenuItem value="accepted">Accepted</MenuItem>
              <MenuItem value="rejected">Rejected</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            disabled={!transitionTo || transitionMutation.isPending}
            onClick={() => transitionMutation.mutate()}
          >
            Update Status
          </Button>
        </Box>
      </Paper>

      {/* Submission Details */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Submission Details</Typography>
        {submission.cover_letter && (
          <>
            <Typography variant="subtitle2">Cover Letter</Typography>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mb: 2 }}>
              {submission.cover_letter}
            </Typography>
          </>
        )}
        {submission.author_bio && (
          <>
            <Typography variant="subtitle2">Author Bio</Typography>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mb: 2 }}>
              {submission.author_bio}
            </Typography>
          </>
        )}
        {submission.document && (
          <Link href={submission.document} target="_blank" rel="noopener">
            Download Document
          </Link>
        )}
      </Paper>

      {/* Pieces & Reviews */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Pieces</Typography>
        {submission.pieces.map((piece: Piece) => {
          const pieceReviews = reviews.filter((r) => r.piece === piece.id);
          return (
            <Card key={piece.id} variant="outlined" sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="subtitle1">{piece.title}</Typography>
                {piece.piece_type && (
                  <Typography variant="body2" color="text.secondary">{piece.piece_type}</Typography>
                )}
                {pieceReviews.length > 0 && (
                  <Box mt={1}>
                    {pieceReviews.map((r) => (
                      <Chip
                        key={r.id}
                        label={`Score: ${r.score} ${r.notes ? `- ${r.notes}` : ''}`}
                        size="small"
                        sx={{ mr: 1 }}
                      />
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          );
        })}
      </Paper>

      {/* Add Review */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Add Review</Typography>
        <Box display="flex" gap={2} flexWrap="wrap" alignItems="flex-start">
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Piece</InputLabel>
            <Select
              value={reviewPiece}
              label="Piece"
              onChange={(e) => setReviewPiece(e.target.value as number)}
            >
              {submission.pieces.map((p: Piece) => (
                <MenuItem key={p.id} value={p.id}>{p.title}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Score</InputLabel>
            <Select
              value={reviewScore}
              label="Score"
              onChange={(e) => setReviewScore(e.target.value as number)}
            >
              <MenuItem value={0}>No (0)</MenuItem>
              <MenuItem value={1}>Maybe (1)</MenuItem>
              <MenuItem value={2}>Yes (2)</MenuItem>
            </Select>
          </FormControl>
          <TextField
            label="Notes"
            size="small"
            value={reviewNotes}
            onChange={(e) => setReviewNotes(e.target.value)}
            sx={{ flex: 1, minWidth: 200 }}
          />
          <Button
            variant="contained"
            onClick={() => reviewMutation.mutate()}
            disabled={reviewPiece === '' || reviewMutation.isPending}
          >
            Save Review
          </Button>
        </Box>
      </Paper>
    </>
  );
}
