from __future__ import annotations

from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase, APIClient

from .models import Category, Note
from .services import ensure_default_categories


User = get_user_model()


class AuthFlowTests(APITestCase):
    def test_csrf_endpoint_sets_cookie(self):
        res = self.client.get("/api/auth/csrf")
        self.assertEqual(res.status_code, 200)
        # Django sets the cookie on the response
        self.assertIn("csrftoken", res.cookies)

    def test_signup_creates_user_and_logs_in(self):
        res = self.client.post(
            "/api/auth/signup",
            data={"email": "test@example.com", "password": "supersecret1"},
            format="json",
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["email"], "test@example.com")

        # Session should be active
        me = self.client.get("/api/auth/me")
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data["email"], "test@example.com")

        # Default categories should exist
        self.assertGreaterEqual(Category.objects.filter(user__email="test@example.com").count(), 3)

    def test_login_rejects_invalid_credentials(self):
        User.objects.create_user(username="a@b.com", email="a@b.com", password="pass12345")
        res = self.client.post(
            "/api/auth/login",
            data={"email": "a@b.com", "password": "wrong"},
            format="json",
        )
        self.assertEqual(res.status_code, 400)

    def test_logout_requires_auth(self):
        res = self.client.post("/api/auth/logout")
        self.assertEqual(res.status_code, 403)


class NotesApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="u@e.com", email="u@e.com", password="pass12345")
        self.client.login(username="u@e.com", password="pass12345")
        ensure_default_categories(user=self.user)

    def test_categories_returns_note_count(self):
        cat = Category.objects.get(user=self.user, name="Random Thoughts")
        Note.objects.create(user=self.user, category=cat, title="a", content="b")

        res = self.client.get("/api/categories")
        self.assertEqual(res.status_code, 200)
        self.assertTrue(any("note_count" in row for row in res.data))

        random_row = next(row for row in res.data if row["name"] == "Random Thoughts")
        self.assertEqual(random_row["note_count"], 1)

    def test_create_note_uses_default_category(self):
        res = self.client.post("/api/notes/new")
        self.assertEqual(res.status_code, 201)
        note_id = res.data["id"]
        note = Note.objects.get(id=note_id)
        self.assertEqual(note.user_id, self.user.id)
        self.assertEqual(note.category.name, "Random Thoughts")

    def test_notes_list_filter_by_category(self):
        random_cat = Category.objects.get(user=self.user, name="Random Thoughts")
        school_cat = Category.objects.get(user=self.user, name="School")

        Note.objects.create(user=self.user, category=random_cat, title="r1", content="")
        Note.objects.create(user=self.user, category=school_cat, title="s1", content="")

        res_all = self.client.get("/api/notes")
        self.assertEqual(res_all.status_code, 200)
        self.assertEqual(len(res_all.data), 2)

        res_school = self.client.get(f"/api/notes?category={school_cat.id}")
        self.assertEqual(res_school.status_code, 200)
        self.assertEqual(len(res_school.data), 1)
        self.assertEqual(res_school.data[0]["title"], "s1")

    def test_update_note_only_allows_owner(self):
        random_cat = Category.objects.get(user=self.user, name="Random Thoughts")
        note = Note.objects.create(user=self.user, category=random_cat, title="t", content="c")

        res = self.client.patch(f"/api/notes/{note.id}", data={"title": "updated"}, format="json")
        self.assertEqual(res.status_code, 200)
        note.refresh_from_db()
        self.assertEqual(note.title, "updated")

        other = User.objects.create_user(username="o@e.com", email="o@e.com", password="pass12345")
        other_client = APIClient()
        other_client.login(username="o@e.com", password="pass12345")
        res_other = other_client.patch(f"/api/notes/{note.id}", data={"title": "hacked"}, format="json")
        self.assertEqual(res_other.status_code, 404)

    def test_notes_count_endpoint(self):
        random_cat = Category.objects.get(user=self.user, name="Random Thoughts")
        Note.objects.create(user=self.user, category=random_cat, title="1", content="")
        Note.objects.create(user=self.user, category=random_cat, title="2", content="")

        res = self.client.get("/api/notes/count")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["total"], 2)
