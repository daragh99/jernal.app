from django.conf import settings
from django.db import models


class Journal(models.Model):
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    website = models.URLField(blank=True)
    logo = models.ImageField(upload_to='journals/', blank=True, null=True)
    admin_editor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='administered_journals',
    )
    editors = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name='journals',
        blank=True,
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name
