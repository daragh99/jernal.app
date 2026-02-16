import pytest
from django.urls import reverse
from rest_framework.test import APIClient

from tests.factories import (
    EditorFactory,
    JournalFactory,
    PieceFactory,
    SubmissionFactory,
    SubmissionWindowFactory,
    UserFactory,
)


@pytest.mark.django_db
class TestSubmissionAPI:
    def setup_method(self):
        self.client = APIClient()
        self.writer = UserFactory()
        self.editor = EditorFactory()
        self.journal = JournalFactory(admin_editor=self.editor)
        self.window = SubmissionWindowFactory(journal=self.journal)

    def test_writer_can_list_own_submissions(self):
        SubmissionFactory(submission_window=self.window, writer=self.writer)
        other_writer = UserFactory()
        SubmissionFactory(submission_window=self.window, writer=other_writer)

        self.client.force_authenticate(self.writer)
        response = self.client.get('/api/submissions/')
        assert response.status_code == 200
        assert response.data['count'] == 1

    def test_editor_can_see_journal_submissions(self):
        SubmissionFactory(submission_window=self.window, writer=self.writer)
        self.client.force_authenticate(self.editor)
        response = self.client.get('/api/submissions/')
        assert response.status_code == 200
        assert response.data['count'] == 1

    def test_unauthenticated_cannot_list_submissions(self):
        response = self.client.get('/api/submissions/')
        assert response.status_code == 401

    def test_transition_action(self):
        submission = SubmissionFactory(
            submission_window=self.window,
            writer=self.writer,
            status='received',
        )
        self.client.force_authenticate(self.editor)
        response = self.client.post(
            f'/api/submissions/{submission.id}/transition/',
            {'status': 'under_consideration'},
        )
        assert response.status_code == 200
        assert response.data['status'] == 'under_consideration'

    def test_invalid_transition(self):
        submission = SubmissionFactory(
            submission_window=self.window,
            writer=self.writer,
            status='accepted',
        )
        self.client.force_authenticate(self.editor)
        response = self.client.post(
            f'/api/submissions/{submission.id}/transition/',
            {'status': 'received'},
        )
        assert response.status_code == 400

    def test_toggle_longlist(self):
        submission = SubmissionFactory(
            submission_window=self.window,
            writer=self.writer,
        )
        self.client.force_authenticate(self.editor)
        response = self.client.post(f'/api/submissions/{submission.id}/toggle-longlist/')
        assert response.status_code == 200
        assert response.data['on_longlist'] is True

        response = self.client.post(f'/api/submissions/{submission.id}/toggle-longlist/')
        assert response.data['on_longlist'] is False
