from django.contrib import admin
from .models import AuditLog, FailedLoginAttempt, UserSession, MFASetting

admin.site.register(AuditLog)
admin.site.register(FailedLoginAttempt)
admin.site.register(UserSession)
admin.site.register(MFASetting)
