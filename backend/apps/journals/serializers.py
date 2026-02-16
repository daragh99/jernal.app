from django.contrib.auth import get_user_model
from rest_framework import serializers

from apps.accounts.serializers import UserSerializer
from apps.journals.models import Journal

User = get_user_model()


class JournalListSerializer(serializers.ModelSerializer):
    admin_editor = UserSerializer(read_only=True)

    class Meta:
        model = Journal
        fields = (
            'id', 'name', 'slug', 'description', 'website', 'logo',
            'admin_editor', 'is_active', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'slug', 'created_at', 'updated_at')


class JournalDetailSerializer(serializers.ModelSerializer):
    admin_editor = UserSerializer(read_only=True)
    editors = UserSerializer(many=True, read_only=True)
    editor_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=User.objects.filter(user_type='editor'),
        write_only=True,
        required=False,
        source='editors',
    )

    class Meta:
        model = Journal
        fields = (
            'id', 'name', 'slug', 'description', 'website', 'logo',
            'admin_editor', 'editors', 'editor_ids',
            'is_active', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'slug', 'created_at', 'updated_at')
