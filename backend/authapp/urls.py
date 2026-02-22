from django.urls import path
from .views import (
    RegisterView, LoginView, UserMeView, SecurityOverviewView, 
    UserSessionsView, RevokeSessionView, MFAEnableView, MFAVerifyView,
    ChangePasswordView, ForgotPasswordView, ResetPasswordView,
    CookieTokenRefreshView, LogoutView,
    AuditLogsView, LockoutStatusView, AdminUsersView
)

urlpatterns = [
    path("register/", RegisterView.as_view()),
    path("login/", LoginView.as_view()),
    path("logout/", LogoutView.as_view()),
    path("token/refresh/", CookieTokenRefreshView.as_view()),
    path("me/", UserMeView.as_view()),
    path("security/overview/", SecurityOverviewView.as_view()),
    path("sessions/", UserSessionsView.as_view()),
    path("sessions/revoke/", RevokeSessionView.as_view()),
    path("security/mfa/enable/", MFAEnableView.as_view()),
    path("security/mfa/verify/", MFAVerifyView.as_view()),
    path("password/change/", ChangePasswordView.as_view()),
    path("password/forgot/", ForgotPasswordView.as_view()),
    path("password/reset/", ResetPasswordView.as_view()),
    path("security/logs/", AuditLogsView.as_view()),
    path("security/lockout/", LockoutStatusView.as_view()),
    path("admin/users/", AdminUsersView.as_view()),
]