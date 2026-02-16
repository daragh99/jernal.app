from django.conf import settings
from django.db import models


class SubmissionWindow(models.Model):
    journal = models.ForeignKey(
        'journals.Journal',
        on_delete=models.CASCADE,
        related_name='submission_windows',
    )
    title = models.CharField(max_length=255)
    slug = models.SlugField()
    opens_at = models.DateTimeField()
    closes_at = models.DateTimeField()
    guidelines = models.TextField()
    terms_and_conditions = models.TextField()
    max_pieces_per_submission = models.IntegerField(default=3)
    assignment_strategy = models.CharField(
        max_length=20,
        default='round_robin',
        choices=[
            ('round_robin', 'Round Robin'),
            ('manual', 'Manual'),
            ('all', 'All Editors'),
        ],
    )
    form_schema = models.JSONField(default=dict, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['journal', 'slug']

    def __str__(self):
        return f"{self.journal.name} - {self.title}"


class Submission(models.Model):
    STATUS_CHOICES = [
        ('received', 'Received'),
        ('under_consideration', 'Under Consideration'),
        ('reviewed', 'Reviewed'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
    ]
    submission_window = models.ForeignKey(
        SubmissionWindow,
        on_delete=models.CASCADE,
        related_name='submissions',
    )
    writer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='submissions',
    )
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='received')
    form_data = models.JSONField(default=dict, blank=True)
    cover_letter = models.TextField(blank=True)
    author_bio = models.TextField(blank=True)
    document = models.FileField(upload_to='submissions/')
    assigned_editor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='assigned_submissions',
    )
    on_longlist = models.BooleanField(default=False)
    on_finallist = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Submission by {self.writer} to {self.submission_window}"


class Piece(models.Model):
    submission = models.ForeignKey(
        Submission,
        on_delete=models.CASCADE,
        related_name='pieces',
    )
    title = models.CharField(max_length=255)
    piece_type = models.CharField(max_length=20, blank=True)
    order = models.IntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return self.title
