from rest_framework import permissions


class IsJournalAdminOrReadOnly(permissions.BasePermission):
    """Only the journal's admin_editor can modify; others get read-only access."""

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.admin_editor == request.user


class IsJournalEditor(permissions.BasePermission):
    """User must be an editor (admin or member) of the journal."""

    def has_object_permission(self, request, view, obj):
        journal = getattr(obj, 'journal', obj)
        return (
            journal.admin_editor == request.user
            or journal.editors.filter(pk=request.user.pk).exists()
        )
