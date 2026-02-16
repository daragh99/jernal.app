import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Box,
  CircularProgress,
} from '@mui/material';
import { getSubmissions } from '../../api/endpoints';
import StatusChip from '../../components/StatusChip';
import EmptyState from '../../components/EmptyState';

export default function MySubmissionsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['submissions'],
    queryFn: () => getSubmissions(),
  });

  const submissions = data?.data.results || [];

  return (
    <>
      <Typography variant="h4" gutterBottom>My Submissions</Typography>

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : submissions.length === 0 ? (
        <EmptyState
          message="You haven't submitted any work yet."
          action={
            <Button component={RouterLink} to="/journals" variant="contained" sx={{ mt: 2 }}>
              Browse Journals
            </Button>
          }
        />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Journal</TableCell>
                <TableCell>Window</TableCell>
                <TableCell>Pieces</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Submitted</TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {submissions.map((sub) => (
                <TableRow key={sub.id}>
                  <TableCell>{sub.journal_name}</TableCell>
                  <TableCell>{sub.window_title}</TableCell>
                  <TableCell>{sub.pieces.length}</TableCell>
                  <TableCell><StatusChip status={sub.status} /></TableCell>
                  <TableCell>{new Date(sub.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      component={RouterLink}
                      to={`/submissions/${sub.id}`}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </>
  );
}
