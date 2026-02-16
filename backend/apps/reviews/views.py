from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import viewsets, permissions

from apps.reviews.models import Review
from apps.reviews.serializers import ReviewSerializer


class IsEditor(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.user_type in ('editor', 'admin')


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated, IsEditor]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['piece', 'piece__submission', 'score']

    def get_queryset(self):
        return Review.objects.select_related('editor', 'piece').filter(
            editor=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(editor=self.request.user)
