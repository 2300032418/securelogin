from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import RegisterSerializer, PASSWORD_MIN, PASSWORD_MAX
from .models import UserSession, AuditLog
import logging
import random
from django.core.mail import send_mail
from django.conf import settings
from django.utils.crypto import get_random_string
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from datetime import timedelta

logger = logging.getLogger(__name__)

def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip or "Unknown IP"

def get_client_device(request):
    # Parse simple device info from User-Agent
    return request.META.get('HTTP_USER_AGENT', 'Unknown Device')

class RegisterView(APIView):
    authentication_classes = []
    def post(self, request):
        s = RegisterSerializer(data=request.data)
        if s.is_valid():
            s.save()
            return Response({"message": "Registered"}, status=201)
        return Response(s.errors, status=400)

from django.core.cache import cache

class LoginView(APIView):
    authentication_classes = []
    def post(self, request):
        username = request.data.get("username", "").strip()
        password = request.data.get("password", "")
        ip_address = get_client_ip(request)
        device = get_client_device(request)

        # Rate Limiting Logic (Module 2)
        lockout_key = f"lockout_{username}_{ip_address}"
        attempts_key = f"attempts_{username}_{ip_address}"
        
        if cache.get(lockout_key):
            return Response({"error": "Account locked. Try again in 10 minutes."}, status=429)

        # BVA check (same rule)
        if len(password) < PASSWORD_MIN or len(password) > PASSWORD_MAX:
             self.increment_attempts(username, ip_address, attempts_key, lockout_key)
             AuditLog.objects.create(user=None, action=f"Failed login attempt for {username} (BVA)", ip_address=ip_address)
             return Response({"error": "Invalid credentials"}, status=400)

        user = authenticate(username=username, password=password)
        if not user:
            self.increment_attempts(username, ip_address, attempts_key, lockout_key)
            AuditLog.objects.create(user=None, action=f"Failed login attempt for {username} (Invalid)", ip_address=ip_address)
            return Response({"error": "Invalid credentials"}, status=400)

        # Success: Reset attempts
        cache.delete(attempts_key)
        AuditLog.objects.create(user=user, action="Successful login", ip_address=ip_address)

        # Handle MFA
        profile = getattr(user, 'profile', None)
        if profile and profile.mfa_enabled:
            otp = str(random.randint(100000, 999999))
            cache.set(f"mfa_otp_{user.username}", otp, timeout=300) # 5 mins
            
            # Send Email (will print to console due to our EMAIL_BACKEND setting)
            send_mail(
                'Your SecureApp Login Code',
                f'Your verification code is: {otp}. It expires in 5 minutes.',
                settings.EMAIL_HOST_USER,
                [user.email],
                fail_silently=False,
            )
            return Response({"mfa_required": True, "username": user.username}, status=200)

        # No MFA, return tokens directly
        return self.get_tokens_for_user(user, device, ip_address)

    def get_tokens_for_user(self, user, device, ip_address):
        refresh = RefreshToken.for_user(user)
        UserSession.objects.create(
            user=user,
            refresh_token=str(refresh),
            device=device,
            ip_address=ip_address
        )
        
        # Don't return the refresh token in the body anymore
        response = Response({"access": str(refresh.access_token)}, status=200)
        
        # Set HttpOnly Cookie
        cookie_name = getattr(settings, 'SIMPLE_JWT', {}).get('AUTH_COOKIE', 'refresh_token')
        cookie_max_age = int(getattr(settings, 'SIMPLE_JWT', {}).get('REFRESH_TOKEN_LIFETIME', timedelta(days=7)).total_seconds())
        
        response.set_cookie(
            key=cookie_name,
            value=str(refresh),
            max_age=cookie_max_age,
            expires=cookie_max_age,
            secure=getattr(settings, 'SIMPLE_JWT', {}).get('AUTH_COOKIE_SECURE', False),
            httponly=getattr(settings, 'SIMPLE_JWT', {}).get('AUTH_COOKIE_HTTP_ONLY', True),
            samesite=getattr(settings, 'SIMPLE_JWT', {}).get('AUTH_COOKIE_SAMESITE', 'Lax'),
            path=getattr(settings, 'SIMPLE_JWT', {}).get('AUTH_COOKIE_PATH', '/')
        )
        return response

    def increment_attempts(self, username, ip_address, attempts_key, lockout_key):
        attempts = cache.get(attempts_key, 0) + 1
        cache.set(attempts_key, attempts, timeout=600) # 10 minutes track window
        logger.warning(f"Failed login attempt for username: '{username}' from IP: '{ip_address}'")
        
        if attempts >= 5:
            cache.set(lockout_key, True, timeout=600) # Lock for 10 minutes
            logger.warning(f"Account locked. username: '{username}' from IP: '{ip_address}'")

class UserMeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            "username": user.username,
            "email": user.email,
            "last_login": user.last_login
        })

class SecurityOverviewView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        profile = getattr(user, 'profile', None)
        mfa_enabled = profile.mfa_enabled if profile else False
        
        # Simplified scoring logic
        score = 65 
        if user.last_login:
            score += 10
        if mfa_enabled:
            score += 25
            
        return Response({
            "mfa_status": "Active" if mfa_enabled else "Disabled",
            "jwt_status": "Valid",
            "security_score": score
        })

class UserSessionsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        sessions = UserSession.objects.filter(user=request.user).order_by('-last_active')
        data = [
            {
                "id": session.id,
                "device": session.device,
                "ip_address": session.ip_address,
                "last_active": session.last_active,
                "created_at": session.created_at,
            }
            for session in sessions
        ]
        return Response(data, status=200)

class RevokeSessionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        session_id = request.data.get("session_id")
        revoke_all = request.data.get("revoke_all", False)
        
        if revoke_all:
            # Revoke all EXCEPT the current one? Wait, requirements say "Logout from all devices"
            # It might mean all devices, period, or all other devices. Let's just revoke all.
            # But the requirement usually implies revoking ALL tokens, which forces login everywhere.
            current_refresh = request.data.get("current_refresh")
            if current_refresh:
                UserSession.objects.filter(user=request.user).exclude(refresh_token=current_refresh).delete()
            else:
                UserSession.objects.filter(user=request.user).delete()
            return Response({"message": "All other sessions revoked"}, status=200)

        if not session_id:
             return Response({"error": "session_id required"}, status=400)
             
        try:
            session = UserSession.objects.get(id=session_id, user=request.user)
            # We could blacklist the token here if we are using simplejwt blacklist app
            # For now, just remove from DB tracking
            session.delete()
            return Response({"message": "Session revoked"}, status=200)
        except UserSession.DoesNotExist:
            return Response({"error": "Session not found"}, status=404)

class MFAEnableView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        enable = request.data.get("enable", True)
        profile = request.user.profile
        profile.mfa_enabled = enable
        profile.save()
        return Response({"message": f"MFA {'enabled' if enable else 'disabled'} successfully"})

class MFAVerifyView(APIView):
    authentication_classes = []
    def post(self, request):
        username = request.data.get("username", "")
        otp_attempt = request.data.get("otp", "")
        
        if not username or not otp_attempt:
            return Response({"error": "Username and OTP required"}, status=400)
            
        cached_otp = cache.get(f"mfa_otp_{username}")
        if not cached_otp:
            return Response({"error": "OTP expired or invalid"}, status=400)
            
        if str(cached_otp) != str(otp_attempt):
            return Response({"error": "Invalid OTP"}, status=400)
            
        # Success!
        cache.delete(f"mfa_otp_{username}")
        
        # We need the user to generate tokens
        try:
            from django.contrib.auth.models import User
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)
            
        # Use the same logic to generate tokens and session
        ip_address = get_client_ip(request)
        device = get_client_device(request)
        
        # Call the LoginView's get_tokens_for_user method to handle token generation and cookie setting
        login_view_instance = LoginView()
        return login_view_instance.get_tokens_for_user(user, device, ip_address)

class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        old_password = request.data.get("old_password")
        new_password = request.data.get("new_password")

        if not old_password or not new_password:
            return Response({"error": "Both old and new passwords are required."}, status=400)

        if not user.check_password(old_password):
            return Response({"error": "Wrong old password."}, status=400)

        # Basic strong password check matching BVA rules
        if len(new_password) < PASSWORD_MIN or len(new_password) > PASSWORD_MAX:
             return Response({"error": f"Password must be {PASSWORD_MIN}-{PASSWORD_MAX} characters."}, status=400)
        if not any(char in "!@#$%^&*()_+-=[]{}|;:,.<>?" for char in new_password):
             return Response({"error": "Password must contain at least one special character."}, status=400)

        user.set_password(new_password)
        user.save()
        
        # Invalidate all other sessions (security best practice)
        UserSession.objects.filter(user=user).delete()
        
        AuditLog.objects.create(user=user, action="Password changed successfully", ip_address=get_client_ip(request))
        
        return Response({"message": "Password changed successfully. Please log in again."})

class ForgotPasswordView(APIView):
    authentication_classes = []
    def post(self, request):
        email = request.data.get("email")
        if not email:
            return Response({"error": "Email is required"}, status=400)

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Prevent email enumeration by returning success anyway
            return Response({"message": "If this email is registered, a reset link has been sent."}, status=200)

        token = get_random_string(length=32)
        cache.set(f"pwd_reset_{email}", token, timeout=900) # 15 mins

        send_mail(
            'SecureApp Password Reset',
            f'Your password reset token is: {token}\nIt expires in 15 minutes.',
            settings.EMAIL_HOST_USER,
            [email],
            fail_silently=False,
        )
        return Response({"message": "If this email is registered, a reset link has been sent."}, status=200)

class ResetPasswordView(APIView):
    authentication_classes = []
    def post(self, request):
        email = request.data.get("email")
        token = request.data.get("token")
        new_password = request.data.get("new_password")

        if not email or not token or not new_password:
            return Response({"error": "Email, token, and new_password required"}, status=400)

        cached_token = cache.get(f"pwd_reset_{email}")
        if not cached_token or cached_token != token:
            return Response({"error": "Invalid or expired token"}, status=400)

        # Strong check
        if len(new_password) < PASSWORD_MIN or len(new_password) > PASSWORD_MAX:
             return Response({"error": f"Password must be {PASSWORD_MIN}-{PASSWORD_MAX} characters."}, status=400)
        if not any(char in "!@#$%^&*()_+-=[]{}|;:,.<>?" for char in new_password):
             return Response({"error": "Password must contain at least one special character."}, status=400)

        try:
            user = User.objects.get(email=email)
            user.set_password(new_password)
            user.save()
            cache.delete(f"pwd_reset_{email}")
            UserSession.objects.filter(user=user).delete() # invalidate old sessions
            return Response({"message": "Password reset successfully. You can now log in."})
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=400)

from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError

class CookieTokenRefreshView(TokenRefreshView):
    authentication_classes = []
    def post(self, request, *args, **kwargs):
        # Read the refresh token from the cookie instead of the request body
        cookie_name = getattr(settings, 'SIMPLE_JWT', {}).get('AUTH_COOKIE', 'refresh_token')
        refresh_token = request.COOKIES.get(cookie_name)
        
        if not refresh_token:
            return Response({"error": "No refresh token provided"}, status=401)
            
        request.data['refresh'] = refresh_token
        
        try:
            response = super().post(request, *args, **kwargs)
        except (InvalidToken, TokenError) as e:
            # If the token is bad, delete the cookie
            res = Response({"error": "Invalid token"}, status=401)
            res.delete_cookie(cookie_name)
            return res
            
        # Rotate the cookie with the new refresh token created by SimpleJWT
        new_refresh = response.data.get('refresh')
        if new_refresh:
            cookie_max_age = int(getattr(settings, 'SIMPLE_JWT', {}).get('REFRESH_TOKEN_LIFETIME', timedelta(days=7)).total_seconds())
            response.set_cookie(
                key=cookie_name,
                value=new_refresh,
                max_age=cookie_max_age,
                expires=cookie_max_age,
                secure=getattr(settings, 'SIMPLE_JWT', {}).get('AUTH_COOKIE_SECURE', False),
                httponly=getattr(settings, 'SIMPLE_JWT', {}).get('AUTH_COOKIE_HTTP_ONLY', True),
                samesite=getattr(settings, 'SIMPLE_JWT', {}).get('AUTH_COOKIE_SAMESITE', 'Lax'),
                path=getattr(settings, 'SIMPLE_JWT', {}).get('AUTH_COOKIE_PATH', '/')
            )
            # Remove the refresh token from the JSON body
            del response.data['refresh']
            
        return response

class LogoutView(APIView):
    # Depending on configuration, they may or may not be authenticated if the AT expired
    # but we want to clear the cookie regardless
    def post(self, request):
        response = Response({"message": "Successfully logged out."}, status=200)
        cookie_name = getattr(settings, 'SIMPLE_JWT', {}).get('AUTH_COOKIE', 'refresh_token')
        response.delete_cookie(cookie_name)
        
        # Optionally invalidate DB session if the old refresh token is passed or if we can track it
        refresh_token = request.COOKIES.get(cookie_name)
        if refresh_token:
            UserSession.objects.filter(refresh_token=refresh_token).delete()
            
        AuditLog.objects.create(user=request.user if request.user.is_authenticated else None, action="Successful logout", ip_address=get_client_ip(request))
            
        return Response({"message": "Successfully logged out."}, status=200)

class AuditLogsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Allow user to see their own logs, or if admin, see all logs (omitted for simplicity, but could be added)
        logs = AuditLog.objects.filter(user=request.user).order_by('-timestamp')[:50]
        data = [
            {
                "id": log.id,
                "action": log.action,
                "ip_address": log.ip_address,
                "timestamp": log.timestamp
            } for log in logs
        ]
        return Response(data)

class LockoutStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Fetching current failed login lockout status dynamically from cache based on username
        ip_address = get_client_ip(request)
        attempts_key = f"attempts_{request.user.username}_{ip_address}"
        lockout_key = f"lockout_{request.user.username}_{ip_address}"
        
        attempts = cache.get(attempts_key, 0)
        is_locked = cache.get(lockout_key, False)
        
        return Response({
            "failed_attempts": attempts,
            "is_locked": bool(is_locked)
        })

class AdminUsersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not getattr(request.user.profile, 'is_admin', False) and not request.user.is_staff:
            return Response({"error": "Admin access required"}, status=403)
            
        users = User.objects.all()
        data = [
            {
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "is_admin": getattr(u.profile, 'is_admin', False) if hasattr(u, 'profile') else False,
                "mfa_enabled": getattr(u.profile, 'mfa_enabled', False) if hasattr(u, 'profile') else False
            } for u in users
        ]
        return Response(data)