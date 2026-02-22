from django.contrib.auth.models import User
from rest_framework import serializers

PASSWORD_MIN = 8
PASSWORD_MAX = 64
USERNAME_MIN = 3
USERNAME_MAX = 150

class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["username", "email", "password"]
        extra_kwargs = {"password": {"write_only": True}}

    def validate_password(self, value):
        if len(value) < PASSWORD_MIN or len(value) > PASSWORD_MAX:
                raise serializers.ValidationError(
                    f"Password must be {PASSWORD_MIN}-{PASSWORD_MAX} characters."
                )
        if not any(char in "!@#$%^&*()_+-=[]{}|;:,.<>?" for char in value):
                raise serializers.ValidationError("Password must contain at least one special character.")
        return value

    def validate_username(self, value):
        if len(value) < USERNAME_MIN or len(value) > USERNAME_MAX:
             raise serializers.ValidationError(
                f"Username must be {USERNAME_MIN}-{USERNAME_MAX} characters."
            )
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists")
        return value

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
        )