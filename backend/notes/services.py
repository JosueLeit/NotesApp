from __future__ import annotations

from dataclasses import dataclass

from django.contrib.auth import get_user_model
from django.db import transaction

from .constants import DEFAULT_CATEGORIES, DEFAULT_CATEGORY_NAME
from .models import Category


User = get_user_model()


@dataclass(frozen=True)
class CategorySeed:
    name: str
    color: str


@transaction.atomic
def ensure_default_categories(*, user: User) -> None:
    """Idempotently create the default categories for a user."""
    for name, color in DEFAULT_CATEGORIES:
        Category.objects.get_or_create(user=user, name=name, defaults={"color": color})


def get_default_category(*, user: User) -> Category:
    """Return the default category used when creating new notes."""
    return Category.objects.get(user=user, name=DEFAULT_CATEGORY_NAME)
