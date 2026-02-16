from rest_framework.routers import DefaultRouter

from apps.journals.views import JournalViewSet

router = DefaultRouter()
router.register('', JournalViewSet, basename='journal')

urlpatterns = router.urls
