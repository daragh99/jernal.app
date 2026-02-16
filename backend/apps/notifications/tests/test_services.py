import pytest
from unittest.mock import patch

from apps.notifications.services import render_template, build_template_context, send_notification_email
from tests.factories import (
    EmailTemplateFactory,
    PieceFactory,
    SubmissionFactory,
)


class TestRenderTemplate:
    def test_replaces_placeholders(self):
        result = render_template(
            'Hello {{writer_name}}, your {{piece_names}} are in {{journal_name}}.',
            {
                'writer_name': 'Alice',
                'piece_names': 'Poem A, Poem B',
                'journal_name': 'The Review',
            },
        )
        assert result == 'Hello Alice, your Poem A, Poem B are in The Review.'

    def test_missing_placeholder_preserved(self):
        result = render_template('Hello {{unknown}}.', {})
        assert result == 'Hello {{unknown}}.'

    def test_empty_template(self):
        result = render_template('', {'writer_name': 'Alice'})
        assert result == ''


@pytest.mark.django_db
class TestBuildTemplateContext:
    def test_context_has_expected_keys(self):
        submission = SubmissionFactory()
        PieceFactory(submission=submission, title='Poem One')
        PieceFactory(submission=submission, title='Poem Two')

        context = build_template_context(submission)
        assert 'writer_name' in context
        assert 'piece_names' in context
        assert 'Poem One' in context['piece_names']
        assert 'Poem Two' in context['piece_names']
        assert 'journal_name' in context


@pytest.mark.django_db
class TestSendNotificationEmail:
    @patch('apps.notifications.services.send_mail')
    def test_sends_email_and_logs(self, mock_send_mail):
        template = EmailTemplateFactory()
        submission = SubmissionFactory(
            submission_window__journal=template.journal,
        )
        PieceFactory(submission=submission, title='My Poem')

        sent = send_notification_email(template, submission)

        mock_send_mail.assert_called_once()
        assert sent.recipient_email == submission.writer.email
        assert 'My Poem' in sent.body
