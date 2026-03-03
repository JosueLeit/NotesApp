from django.urls import path

from .views import (
    CategoryListAPIView,
    CsrfCookieAPIView,
    LoginAPIView,
    LogoutAPIView,
    MeAPIView,
    NoteCreateAPIView,
    NoteDetailAPIView,
    NoteListAPIView,
    NotesCountAPIView,
    SignupAPIView,
)

urlpatterns = [
    path('auth/signup', SignupAPIView.as_view()),
    path('auth/login', LoginAPIView.as_view()),
    path('auth/logout', LogoutAPIView.as_view()),
    path('auth/csrf', CsrfCookieAPIView.as_view()),
    path('auth/me', MeAPIView.as_view()),

    path('categories', CategoryListAPIView.as_view()),
    
    path('notes', NoteListAPIView.as_view()),
    path('notes/new', NoteCreateAPIView.as_view()),
    path('notes/count', NotesCountAPIView.as_view()),
    path('notes/<int:pk>', NoteDetailAPIView.as_view()),
]