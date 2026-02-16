export interface User {
  id: number;
  username: string;
  email: string;
  user_type: 'writer' | 'editor' | 'admin';
  bio: string;
  first_name: string;
  last_name: string;
}

export interface Journal {
  id: number;
  name: string;
  slug: string;
  description: string;
  website: string;
  logo: string | null;
  admin_editor: User;
  editors?: User[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SubmissionWindow {
  id: number;
  journal: number;
  title: string;
  slug: string;
  opens_at: string;
  closes_at: string;
  guidelines: string;
  terms_and_conditions?: string;
  max_pieces_per_submission: number;
  assignment_strategy: 'round_robin' | 'manual' | 'all';
  form_schema?: Record<string, unknown>;
  is_active: boolean;
  is_open: boolean;
  created_at: string;
  updated_at: string;
}

export interface Piece {
  id: number;
  title: string;
  piece_type: string;
  order: number;
}

export interface Submission {
  id: number;
  submission_window: number;
  journal_name: string;
  window_title: string;
  writer: User;
  status: 'received' | 'under_consideration' | 'reviewed' | 'accepted' | 'rejected';
  cover_letter?: string;
  author_bio?: string;
  document?: string;
  form_data?: Record<string, unknown>;
  assigned_editor: User | null;
  pieces: Piece[];
  on_longlist: boolean;
  on_finallist: boolean;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: number;
  piece: number;
  editor: User;
  score: 0 | 1 | 2;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface EmailTemplate {
  id: number;
  journal: number;
  submission_window: number | null;
  template_type: 'acceptance' | 'longlist' | 'rejection';
  subject: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface SentEmail {
  id: number;
  submission: number;
  template: number | null;
  recipient_email: string;
  subject: string;
  body: string;
  sent_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface TokenPair {
  access: string;
  refresh: string;
}
