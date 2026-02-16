import factory
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta

from apps.journals.models import Journal
from apps.submissions.models import Piece, Submission, SubmissionWindow
from apps.reviews.models import Review
from apps.notifications.models import EmailTemplate

User = get_user_model()


class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User

    username = factory.Sequence(lambda n: f'user{n}')
    email = factory.LazyAttribute(lambda o: f'{o.username}@example.com')
    password = factory.PostGenerationMethodCall('set_password', 'testpass123')
    user_type = 'writer'


class EditorFactory(UserFactory):
    user_type = 'editor'
    username = factory.Sequence(lambda n: f'editor{n}')


class JournalFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Journal

    name = factory.Sequence(lambda n: f'Journal {n}')
    slug = factory.Sequence(lambda n: f'journal-{n}')
    description = factory.Faker('paragraph')
    admin_editor = factory.SubFactory(EditorFactory)


class SubmissionWindowFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = SubmissionWindow

    journal = factory.SubFactory(JournalFactory)
    title = factory.Sequence(lambda n: f'Window {n}')
    slug = factory.Sequence(lambda n: f'window-{n}')
    opens_at = factory.LazyFunction(lambda: timezone.now() - timedelta(days=1))
    closes_at = factory.LazyFunction(lambda: timezone.now() + timedelta(days=30))
    guidelines = 'Submit your best work.'
    terms_and_conditions = 'Standard terms apply.'


class SubmissionFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Submission

    submission_window = factory.SubFactory(SubmissionWindowFactory)
    writer = factory.SubFactory(UserFactory)
    cover_letter = 'My cover letter.'
    author_bio = 'A short bio.'
    document = factory.django.FileField(filename='submission.pdf')


class PieceFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Piece

    submission = factory.SubFactory(SubmissionFactory)
    title = factory.Sequence(lambda n: f'Piece {n}')
    piece_type = 'poetry'
    order = factory.Sequence(lambda n: n)


class ReviewFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Review

    piece = factory.SubFactory(PieceFactory)
    editor = factory.SubFactory(EditorFactory)
    score = 1
    notes = 'Interesting work.'


class EmailTemplateFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = EmailTemplate

    journal = factory.SubFactory(JournalFactory)
    template_type = 'acceptance'
    subject = 'Congratulations, {{writer_name}}!'
    body = 'Dear {{writer_name}}, your pieces ({{piece_names}}) have been accepted by {{journal_name}}.'
