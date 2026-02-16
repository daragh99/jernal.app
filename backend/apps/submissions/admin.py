from django.contrib import admin

from .models import Piece, Submission, SubmissionWindow


class PieceInline(admin.TabularInline):
    model = Piece
    extra = 1


@admin.register(SubmissionWindow)
class SubmissionWindowAdmin(admin.ModelAdmin):
    list_display = ('title', 'journal', 'opens_at', 'closes_at', 'is_active')
    list_filter = ('is_active', 'journal')
    search_fields = ('title',)
    prepopulated_fields = {'slug': ('title',)}


@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    list_display = ('writer', 'submission_window', 'status', 'on_longlist', 'on_finallist', 'created_at')
    list_filter = ('status', 'on_longlist', 'on_finallist')
    search_fields = ('writer__username', 'writer__email')
    inlines = [PieceInline]


@admin.register(Piece)
class PieceAdmin(admin.ModelAdmin):
    list_display = ('title', 'submission', 'piece_type', 'order')
    list_filter = ('piece_type',)
    search_fields = ('title',)
