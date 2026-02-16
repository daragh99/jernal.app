from django.db.models import Count

from apps.submissions.models import Submission


VALID_STATUS_TRANSITIONS = {
    'received': ['under_consideration', 'rejected'],
    'under_consideration': ['reviewed', 'rejected'],
    'reviewed': ['accepted', 'rejected'],
    'accepted': [],
    'rejected': [],
}


def assign_editor(submission):
    """Assign an editor to a submission based on the window's assignment strategy."""
    window = submission.submission_window
    journal = window.journal
    strategy = window.assignment_strategy

    if strategy == 'manual':
        return

    editors = list(journal.editors.all()) + [journal.admin_editor]
    if not editors:
        return

    if strategy == 'all':
        # For 'all', assign to admin_editor (all editors will see it)
        submission.assigned_editor = journal.admin_editor
        submission.save(update_fields=['assigned_editor'])
        return

    # Round-robin: assign to editor with fewest active assignments for this journal
    editor_ids = [e.pk for e in editors]
    assignment_counts = dict(
        Submission.objects.filter(
            assigned_editor_id__in=editor_ids,
            submission_window__journal=journal,
        )
        .values_list('assigned_editor_id')
        .annotate(count=Count('id'))
        .values_list('assigned_editor_id', 'count')
    )

    least_busy = min(editors, key=lambda e: assignment_counts.get(e.pk, 0))
    submission.assigned_editor = least_busy
    submission.save(update_fields=['assigned_editor'])


def transition_status(submission, new_status):
    """Transition a submission to a new status if the transition is valid."""
    allowed = VALID_STATUS_TRANSITIONS.get(submission.status, [])
    if new_status not in allowed:
        raise ValueError(
            f"Cannot transition from '{submission.status}' to '{new_status}'. "
            f"Allowed: {allowed}"
        )
    submission.status = new_status
    submission.save(update_fields=['status'])
    return submission
