import client from './client';
import type {
  User,
  Journal,
  SubmissionWindow,
  Submission,
  Review,
  EmailTemplate,
  SentEmail,
  PaginatedResponse,
  TokenPair,
} from '../types';

// Auth
export const login = (email: string, password: string) =>
  client.post<TokenPair>('/api/auth/token/', { email, password });

export const refreshToken = (refresh: string) =>
  client.post<TokenPair>('/api/auth/token/refresh/', { refresh });

export const register = (data: {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
  user_type: string;
}) => client.post<User>('/api/auth/register/', data);

export const getMe = () => client.get<User>('/api/auth/me/');

export const updateMe = (data: Partial<User>) =>
  client.patch<User>('/api/auth/me/', data);

// Journals
export const getJournals = (params?: Record<string, string>) =>
  client.get<PaginatedResponse<Journal>>('/api/journals/', { params });

export const getJournal = (slug: string) =>
  client.get<Journal>(`/api/journals/${slug}/`);

export const createJournal = (data: Partial<Journal>) =>
  client.post<Journal>('/api/journals/', data);

export const updateJournal = (slug: string, data: Partial<Journal>) =>
  client.patch<Journal>(`/api/journals/${slug}/`, data);

export const deleteJournal = (slug: string) =>
  client.delete(`/api/journals/${slug}/`);

// Submission Windows
export const getSubmissionWindows = (params?: Record<string, string>) =>
  client.get<PaginatedResponse<SubmissionWindow>>('/api/submissions/windows/', { params });

export const getSubmissionWindow = (slug: string) =>
  client.get<SubmissionWindow>(`/api/submissions/windows/${slug}/`);

export const createSubmissionWindow = (data: Partial<SubmissionWindow>) =>
  client.post<SubmissionWindow>('/api/submissions/windows/', data);

export const updateSubmissionWindow = (slug: string, data: Partial<SubmissionWindow>) =>
  client.patch<SubmissionWindow>(`/api/submissions/windows/${slug}/`, data);

// Submissions
export const getSubmissions = (params?: Record<string, string>) =>
  client.get<PaginatedResponse<Submission>>('/api/submissions/', { params });

export const getSubmission = (id: number) =>
  client.get<Submission>(`/api/submissions/${id}/`);

export const createSubmission = (data: FormData) =>
  client.post<Submission>('/api/submissions/', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const transitionSubmission = (id: number, status: string) =>
  client.post<Submission>(`/api/submissions/${id}/transition/`, { status });

export const toggleLonglist = (id: number) =>
  client.post<Submission>(`/api/submissions/${id}/toggle-longlist/`);

export const toggleFinallist = (id: number) =>
  client.post<Submission>(`/api/submissions/${id}/toggle-finallist/`);

// Reviews
export const getReviews = (params?: Record<string, string>) =>
  client.get<PaginatedResponse<Review>>('/api/reviews/', { params });

export const createReview = (data: Partial<Review>) =>
  client.post<Review>('/api/reviews/', data);

export const updateReview = (id: number, data: Partial<Review>) =>
  client.patch<Review>(`/api/reviews/${id}/`, data);

export const deleteReview = (id: number) =>
  client.delete(`/api/reviews/${id}/`);

// Notifications
export const getEmailTemplates = (params?: Record<string, string>) =>
  client.get<PaginatedResponse<EmailTemplate>>('/api/notifications/templates/', { params });

export const createEmailTemplate = (data: Partial<EmailTemplate>) =>
  client.post<EmailTemplate>('/api/notifications/templates/', data);

export const updateEmailTemplate = (id: number, data: Partial<EmailTemplate>) =>
  client.patch<EmailTemplate>(`/api/notifications/templates/${id}/`, data);

export const deleteEmailTemplate = (id: number) =>
  client.delete(`/api/notifications/templates/${id}/`);

export const sendEmailFromTemplate = (templateId: number, submissionId: number) =>
  client.post<SentEmail>(`/api/notifications/templates/${templateId}/send/`, {
    submission_id: submissionId,
  });

export const getSentEmails = (params?: Record<string, string>) =>
  client.get<PaginatedResponse<SentEmail>>('/api/notifications/sent/', { params });
