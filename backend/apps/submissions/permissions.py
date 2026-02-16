from rest_framework import permissions


class IsSubmissionWriter(permissions.BasePermission):
    """The requesting user is the writer who created this submission."""

    def has_object_permission(self, request, view, obj):
        return obj.writer == request.user


class IsSubmissionWindowJournalEditor(permissions.BasePermission):
    """User is an editor of the journal that owns this submission window."""

    def has_object_permission(self, request, view, obj):
        # obj may be a SubmissionWindow or a Submission
        if hasattr(obj, 'journal'):
            journal = obj.journal
        elif hasattr(obj, 'submission_window'):
            journal = obj.submission_window.journal
        else:
            return False
        return (
            journal.admin_editor == request.user
            or journal.editors.filter(pk=request.user.pk).exists()
        )
