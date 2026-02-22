from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    UserMeView, SecurityOverviewView, AuditLogListView, SessionListView,
    RevokeSessionView, RevokeAllSessionsView, MFAEnableView, MFADisableView,
    UsageView, IntegrationsView, BillingView, LoginStatsView, SessionStatsView,
    NotificationsView
)
from .auth_views import CustomTokenObtainPair
from authapp.views import ChangePasswordView

urlpatterns = [
    # Auth
    path('token/', CustomTokenObtainPair.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # APIs
    path('billing/', BillingView.as_view(), name='billing'),
    path('me/', UserMeView.as_view(), name='user_me'),
    path('security/overview/', SecurityOverviewView.as_view(), name='security_overview'),
    path('security/usage/', UsageView.as_view(), name='security_usage'),
    path('security/integrations/', IntegrationsView.as_view(), name='security_integrations'),
    path('security/logs/', AuditLogListView.as_view(), name='security_logs'),
    path('security/notifications/', NotificationsView.as_view(), name='security_notifications'),
    path('security/sessions/', SessionListView.as_view(), name='security_sessions'),
    path('security/sessions/revoke/', RevokeSessionView.as_view(), name='security_revoke_session'),
    path('security/sessions/revoke-all/', RevokeAllSessionsView.as_view(), name='security_revoke_all'),
    path('security/login-stats/', LoginStatsView.as_view(), name='security_login_stats'),
    path('security/session-stats/', SessionStatsView.as_view(), name='security_session_stats'),
    path('security/mfa/enable/', MFAEnableView.as_view(), name='mfa_enable'),
    path('security/mfa/disable/', MFADisableView.as_view(), name='mfa_disable'),
    path('security/password/change/', ChangePasswordView.as_view(), name='security_password_change'),
]
