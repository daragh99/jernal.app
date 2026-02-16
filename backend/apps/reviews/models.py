from django.conf import settings
from django.db import models


class Review(models.Model):
    SCORE_CHOICES = [
        (0, 'No'),
        (1, 'Maybe'),
        (2, 'Yes'),
    ]
    piece = models.ForeignKey(
        'submissions.Piece',
        on_delete=models.CASCADE,
        related_name='reviews',
    )
    editor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reviews',
    )
    score = models.IntegerField(choices=SCORE_CHOICES, default=0)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['piece', 'editor']

    def __str__(self):
        return f"Review by {self.editor} on {self.piece}"
