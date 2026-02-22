from rest_framework import serializers
from django.contrib.auth.models import User
from .models import AuditLog, UserSession, MFASetting

class UserMeSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'last_login', 'is_staff']

class AuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditLog
        fields = '__all__'

class SessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserSession
        fields = ['id', 'ip_address', 'user_agent', 'created_at', 'last_seen', 'revoked']

class MFASettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = MFASetting
        fields = ['enabled']
