from rest_framework.routers import DefaultRouter

from apps.notifications.views import EmailTemplateViewSet, SentEmailViewSet

router = DefaultRouter()
router.register('templates', EmailTemplateViewSet, basename='emailtemplate')
router.register('sent', SentEmailViewSet, basename='sentemail')

urlpatterns = router.urls
