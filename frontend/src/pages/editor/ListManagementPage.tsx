import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Typography,
  Tabs,
  Tab,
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
import { useSnackbar } from 'notistack';
import {
  getSubmissions,
  toggleLonglist,
  toggleFinallist,
  transitionSubmission,
} from '../../api/endpoints';
import StatusChip from '../../components/StatusChip';
import EmptyState from '../../components/EmptyState';

export default function ListManagementPage() {
  const { slug } = useParams<{ slug: string }>();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState(0);

  const { data: longlistData, isLoading: longlistLoading } = useQuery({
    queryKey: ['submissions', 'longlist'],
    queryFn: () => getSubmissions({ on_longlist: 'true' }),
  });

  const { data: finallistData, isLoading: finallistLoading } = useQuery({
    queryKey: ['submissions', 'finallist'],
    queryFn: () => getSubmissions({ on_finallist: 'true' }),
  });

  const longlist = longlistData?.data.results || [];
  const finallist = finallistData?.data.results || [];
  const isLoading = longlistLoading || finallistLoading;

  const removeLonglist = useMutation({
    mutationFn: (id: number) => toggleLonglist(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      enqueueSnackbar('Removed from longlist.', { variant: 'info' });
    },
  });

  const removeFinallist = useMutation({
    mutationFn: (id: number) => toggleFinallist(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      enqueueSnackbar('Removed from finallist.', { variant: 'info' });
    },
  });

  const acceptMutation = useMutation({
    mutationFn: (id: number) => transitionSubmission(id, 'accepted'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      enqueueSnackbar('Submission accepted.', { variant: 'success' });
    },
    onError: () => {
      enqueueSnackbar('Failed to accept.', { variant: 'error' });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: number) => transitionSubmission(id, 'rejected'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      enqueueSnackbar('Submission rejected.', { variant: 'info' });
    },
    onError: () => {
      enqueueSnackbar('Failed to reject.', { variant: 'error' });
    },
  });

  const currentList = tab === 0 ? longlist : finallist;

  const renderTable = () => {
    if (currentList.length === 0) {
      return <EmptyState message={`No submissions on the ${tab === 0 ? 'longlist' : 'finallist'}.`} />;
    }

    return (
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Writer</TableCell>
              <TableCell>Journal</TableCell>
              <TableCell>Pieces</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {currentList.map((sub) => (
              <TableRow key={sub.id}>
                <TableCell>{sub.writer.username}</TableCell>
                <TableCell>{sub.journal_name}</TableCell>
                <TableCell>{sub.pieces.length}</TableCell>
                <TableCell><StatusChip status={sub.status} /></TableCell>
                <TableCell>
                  <Box display="flex" gap={1}>
                    <Button
                      size="small"
                      color="success"
                      onClick={() => acceptMutation.mutate(sub.id)}
                    >
                      Accept
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => rejectMutation.mutate(sub.id)}
                    >
                      Reject
                    </Button>
                    <Button
                      size="small"
                      onClick={() =>
                        tab === 0
                          ? removeLonglist.mutate(sub.id)
                          : removeFinallist.mutate(sub.id)
                      }
                    >
                      Remove
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  return (
    <>
      <Typography variant="h4" gutterBottom>List Management</Typography>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label={`Longlist (${longlist.length})`} />
        <Tab label={`Finallist (${finallist.length})`} />
      </Tabs>

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        renderTable()
      )}
    </>
  );
}
