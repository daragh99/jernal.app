from django.conf import settings
from django.db import models


class EmailTemplate(models.Model):
    TEMPLATE_TYPES = [
        ('acceptance', 'Acceptance'),
        ('longlist', 'Long List'),
        ('rejection', 'Rejection'),
    ]
    journal = models.ForeignKey(
        'journals.Journal',
        on_delete=models.CASCADE,
        related_name='email_templates',
    )
    submission_window = models.ForeignKey(
        'submissions.SubmissionWindow',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='email_templates',
    )
    template_type = models.CharField(max_length=20, choices=TEMPLATE_TYPES)
    subject = models.CharField(max_length=255)
    body = models.TextField(
        help_text='Supports {{writer_name}}, {{piece_names}}, {{journal_name}} placeholders.'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.journal.name} - {self.template_type}"


class SentEmail(models.Model):
    submission = models.ForeignKey(
        'submissions.Submission',
        on_delete=models.CASCADE,
        related_name='sent_emails',
    )
    template = models.ForeignKey(
        EmailTemplate,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    recipient_email = models.EmailField()
    subject = models.CharField(max_length=255)
    body = models.TextField()
    sent_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Email to {self.recipient_email} at {self.sent_at}"
