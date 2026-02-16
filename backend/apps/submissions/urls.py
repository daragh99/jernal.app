from rest_framework.routers import DefaultRouter

from apps.submissions.views import SubmissionViewSet, SubmissionWindowViewSet

router = DefaultRouter()
router.register('windows', SubmissionWindowViewSet, basename='submissionwindow')
router.register('', SubmissionViewSet, basename='submission')

urlpatterns = router.urls
