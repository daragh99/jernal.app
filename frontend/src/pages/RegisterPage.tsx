import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  Box,
  Link,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
} from '@mui/material';
import { register, createJournal } from '../api/endpoints';
import { useAuth } from '../contexts/AuthContext';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    user_type: 'writer',
  });
  const [journalForm, setJournalForm] = useState({
    name: '',
    slug: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field: string) => (e: { target: { value: string } }) => {
    setForm({ ...form, [field]: e.target.value });
  };

  const handleJournalChange = (field: string) => (e: { target: { value: string } }) => {
    const value = e.target.value;
    setJournalForm((prev) => ({
      ...prev,
      [field]: value,
      // Auto-generate slug from name
      ...(field === 'name'
        ? { slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }
        : {}),
    }));
  };

  const isEditor = form.user_type === 'editor';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.password_confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (isEditor && !journalForm.name) {
      setError('Please provide a journal name.');
      return;
    }
    setLoading(true);
    try {
      // 1. Register the account
      await register(form);

      // 2. Auto-login
      await login(form.email, form.password);

      // 3. If editor, create journal
      if (isEditor && journalForm.name) {
        await createJournal(journalForm);
      }

      navigate('/dashboard');
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const resp = (err as { response: { data: Record<string, string[]> } }).response;
        const messages = Object.values(resp.data).flat().join(' ');
        setError(messages || 'Registration failed.');
      } else {
        setError('Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" align="center" gutterBottom>
          Register
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            label="Username"
            fullWidth
            required
            margin="normal"
            value={form.username}
            onChange={handleChange('username')}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            required
            margin="normal"
            value={form.email}
            onChange={handleChange('email')}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>I am a...</InputLabel>
            <Select
              value={form.user_type}
              label="I am a..."
              onChange={handleChange('user_type')}
            >
              <MenuItem value="writer">Writer</MenuItem>
              <MenuItem value="editor">Editor</MenuItem>
            </Select>
          </FormControl>
          <TextField
            label="Password"
            type="password"
            fullWidth
            required
            margin="normal"
            value={form.password}
            onChange={handleChange('password')}
          />
          <TextField
            label="Confirm Password"
            type="password"
            fullWidth
            required
            margin="normal"
            value={form.password_confirm}
            onChange={handleChange('password_confirm')}
          />

          {isEditor && (
            <>
              <Divider sx={{ my: 3 }} />
              <Typography variant="h6" gutterBottom>
                Your Journal
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Set up your first journal. You can edit these details later.
              </Typography>
              <TextField
                label="Journal Name"
                fullWidth
                required
                margin="normal"
                value={journalForm.name}
                onChange={handleJournalChange('name')}
              />
              <TextField
                label="Slug (URL path)"
                fullWidth
                margin="normal"
                value={journalForm.slug}
                onChange={handleJournalChange('slug')}
                helperText={journalForm.slug ? `Your journal URL: /journals/${journalForm.slug}` : ''}
              />
              <TextField
                label="Description"
                fullWidth
                multiline
                rows={3}
                margin="normal"
                value={journalForm.description}
                onChange={handleJournalChange('description')}
              />
            </>
          )}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={loading}
            sx={{ mt: 2 }}
          >
            {loading ? 'Creating account...' : 'Register'}
          </Button>
        </Box>
        <Typography variant="body2" align="center" sx={{ mt: 2 }}>
          Already have an account?{' '}
          <Link component={RouterLink} to="/login">Sign in</Link>
        </Typography>
      </Paper>
    </Container>
  );
}
