from django.db.models import Count, QuerySet

from .models import Category, Note


def categories_with_note_counts(*, user) -> QuerySet[Category]:
    return (
        Category.objects.filter(user=user)
        .annotate(note_count=Count("notes"))
        .order_by("name")
    )


def notes_for_user(*, user, category_id: int | None = None) -> QuerySet[Note]:
    qs = Note.objects.filter(user=user).select_related("category")
    if category_id:
        qs = qs.filter(category_id=category_id)
    return qs
