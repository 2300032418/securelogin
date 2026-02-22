import hashlib

def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        return x_forwarded_for.split(',')[0]
    return request.META.get('REMOTE_ADDR')

def get_user_agent(request):
    return request.META.get('HTTP_USER_AGENT', '')

def hash_refresh_token(token_string):
    return hashlib.sha256(token_string.encode('utf-8')).hexdigest()

def log_event(user, event_type, request, status='SUCCESS'):
    from .models import AuditLog
    AuditLog.objects.create(
        user=user,
        event_type=event_type,
        ip_address=get_client_ip(request),
        user_agent=get_user_agent(request),
        status=status
    )
