from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.utils import timezone
from datetime import timedelta
from .models import FailedLoginAttempt, UserSession
from .utils import get_client_ip, get_user_agent, log_event, hash_refresh_token
from rest_framework.exceptions import AuthenticationFailed

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        request = self.context.get('request')
        ip_address = get_client_ip(request)
        username = attrs.get('username')

        # Check lockout
        try:
            attempt = FailedLoginAttempt.objects.get(identifier=username, ip_address=ip_address)
            if attempt.lock_until and attempt.lock_until > timezone.now():
                raise AuthenticationFailed('Account locked due to too many failed attempts. Try again later.')
        except FailedLoginAttempt.DoesNotExist:
            attempt = None

        try:
            data = super().validate(attrs)
            
            # Success
            if attempt:
                attempt.attempts = 0
                attempt.lock_until = None
                attempt.save()

            user = self.user
            log_event(user, 'login_success', request)
            
            # Save session
            UserSession.objects.create(
                user=user,
                refresh_token_hash=hash_refresh_token(data['refresh']),
                ip_address=ip_address,
                user_agent=get_user_agent(request)
            )
            return data

        except Exception as e:
            # Failed
            if not attempt:
                attempt = FailedLoginAttempt.objects.create(identifier=username, ip_address=ip_address)
            
            attempt.attempts += 1
            if attempt.attempts >= 5:
                attempt.lock_until = timezone.now() + timedelta(minutes=10)
                log_event(None, 'account_locked', request, status='FAILED')
            else:
                log_event(None, 'login_failed', request, status='FAILED')
            
            attempt.save()
            raise AuthenticationFailed('Invalid credentials')

class CustomTokenObtainPair(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
