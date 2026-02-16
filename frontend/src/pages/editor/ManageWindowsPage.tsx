import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Typography,
  TextField,
  Button,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  MenuItem,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import {
  getJournal,
  getSubmissionWindows,
  createSubmissionWindow,
  updateSubmissionWindow,
} from '../../api/endpoints';

const EMPTY_FORM = {
  title: '',
  slug: '',
  opens_at: '',
  closes_at: '',
  guidelines: '',
  terms_and_conditions: '',
  max_pieces_per_submission: 3,
  assignment_strategy: 'round_robin' as const,
};

export default function ManageWindowsPage() {
  const { slug: journalSlug } = useParams<{ slug: string }>();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);

  const { data: journalData } = useQuery({
    queryKey: ['journal', journalSlug],
    queryFn: () => getJournal(journalSlug!),
    enabled: !!journalSlug,
  });

  const { data: windowsData, isLoading } = useQuery({
    queryKey: ['submission-windows', journalSlug],
    queryFn: () => getSubmissionWindows({ journal__slug: journalSlug! }),
    enabled: !!journalSlug,
  });

  const journal = journalData?.data;
  const windows = windowsData?.data.results || [];

  const createMutation = useMutation({
    mutationFn: (data: typeof form & { journal: number }) =>
      editingSlug
        ? updateSubmissionWindow(editingSlug, data)
        : createSubmissionWindow(data),
    onSuccess: () => {
      enqueueSnackbar(editingSlug ? 'Window updated.' : 'Window created.', { variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['submission-windows', journalSlug] });
      setDialogOpen(false);
      setForm(EMPTY_FORM);
      setEditingSlug(null);
    },
    onError: () => {
      enqueueSnackbar('Operation failed.', { variant: 'error' });
    },
  });

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingSlug(null);
    setDialogOpen(true);
  };

  const openEdit = (w: typeof windows[0]) => {
    setForm({
      title: w.title,
      slug: w.slug,
      opens_at: w.opens_at.slice(0, 16),
      closes_at: w.closes_at.slice(0, 16),
      guidelines: w.guidelines,
      terms_and_conditions: w.terms_and_conditions || '',
      max_pieces_per_submission: w.max_pieces_per_submission,
      assignment_strategy: w.assignment_strategy,
    });
    setEditingSlug(w.slug);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!journal) return;
    createMutation.mutate({ ...form, journal: journal.id });
  };

  return (
    <>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Submission Windows{journal ? `: ${journal.name}` : ''}
        </Typography>
        <Button variant="contained" onClick={openCreate}>
          New Window
        </Button>
      </Box>

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Opens</TableCell>
                <TableCell>Closes</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Strategy</TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {windows.map((w) => (
                <TableRow key={w.id}>
                  <TableCell>{w.title}</TableCell>
                  <TableCell>{new Date(w.opens_at).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(w.closes_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip
                      label={w.is_open ? 'Open' : 'Closed'}
                      color={w.is_open ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{w.assignment_strategy}</TableCell>
                  <TableCell>
                    <Button size="small" onClick={() => openEdit(w)}>Edit</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingSlug ? 'Edit Window' : 'New Submission Window'}</DialogTitle>
        <DialogContent>
          <TextField
            label="Title"
            fullWidth
            margin="normal"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <TextField
            label="Slug"
            fullWidth
            margin="normal"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            disabled={!!editingSlug}
          />
          <TextField
            label="Opens At"
            type="datetime-local"
            fullWidth
            margin="normal"
            InputLabelProps={{ shrink: true }}
            value={form.opens_at}
            onChange={(e) => setForm({ ...form, opens_at: e.target.value })}
          />
          <TextField
            label="Closes At"
            type="datetime-local"
            fullWidth
            margin="normal"
            InputLabelProps={{ shrink: true }}
            value={form.closes_at}
            onChange={(e) => setForm({ ...form, closes_at: e.target.value })}
          />
          <TextField
            label="Guidelines"
            fullWidth
            multiline
            rows={4}
            margin="normal"
            value={form.guidelines}
            onChange={(e) => setForm({ ...form, guidelines: e.target.value })}
          />
          <TextField
            label="Terms & Conditions"
            fullWidth
            multiline
            rows={3}
            margin="normal"
            value={form.terms_and_conditions}
            onChange={(e) => setForm({ ...form, terms_and_conditions: e.target.value })}
          />
          <TextField
            label="Max Pieces per Submission"
            type="number"
            fullWidth
            margin="normal"
            value={form.max_pieces_per_submission}
            onChange={(e) => setForm({ ...form, max_pieces_per_submission: Number(e.target.value) })}
          />
          <TextField
            label="Assignment Strategy"
            select
            fullWidth
            margin="normal"
            value={form.assignment_strategy}
            onChange={(e) => setForm({ ...form, assignment_strategy: e.target.value as typeof form.assignment_strategy })}
          >
            <MenuItem value="round_robin">Round Robin</MenuItem>
            <MenuItem value="manual">Manual</MenuItem>
            <MenuItem value="all">All Editors</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={createMutation.isPending}>
            {editingSlug ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
