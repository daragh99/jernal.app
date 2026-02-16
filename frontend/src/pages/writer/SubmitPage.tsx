import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  Typography,
  TextField,
  Button,
  Box,
  Paper,
  IconButton,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { useSnackbar } from 'notistack';
import { getSubmissionWindow, createSubmission } from '../../api/endpoints';
import FileUpload from '../../components/FileUpload';

interface PieceForm {
  title: string;
  piece_type: string;
}

export default function SubmitPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const { data: windowData, isLoading } = useQuery({
    queryKey: ['submission-window', slug],
    queryFn: () => getSubmissionWindow(slug!),
    enabled: !!slug,
  });

  const window = windowData?.data;

  const [coverLetter, setCoverLetter] = useState('');
  const [authorBio, setAuthorBio] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [pieces, setPieces] = useState<PieceForm[]>([{ title: '', piece_type: '' }]);
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: (formData: FormData) => createSubmission(formData),
    onSuccess: () => {
      enqueueSnackbar('Submission created successfully!', { variant: 'success' });
      navigate('/submissions');
    },
    onError: (err: unknown) => {
      if (err && typeof err === 'object' && 'response' in err) {
        const resp = (err as { response: { data: Record<string, unknown> } }).response;
        setError(JSON.stringify(resp.data));
      } else {
        setError('Submission failed.');
      }
    },
  });

  const addPiece = () => {
    if (window && pieces.length >= window.max_pieces_per_submission) return;
    setPieces([...pieces, { title: '', piece_type: '' }]);
  };

  const removePiece = (index: number) => {
    setPieces(pieces.filter((_, i) => i !== index));
  };

  const updatePiece = (index: number, field: keyof PieceForm, value: string) => {
    const updated = [...pieces];
    updated[index] = { ...updated[index], [field]: value };
    setPieces(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please upload a document.');
      return;
    }
    if (!window) return;

    const formData = new FormData();
    formData.append('submission_window', String(window.id));
    formData.append('cover_letter', coverLetter);
    formData.append('author_bio', authorBio);
    formData.append('document', file);
    formData.append('pieces', JSON.stringify(pieces.map((p, i) => ({ ...p, order: i }))));

    mutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (!window) {
    return <Typography>Submission window not found.</Typography>;
  }

  if (!window.is_open) {
    return (
      <Alert severity="warning">
        This submission window is currently closed.
      </Alert>
    );
  }

  return (
    <>
      <Typography variant="h4" gutterBottom>Submit to {window.title}</Typography>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Guidelines</Typography>
        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
          {window.guidelines}
        </Typography>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box component="form" onSubmit={handleSubmit}>
        <Typography variant="h6" gutterBottom>Cover Letter</Typography>
        <TextField
          multiline
          rows={4}
          fullWidth
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          sx={{ mb: 3 }}
        />

        <Typography variant="h6" gutterBottom>Author Bio</Typography>
        <TextField
          multiline
          rows={3}
          fullWidth
          value={authorBio}
          onChange={(e) => setAuthorBio(e.target.value)}
          sx={{ mb: 3 }}
        />

        <Typography variant="h6" gutterBottom>Document</Typography>
        <FileUpload file={file} onFileChange={setFile} />

        <Divider sx={{ my: 3 }} />

        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">
            Pieces ({pieces.length}/{window.max_pieces_per_submission})
          </Typography>
          <Button
            startIcon={<AddIcon />}
            onClick={addPiece}
            disabled={pieces.length >= window.max_pieces_per_submission}
            size="small"
          >
            Add Piece
          </Button>
        </Box>

        {pieces.map((piece, index) => (
          <Paper key={index} variant="outlined" sx={{ p: 2, mb: 2 }}>
            <Box display="flex" gap={2} alignItems="center">
              <TextField
                label="Title"
                required
                value={piece.title}
                onChange={(e) => updatePiece(index, 'title', e.target.value)}
                sx={{ flex: 1 }}
              />
              <TextField
                label="Type (e.g. poetry, fiction)"
                value={piece.piece_type}
                onChange={(e) => updatePiece(index, 'piece_type', e.target.value)}
                sx={{ flex: 1 }}
              />
              {pieces.length > 1 && (
                <IconButton onClick={() => removePiece(index)} color="error">
                  <DeleteIcon />
                </IconButton>
              )}
            </Box>
          </Paper>
        ))}

        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={mutation.isPending}
          sx={{ mt: 2 }}
        >
          {mutation.isPending ? 'Submitting...' : 'Submit'}
        </Button>
      </Box>
    </>
  );
}
