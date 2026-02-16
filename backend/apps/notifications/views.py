from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.notifications.models import EmailTemplate, SentEmail
from apps.notifications.serializers import EmailTemplateSerializer, SentEmailSerializer
from apps.notifications.services import send_notification_email
from apps.submissions.models import Submission


class IsEditor(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.user_type in ('editor', 'admin')


class EmailTemplateViewSet(viewsets.ModelViewSet):
    serializer_class = EmailTemplateSerializer
    permission_classes = [permissions.IsAuthenticated, IsEditor]

    def get_queryset(self):
        return EmailTemplate.objects.select_related('journal', 'submission_window').all()

    @action(detail=True, methods=['post'])
    def send(self, request, pk=None):
        template = self.get_object()
        submission_id = request.data.get('submission_id')
        if not submission_id:
            return Response(
                {'detail': 'submission_id is required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            submission = Submission.objects.select_related(
                'writer', 'submission_window__journal'
            ).prefetch_related('pieces').get(pk=submission_id)
        except Submission.DoesNotExist:
            return Response(
                {'detail': 'Submission not found.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        sent = send_notification_email(template, submission)
        return Response(SentEmailSerializer(sent).data, status=status.HTTP_201_CREATED)


class SentEmailViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = SentEmailSerializer
    permission_classes = [permissions.IsAuthenticated, IsEditor]

    def get_queryset(self):
        return SentEmail.objects.select_related('submission', 'template').all()
