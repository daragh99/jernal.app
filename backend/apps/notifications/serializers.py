from rest_framework import serializers

from apps.notifications.models import EmailTemplate, SentEmail


class EmailTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmailTemplate
        fields = (
            'id', 'journal', 'submission_window', 'template_type',
            'subject', 'body', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')


class SentEmailSerializer(serializers.ModelSerializer):
    class Meta:
        model = SentEmail
        fields = ('id', 'submission', 'template', 'recipient_email', 'subject', 'body', 'sent_at')
        read_only_fields = fields
