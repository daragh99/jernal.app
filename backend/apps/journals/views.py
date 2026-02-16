from rest_framework import viewsets, permissions
from rest_framework.filters import SearchFilter

from apps.journals.models import Journal
from apps.journals.permissions import IsJournalAdminOrReadOnly
from apps.journals.serializers import JournalListSerializer, JournalDetailSerializer


class JournalViewSet(viewsets.ModelViewSet):
    queryset = Journal.objects.select_related('admin_editor').all()
    lookup_field = 'slug'
    filter_backends = [SearchFilter]
    search_fields = ['name', 'description']

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        if self.action == 'create':
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsJournalAdminOrReadOnly()]

    def get_serializer_class(self):
        if self.action == 'list':
            return JournalListSerializer
        return JournalDetailSerializer

    def perform_create(self, serializer):
        serializer.save(admin_editor=self.request.user)
