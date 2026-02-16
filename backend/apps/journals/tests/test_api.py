import pytest
from rest_framework.test import APIClient

from tests.factories import EditorFactory, JournalFactory, UserFactory


@pytest.mark.django_db
class TestJournalAPI:
    def setup_method(self):
        self.client = APIClient()

    def test_public_can_list_journals(self):
        JournalFactory()
        response = self.client.get('/api/journals/')
        assert response.status_code == 200
        assert response.data['count'] == 1

    def test_public_can_retrieve_journal(self):
        journal = JournalFactory()
        response = self.client.get(f'/api/journals/{journal.slug}/')
        assert response.status_code == 200
        assert response.data['name'] == journal.name

    def test_authenticated_editor_can_create_journal(self):
        editor = EditorFactory()
        self.client.force_authenticate(editor)
        response = self.client.post('/api/journals/', {
            'name': 'New Journal',
            'slug': 'new-journal',
            'description': 'A test journal.',
        })
        assert response.status_code == 201
        assert response.data['admin_editor']['id'] == editor.id

    def test_non_admin_cannot_update_journal(self):
        journal = JournalFactory()
        other_editor = EditorFactory()
        self.client.force_authenticate(other_editor)
        response = self.client.patch(
            f'/api/journals/{journal.slug}/',
            {'name': 'Hacked Name'},
        )
        assert response.status_code == 403

    def test_admin_can_update_journal(self):
        editor = EditorFactory()
        journal = JournalFactory(admin_editor=editor)
        self.client.force_authenticate(editor)
        response = self.client.patch(
            f'/api/journals/{journal.slug}/',
            {'name': 'Updated Name'},
        )
        assert response.status_code == 200
        assert response.data['name'] == 'Updated Name'

    def test_search_journals(self):
        JournalFactory(name='Poetry Review')
        JournalFactory(name='Fiction Quarterly')
        response = self.client.get('/api/journals/', {'search': 'Poetry'})
        assert response.status_code == 200
        assert response.data['count'] == 1
