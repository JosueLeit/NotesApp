from __future__ import annotations

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.views.decorators.csrf import ensure_csrf_cookie
from django.utils.decorators import method_decorator
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.generics import ListAPIView, RetrieveUpdateAPIView

from .models import Note
from .selectors import categories_with_note_counts, notes_for_user
from .serializers import AuthCredentialsSerializer, CategorySerializer, MeSerializer, NoteSerializer
from .services import ensure_default_categories, get_default_category

User = get_user_model()


class SignupAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        ser = AuthCredentialsSerializer(data=request.data)
        ser.is_valid(raise_exception=True)

        email = ser.validated_data["email"]
        password = ser.validated_data["password"]

        if User.objects.filter(email=email).exists():
            return Response({"error": "Email already exists"}, status=status.HTTP_400_BAD_REQUEST)

        # We keep Django's default User model and use email as username.
        user = User.objects.create_user(username=email, email=email, password=password)
        ensure_default_categories(user=user)

        login(request, user)
        return Response(MeSerializer(user).data, status=status.HTTP_201_CREATED)


class LoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        ser = AuthCredentialsSerializer(data=request.data)
        ser.is_valid(raise_exception=True)

        email = ser.validated_data["email"]
        password = ser.validated_data["password"]

        user = authenticate(request, username=email, password=password)
        if not user:
            return Response({"error": "Invalid credentials."}, status=status.HTTP_400_BAD_REQUEST)

        login(request, user)
        ensure_default_categories(user=user)
        return Response(MeSerializer(user).data, status=status.HTTP_200_OK)


@method_decorator(ensure_csrf_cookie, name="dispatch")
class CsrfCookieAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"detail": "CSRF cookie set"})


class LogoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        logout(request)
        return Response({"success": "User logged out successfully"}, status=status.HTTP_200_OK)


class MeAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(MeSerializer(request.user).data, status=status.HTTP_200_OK)


class NotesCountAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        total = Note.objects.filter(user=request.user).count()
        return Response({"total": total})


class CategoryListAPIView(ListAPIView):
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return categories_with_note_counts(user=self.request.user)


class NoteListAPIView(ListAPIView):
    serializer_class = NoteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        category_id = self.request.query_params.get("category")
        return notes_for_user(
            user=self.request.user,
            category_id=int(category_id) if category_id and str(category_id).isdigit() else None,
        )


class NoteCreateAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        ensure_default_categories(user=request.user)
        default_category = get_default_category(user=request.user)
        note = Note.objects.create(user=request.user, category=default_category, title="", content="")
        return Response(NoteSerializer(note).data, status=status.HTTP_201_CREATED)


class NoteDetailAPIView(RetrieveUpdateAPIView):
    serializer_class = NoteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return notes_for_user(user=self.request.user)
