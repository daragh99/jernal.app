import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import {
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  Box,
  CircularProgress,
} from '@mui/material';
import { getJournals } from '../../api/endpoints';
import EmptyState from '../../components/EmptyState';

export default function JournalListPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useQuery({
    queryKey: ['journals', search],
    queryFn: () => getJournals(search ? { search } : undefined),
  });

  const journals = data?.data.results || [];

  return (
    <>
      <Typography variant="h4" gutterBottom>Journals</Typography>
      <TextField
        placeholder="Search journals..."
        variant="outlined"
        size="small"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 3, width: { xs: '100%', sm: 300 } }}
      />

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : journals.length === 0 ? (
        <EmptyState message="No journals found." />
      ) : (
        <Grid container spacing={2}>
          {journals.map((journal) => (
            <Grid item xs={12} sm={6} md={4} key={journal.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6">{journal.name}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                  }}>
                    {journal.description}
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    component={RouterLink}
                    to={`/journals/${journal.slug}`}
                  >
                    View Details
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </>
  );
}
