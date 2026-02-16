from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'user_type', 'is_staff')
    list_filter = BaseUserAdmin.list_filter + ('user_type',)
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Profile', {'fields': ('user_type', 'bio')}),
    )
