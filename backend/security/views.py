from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django.db.models import Count
from django.db.models.functions import TruncDate
from datetime import timedelta
from .models import AuditLog, UserSession, MFASetting, FailedLoginAttempt
from .serializers import UserMeSerializer, AuditLogSerializer, SessionSerializer
from .utils import get_client_ip

class UserMeView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        return Response(UserMeSerializer(request.user).data)

class SecurityOverviewView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        user = request.user
        mfa, _ = MFASetting.objects.get_or_create(user=user)
        sessions_count = UserSession.objects.filter(user=user, revoked=False).count()
        
        ip_address = get_client_ip(request)
        try:
            attempt = FailedLoginAttempt.objects.get(identifier=user.username, ip_address=ip_address)
            failed = attempt.attempts
            locked = attempt.lock_until
        except FailedLoginAttempt.DoesNotExist:
            failed = 0
            locked = None

        score = 50
        if mfa.enabled: score += 30
        if user.last_login: score += 20

        return Response({
            "username": user.username,
            "last_login": user.last_login,
            "jwt_status": "VALID",
            "mfa_enabled": mfa.enabled,
            "failed_attempts": failed,
            "locked_until": locked,
            "active_sessions_count": sessions_count,
            "security_score": score
        })

class AuditLogListView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        logs = AuditLog.objects.filter(user=request.user).order_by('-created_at')[:50]
        return Response(AuditLogSerializer(logs, many=True).data)

class SessionListView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        sessions = UserSession.objects.filter(user=request.user, revoked=False).order_by('-last_seen')
        return Response(SessionSerializer(sessions, many=True).data)

class RevokeSessionView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        session_id = request.data.get('id')
        UserSession.objects.filter(id=session_id, user=request.user).update(revoked=True)
        return Response({"status": "revoked"})

class RevokeAllSessionsView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        UserSession.objects.filter(user=request.user).update(revoked=True)
        return Response({"status": "all sessions revoked"})

class MFAEnableView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        mfa, _ = MFASetting.objects.get_or_create(user=request.user)
        mfa.enabled = True
        mfa.save()
        return Response({"status": "enabled"})

class MFADisableView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        mfa, _ = MFASetting.objects.get_or_create(user=request.user)
        mfa.enabled = False
        mfa.save()
        return Response({"status": "disabled"})

class UsageView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        total_logins = AuditLog.objects.filter(event_type='login_success').count()
        total_failed_attempts = AuditLog.objects.filter(event_type='login_failed').count()
        active_sessions = UserSession.objects.filter(revoked=False).count()
        mfa_enabled_users = MFASetting.objects.filter(enabled=True).count()
        
        return Response({
            "total_logins": total_logins,
            "total_failed_attempts": total_failed_attempts,
            "active_sessions": active_sessions,
            "mfa_enabled_users": mfa_enabled_users
        })

class IntegrationsView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        user = request.user
        mfa, _ = MFASetting.objects.get_or_create(user=user)
        
        ip_address = get_client_ip(request)
        lockout_status = False
        try:
            attempt = FailedLoginAttempt.objects.get(identifier=user.username, ip_address=ip_address)
            if attempt.lock_until and attempt.lock_until > timezone.now():
                lockout_status = True
        except FailedLoginAttempt.DoesNotExist:
            pass

        return Response({
            "jwt_status": "VALID",
            "mfa_status": mfa.enabled,
            "lockout_status": lockout_status
        })

class BillingView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        return Response({
            "plan": "Pro",
            "price": "₹999/month",
            "renewal_date": "2026-03-15",
            "payment_status": "Active"
        })

class LoginStatsView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        days = int(request.query_params.get('days', 7))
        end_date = timezone.now()
        start_date = end_date - timedelta(days=days-1) # get inclusive 'days' count
        
        # Group by date and sum
        logs = AuditLog.objects.filter(
            event_type__in=['login_success', 'login_failed'],
            created_at__date__gte=start_date.date()
        ).annotate(date=TruncDate('created_at')).values('date', 'event_type').annotate(count=Count('id'))
        
        stats_dict = {}
        # Prepopulate with 0s to ensure consistent graph plotting
        for d in range(days):
            date_str = (end_date - timedelta(days=days - 1 - d)).date().isoformat()
            stats_dict[date_str] = {"date": date_str, "success": 0, "failed": 0}
            
        for log in logs:
            date_str = log['date'].isoformat()
            if date_str in stats_dict:
                if log['event_type'] == 'login_success':
                    stats_dict[date_str]['success'] = log['count']
                elif log['event_type'] == 'login_failed':
                    stats_dict[date_str]['failed'] = log['count']
                    
        result = sorted(stats_dict.values(), key=lambda x: x['date'])
        return Response(result)

class SessionStatsView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        active = UserSession.objects.filter(revoked=False).count()
        revoked = UserSession.objects.filter(revoked=True).count()
        
        return Response({
            "active": active,
            "revoked": revoked
        })

class NotificationsView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        logs = AuditLog.objects.filter(user=request.user).order_by('-created_at')[:10]
        
        data = []
        for log in logs:
            msg = f"Security event: {log.event_type}"
            if log.event_type == 'login_success':
                msg = f"New login from {log.ip_address}"
            elif log.event_type == 'login_failed':
                msg = f"Failed login attempt from {log.ip_address}"
                
            data.append({
                "id": log.id,
                "type": "login_alert" if 'login' in log.event_type else "security_alert",
                "message": msg,
                "created_at": log.created_at.strftime("%Y-%m-%d %H:%M")
            })
            
        return Response(data)
