import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Typography,
  TextField,
  Button,
  Box,
  Paper,
  Alert,
  CircularProgress,
  Chip,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { useState, useEffect } from 'react';
import { getJournal, updateJournal } from '../../api/endpoints';

export default function ManageJournalPage() {
  const { slug } = useParams<{ slug: string }>();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['journal', slug],
    queryFn: () => getJournal(slug!),
    enabled: !!slug,
  });

  const journal = data?.data;

  const [form, setForm] = useState({ name: '', description: '', website: '' });

  useEffect(() => {
    if (journal) {
      setForm({
        name: journal.name,
        description: journal.description,
        website: journal.website || '',
      });
    }
  }, [journal]);

  const mutation = useMutation({
    mutationFn: (data: Partial<typeof form>) => updateJournal(slug!, data),
    onSuccess: () => {
      enqueueSnackbar('Journal updated.', { variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['journal', slug] });
    },
    onError: () => {
      enqueueSnackbar('Failed to update journal.', { variant: 'error' });
    },
  });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (!journal) {
    return <Alert severity="error">Journal not found.</Alert>;
  }

  return (
    <>
      <Typography variant="h4" gutterBottom>Manage: {journal.name}</Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Journal Details</Typography>
        <Box
          component="form"
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            mutation.mutate(form);
          }}
        >
          <TextField
            label="Name"
            fullWidth
            margin="normal"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <TextField
            label="Description"
            fullWidth
            multiline
            rows={4}
            margin="normal"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <TextField
            label="Website"
            fullWidth
            margin="normal"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={mutation.isPending}
            sx={{ mt: 2 }}
          >
            Save Changes
          </Button>
        </Box>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Editors</Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Admin: {journal.admin_editor.email}
        </Typography>
        <Box display="flex" gap={1} flexWrap="wrap">
          {journal.editors?.map((editor) => (
            <Chip key={editor.id} label={editor.email} />
          ))}
          {(!journal.editors || journal.editors.length === 0) && (
            <Typography variant="body2" color="text.secondary">
              No additional editors.
            </Typography>
          )}
        </Box>
      </Paper>
    </>
  );
}
