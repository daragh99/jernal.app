from django.contrib import admin

from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('piece', 'editor', 'score', 'created_at')
    list_filter = ('score',)
    search_fields = ('piece__title', 'editor__username')
