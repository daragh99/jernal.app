from rest_framework import serializers

from apps.accounts.serializers import UserSerializer
from apps.reviews.models import Review


class ReviewSerializer(serializers.ModelSerializer):
    editor = UserSerializer(read_only=True)

    class Meta:
        model = Review
        fields = ('id', 'piece', 'editor', 'score', 'notes', 'created_at', 'updated_at')
        read_only_fields = ('id', 'editor', 'created_at', 'updated_at')
