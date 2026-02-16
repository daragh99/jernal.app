import re

from django.core.mail import send_mail
from django.conf import settings

from apps.notifications.models import SentEmail


def render_template(template_body, context):
    """Replace {{placeholder}} tokens in template body with context values."""
    def replacer(match):
        key = match.group(1).strip()
        return str(context.get(key, match.group(0)))
    return re.sub(r'\{\{(\w+)\}\}', replacer, template_body)


def build_template_context(submission):
    """Build a context dict from a submission for template rendering."""
    piece_names = ', '.join(p.title for p in submission.pieces.all())
    return {
        'writer_name': submission.writer.get_full_name() or submission.writer.username,
        'piece_names': piece_names,
        'journal_name': submission.submission_window.journal.name,
        'submission_status': submission.get_status_display(),
    }


def send_notification_email(template, submission):
    """Render a template for a submission, send the email, and log it."""
    context = build_template_context(submission)
    subject = render_template(template.subject, context)
    body = render_template(template.body, context)
    recipient = submission.writer.email

    send_mail(
        subject=subject,
        message=body,
        from_email=settings.DEFAULT_FROM_EMAIL if hasattr(settings, 'DEFAULT_FROM_EMAIL') else None,
        recipient_list=[recipient],
        fail_silently=False,
    )

    return SentEmail.objects.create(
        submission=submission,
        template=template,
        recipient_email=recipient,
        subject=subject,
        body=body,
    )
