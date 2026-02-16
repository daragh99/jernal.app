from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    USER_TYPE_CHOICES = [
        ('writer', 'Writer'),
        ('editor', 'Editor'),
        ('admin', 'System Admin'),
    ]
    user_type = models.CharField(max_length=10, choices=USER_TYPE_CHOICES, default='writer')
    bio = models.TextField(blank=True)

    def __str__(self):
        return self.email or self.username
