from django.contrib import admin

from .models import EmailTemplate, SentEmail


@admin.register(EmailTemplate)
class EmailTemplateAdmin(admin.ModelAdmin):
    list_display = ('journal', 'template_type', 'subject', 'submission_window')
    list_filter = ('template_type', 'journal')
    search_fields = ('subject',)


@admin.register(SentEmail)
class SentEmailAdmin(admin.ModelAdmin):
    list_display = ('recipient_email', 'subject', 'sent_at', 'submission')
    list_filter = ('sent_at',)
    search_fields = ('recipient_email', 'subject')
    readonly_fields = ('sent_at',)
