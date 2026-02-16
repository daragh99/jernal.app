import pytest
from rest_framework.test import APIClient

from tests.factories import EditorFactory, PieceFactory, ReviewFactory, UserFactory


@pytest.mark.django_db
class TestReviewAPI:
    def setup_method(self):
        self.client = APIClient()
        self.editor = EditorFactory()
        self.piece = PieceFactory()

    def test_editor_can_create_review(self):
        self.client.force_authenticate(self.editor)
        response = self.client.post('/api/reviews/', {
            'piece': self.piece.id,
            'score': 2,
            'notes': 'Excellent work.',
        })
        assert response.status_code == 201
        assert response.data['score'] == 2
        assert response.data['editor']['id'] == self.editor.id

    def test_writer_cannot_create_review(self):
        writer = UserFactory(user_type='writer')
        self.client.force_authenticate(writer)
        response = self.client.post('/api/reviews/', {
            'piece': self.piece.id,
            'score': 1,
        })
        assert response.status_code == 403

    def test_unique_constraint(self):
        self.client.force_authenticate(self.editor)
        self.client.post('/api/reviews/', {
            'piece': self.piece.id,
            'score': 1,
        })
        response = self.client.post('/api/reviews/', {
            'piece': self.piece.id,
            'score': 2,
        })
        assert response.status_code == 400

    def test_editor_can_list_own_reviews(self):
        ReviewFactory(editor=self.editor)
        other_editor = EditorFactory()
        ReviewFactory(editor=other_editor)

        self.client.force_authenticate(self.editor)
        response = self.client.get('/api/reviews/')
        assert response.status_code == 200
        assert response.data['count'] == 1
