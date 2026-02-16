from django.utils import timezone
from rest_framework import serializers

from apps.accounts.serializers import UserSerializer
from apps.submissions.models import Piece, Submission, SubmissionWindow


class SubmissionWindowListSerializer(serializers.ModelSerializer):
    is_open = serializers.SerializerMethodField()

    class Meta:
        model = SubmissionWindow
        fields = (
            'id', 'journal', 'title', 'slug', 'opens_at', 'closes_at',
            'guidelines', 'max_pieces_per_submission', 'assignment_strategy',
            'is_active', 'is_open', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def get_is_open(self, obj):
        now = timezone.now()
        return obj.is_active and obj.opens_at <= now <= obj.closes_at


class SubmissionWindowDetailSerializer(serializers.ModelSerializer):
    is_open = serializers.SerializerMethodField()

    class Meta:
        model = SubmissionWindow
        fields = (
            'id', 'journal', 'title', 'slug', 'opens_at', 'closes_at',
            'guidelines', 'terms_and_conditions', 'max_pieces_per_submission',
            'assignment_strategy', 'form_schema', 'is_active', 'is_open',
            'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def get_is_open(self, obj):
        now = timezone.now()
        return obj.is_active and obj.opens_at <= now <= obj.closes_at


class PieceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Piece
        fields = ('id', 'title', 'piece_type', 'order')
        read_only_fields = ('id',)


class SubmissionCreateSerializer(serializers.ModelSerializer):
    pieces = PieceSerializer(many=True)

    class Meta:
        model = Submission
        fields = (
            'id', 'submission_window', 'cover_letter', 'author_bio',
            'document', 'form_data', 'pieces',
        )
        read_only_fields = ('id',)

    def validate(self, attrs):
        window = attrs['submission_window']
        now = timezone.now()
        if not (window.is_active and window.opens_at <= now <= window.closes_at):
            raise serializers.ValidationError('This submission window is not currently open.')

        pieces = attrs.get('pieces', [])
        if len(pieces) > window.max_pieces_per_submission:
            raise serializers.ValidationError(
                f'Maximum {window.max_pieces_per_submission} pieces allowed per submission.'
            )
        if len(pieces) == 0:
            raise serializers.ValidationError('At least one piece is required.')
        return attrs

    def create(self, validated_data):
        pieces_data = validated_data.pop('pieces')
        submission = Submission.objects.create(**validated_data)
        for i, piece_data in enumerate(pieces_data):
            piece_data.setdefault('order', i)
            Piece.objects.create(submission=submission, **piece_data)

        from apps.submissions.services import assign_editor
        assign_editor(submission)
        return submission


class SubmissionListSerializer(serializers.ModelSerializer):
    writer = UserSerializer(read_only=True)
    assigned_editor = UserSerializer(read_only=True)
    pieces = PieceSerializer(many=True, read_only=True)
    journal_name = serializers.CharField(source='submission_window.journal.name', read_only=True)
    window_title = serializers.CharField(source='submission_window.title', read_only=True)

    class Meta:
        model = Submission
        fields = (
            'id', 'submission_window', 'journal_name', 'window_title',
            'writer', 'status', 'assigned_editor', 'pieces',
            'on_longlist', 'on_finallist', 'created_at', 'updated_at',
        )


class SubmissionDetailSerializer(serializers.ModelSerializer):
    writer = UserSerializer(read_only=True)
    assigned_editor = UserSerializer(read_only=True)
    pieces = PieceSerializer(many=True, read_only=True)
    journal_name = serializers.CharField(source='submission_window.journal.name', read_only=True)
    window_title = serializers.CharField(source='submission_window.title', read_only=True)

    class Meta:
        model = Submission
        fields = (
            'id', 'submission_window', 'journal_name', 'window_title',
            'writer', 'status', 'cover_letter', 'author_bio', 'document',
            'form_data', 'assigned_editor', 'pieces',
            'on_longlist', 'on_finallist', 'created_at', 'updated_at',
        )
        read_only_fields = (
            'id', 'submission_window', 'writer', 'created_at', 'updated_at',
        )
