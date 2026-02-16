import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Typography,
  Paper,
  Button,
  Box,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  Alert,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import {
  getJournal,
  getEmailTemplates,
  createEmailTemplate,
  updateEmailTemplate,
  deleteEmailTemplate,
} from '../../api/endpoints';

const EMPTY_FORM = {
  template_type: 'acceptance' as const,
  subject: '',
  body: '',
};

export default function EmailTemplatesPage() {
  const { slug } = useParams<{ slug: string }>();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);

  const { data: journalData } = useQuery({
    queryKey: ['journal', slug],
    queryFn: () => getJournal(slug!),
    enabled: !!slug,
  });

  const { data: templatesData, isLoading } = useQuery({
    queryKey: ['email-templates'],
    queryFn: () => getEmailTemplates(),
  });

  const journal = journalData?.data;
  const templates = (templatesData?.data.results || []).filter(
    (t) => t.journal === journal?.id
  );

  const saveMutation = useMutation({
    mutationFn: (data: typeof form & { journal: number }) =>
      editingId
        ? updateEmailTemplate(editingId, data)
        : createEmailTemplate(data),
    onSuccess: () => {
      enqueueSnackbar('Template saved.', { variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['email-templates'] });
      setDialogOpen(false);
      setForm(EMPTY_FORM);
      setEditingId(null);
    },
    onError: () => {
      enqueueSnackbar('Failed to save template.', { variant: 'error' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteEmailTemplate(id),
    onSuccess: () => {
      enqueueSnackbar('Template deleted.', { variant: 'info' });
      queryClient.invalidateQueries({ queryKey: ['email-templates'] });
    },
  });

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setDialogOpen(true);
  };

  const openEdit = (t: typeof templates[0]) => {
    setForm({
      template_type: t.template_type,
      subject: t.subject,
      body: t.body,
    });
    setEditingId(t.id);
    setDialogOpen(true);
  };

  return (
    <>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Email Templates{journal ? `: ${journal.name}` : ''}
        </Typography>
        <Button variant="contained" onClick={openCreate}>
          New Template
        </Button>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Available placeholders: <code>{'{{writer_name}}'}</code>, <code>{'{{piece_names}}'}</code>,{' '}
        <code>{'{{journal_name}}'}</code>, <code>{'{{submission_status}}'}</code>
      </Alert>

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Type</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {templates.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>
                    <Chip label={t.template_type} size="small" />
                  </TableCell>
                  <TableCell>{t.subject}</TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <Button size="small" onClick={() => openEdit(t)}>Edit</Button>
                      <Button
                        size="small"
                        color="error"
                        onClick={() => deleteMutation.mutate(t.id)}
                      >
                        Delete
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
              {templates.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} align="center">
                    No templates yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? 'Edit Template' : 'New Template'}</DialogTitle>
        <DialogContent>
          <TextField
            label="Type"
            select
            fullWidth
            margin="normal"
            value={form.template_type}
            onChange={(e) => setForm({ ...form, template_type: e.target.value as typeof form.template_type })}
          >
            <MenuItem value="acceptance">Acceptance</MenuItem>
            <MenuItem value="longlist">Longlist</MenuItem>
            <MenuItem value="rejection">Rejection</MenuItem>
          </TextField>
          <TextField
            label="Subject"
            fullWidth
            margin="normal"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
          <TextField
            label="Body"
            fullWidth
            multiline
            rows={8}
            margin="normal"
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            helperText="Use {{writer_name}}, {{piece_names}}, {{journal_name}}, {{submission_status}}"
          />
          {form.body && (
            <Paper variant="outlined" sx={{ p: 2, mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>Preview</Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                {form.body
                  .replace(/\{\{writer_name\}\}/g, 'Jane Doe')
                  .replace(/\{\{piece_names\}\}/g, 'Poem One, Poem Two')
                  .replace(/\{\{journal_name\}\}/g, journal?.name || 'Journal Name')
                  .replace(/\{\{submission_status\}\}/g, 'Accepted')}
              </Typography>
            </Paper>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={() => journal && saveMutation.mutate({ ...form, journal: journal.id })}
            variant="contained"
            disabled={saveMutation.isPending}
          >
            {editingId ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
