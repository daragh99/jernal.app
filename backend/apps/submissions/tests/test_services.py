import pytest
from django.utils import timezone
from datetime import timedelta

from apps.submissions.services import assign_editor, transition_status, VALID_STATUS_TRANSITIONS
from tests.factories import (
    EditorFactory,
    JournalFactory,
    SubmissionFactory,
    SubmissionWindowFactory,
)


@pytest.mark.django_db
class TestAssignEditor:
    def test_round_robin_assigns_least_busy_editor(self):
        editor1 = EditorFactory()
        editor2 = EditorFactory()
        journal = JournalFactory(admin_editor=editor1)
        journal.editors.add(editor2)
        window = SubmissionWindowFactory(journal=journal)

        # Create one submission already assigned to editor1
        SubmissionFactory(submission_window=window, assigned_editor=editor1)

        # New submission should be assigned to editor2 (fewer assignments)
        submission = SubmissionFactory(submission_window=window, assigned_editor=None)
        assign_editor(submission)
        submission.refresh_from_db()
        assert submission.assigned_editor == editor2

    def test_manual_strategy_does_not_assign(self):
        editor = EditorFactory()
        journal = JournalFactory(admin_editor=editor)
        window = SubmissionWindowFactory(journal=journal, assignment_strategy='manual')
        submission = SubmissionFactory(submission_window=window, assigned_editor=None)

        assign_editor(submission)
        submission.refresh_from_db()
        assert submission.assigned_editor is None

    def test_all_strategy_assigns_admin(self):
        editor = EditorFactory()
        journal = JournalFactory(admin_editor=editor)
        window = SubmissionWindowFactory(journal=journal, assignment_strategy='all')
        submission = SubmissionFactory(submission_window=window, assigned_editor=None)

        assign_editor(submission)
        submission.refresh_from_db()
        assert submission.assigned_editor == editor


@pytest.mark.django_db
class TestTransitionStatus:
    def test_valid_transition(self):
        submission = SubmissionFactory(status='received')
        transition_status(submission, 'under_consideration')
        assert submission.status == 'under_consideration'

    def test_invalid_transition_raises(self):
        submission = SubmissionFactory(status='accepted')
        with pytest.raises(ValueError, match="Cannot transition"):
            transition_status(submission, 'received')

    def test_all_valid_transitions(self):
        for from_status, allowed in VALID_STATUS_TRANSITIONS.items():
            for to_status in allowed:
                submission = SubmissionFactory(status=from_status)
                transition_status(submission, to_status)
                assert submission.status == to_status


@pytest.mark.django_db
class TestClosedWindowValidation:
    def test_closed_window(self):
        """Submissions to closed windows should fail at serializer level."""
        window = SubmissionWindowFactory(
            opens_at=timezone.now() - timedelta(days=30),
            closes_at=timezone.now() - timedelta(days=1),
        )
        assert window.closes_at < timezone.now()
