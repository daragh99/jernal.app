from django.db import models
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.submissions.models import Submission, SubmissionWindow
from apps.submissions.permissions import IsSubmissionWindowJournalEditor
from apps.submissions.serializers import (
    SubmissionCreateSerializer,
    SubmissionDetailSerializer,
    SubmissionListSerializer,
    SubmissionWindowDetailSerializer,
    SubmissionWindowListSerializer,
)
from apps.submissions.services import transition_status


class SubmissionWindowViewSet(viewsets.ModelViewSet):
    queryset = SubmissionWindow.objects.select_related('journal').all()
    lookup_field = 'slug'
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['journal__slug', 'is_active']

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsSubmissionWindowJournalEditor()]

    def get_serializer_class(self):
        if self.action == 'list':
            return SubmissionWindowListSerializer
        return SubmissionWindowDetailSerializer


class SubmissionViewSet(viewsets.ModelViewSet):
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'submission_window', 'on_longlist', 'on_finallist']
    http_method_names = ['get', 'post', 'patch', 'head', 'options']

    def get_queryset(self):
        user = self.request.user
        qs = Submission.objects.select_related(
            'writer', 'assigned_editor', 'submission_window__journal',
        ).prefetch_related('pieces')

        if user.user_type == 'writer':
            return qs.filter(writer=user)
        elif user.user_type in ('editor', 'admin'):
            # Editors see submissions for journals they manage
            from apps.journals.models import Journal
            journal_ids = Journal.objects.filter(
                models.Q(admin_editor=user) | models.Q(editors=user)
            ).values_list('id', flat=True)
            return qs.filter(submission_window__journal_id__in=journal_ids)
        return qs.none()

    def get_serializer_class(self):
        if self.action == 'create':
            return SubmissionCreateSerializer
        if self.action == 'list':
            return SubmissionListSerializer
        return SubmissionDetailSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(writer=self.request.user)

    @action(detail=True, methods=['post'], url_path='transition')
    def transition(self, request, pk=None):
        submission = self.get_object()
        new_status = request.data.get('status')
        if not new_status:
            return Response(
                {'detail': 'status field is required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            transition_status(submission, new_status)
        except ValueError as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(SubmissionDetailSerializer(submission).data)

    @action(detail=True, methods=['post'], url_path='toggle-longlist')
    def toggle_longlist(self, request, pk=None):
        submission = self.get_object()
        submission.on_longlist = not submission.on_longlist
        submission.save(update_fields=['on_longlist'])
        return Response(SubmissionDetailSerializer(submission).data)

    @action(detail=True, methods=['post'], url_path='toggle-finallist')
    def toggle_finallist(self, request, pk=None):
        submission = self.get_object()
        submission.on_finallist = not submission.on_finallist
        submission.save(update_fields=['on_finallist'])
        return Response(SubmissionDetailSerializer(submission).data)
