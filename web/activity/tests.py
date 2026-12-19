import re
from unittest.mock import patch
from uuid import uuid4

from django.contrib.auth import get_user_model
from django.test import Client, TestCase
from django.urls import reverse
from django.utils import timezone

from .models import AccessEvent, ViewerEvent


class PortalAccessTests(TestCase):
    def test_access_registration_and_revocation(self):
        user = get_user_model().objects.create_user("profesor", password="Demo-Pruebas-5839")
        url = reverse("simulador")
        self.assertEqual(self.client.get(url).status_code, 200)
        self.assertRedirects(
            self.client.post(reverse("login"), {
                "username": user.username, "password": "Demo-Pruebas-5839", "next": url,
            }),
            url,
            fetch_redirect_response=False,
        )
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn("no-store", response.headers["Cache-Control"])
        from urls import viewer_path

        reference = viewer_path()
        self.assertIn(b'data-endpoint="/ecografia/actividad/"', response.content)
        untracked = re.sub(rb'<script src="[^"]+actividad/visor\.js"[^>]*></script>', b"", response.content)
        self.assertEqual(untracked, reference.read_bytes())
        self.assertEqual(ViewerEvent.objects.get(kind="open").username, "profesor")
        self.assertRedirects(self.client.get(reverse("admin:index")), "/administracion/login/?next=/administracion/")
        self.assertEqual(self.client.get(reverse("logout")).status_code, 405)
        self.client.post(reverse("logout"))
        self.assertCountEqual(AccessEvent.objects.values_list("action", flat=True), ["login", "logout"])
        self.client.force_login(user)
        user.is_active = False
        user.save(update_fields=["is_active"])
        self.assertEqual(self.client.get(url).status_code, 200)

    def test_anonymous_access_has_no_tracker_or_account_requirement(self):
        from urls import viewer_path
        for url in (reverse("inicio"), reverse("simulador")):
            response = self.client.get(url)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.content, viewer_path().read_bytes())
            self.assertNotIn(b"data-endpoint=", response.content)
        self.assertEqual(ViewerEvent.objects.count(), 0)
        self.assertRedirects(self.client.get(reverse("admin:index")),
                             "/administracion/login/?next=/administracion/")

    def test_master_account_can_review_access_records(self):
        owner = get_user_model().objects.create_superuser("titular", password="Demo-Titular-3742")
        client = Client()
        client.force_login(owner)
        self.assertEqual(client.get(reverse("admin:auth_user_add")).status_code, 200)
        self.assertContains(client.get(reverse("admin:activity_accessevent_changelist")), "titular")

    def test_usage_is_private_and_samples_are_deduplicated(self):
        user = get_user_model().objects.create_user("docente")
        owner = get_user_model().objects.create_superuser("titular")
        viewer = Client(enforce_csrf_checks=True)
        endpoint = reverse("registrar-uso")
        self.assertEqual(self.client.post(endpoint, {}, content_type="application/json").status_code, 401)
        viewer.force_login(user)
        self.assertEqual(viewer.post(endpoint, {}, content_type="application/json").status_code, 403)
        viewer.get(reverse("simulador"))
        token = viewer.cookies["csrftoken"].value

        def submit(kind, target, identifier=None):
            return viewer.post(endpoint, {"kind": kind, "target": target, "id": str(identifier or uuid4())},
                               content_type="application/json", HTTP_X_CSRFTOKEN=token)

        with patch("activity.viewer.timezone.now", return_value=timezone.now()):
            self.assertEqual(submit("active", "plax").status_code, 200)
            self.assertEqual(submit("active", "plax").status_code, 200)
        action = uuid4()
        self.assertEqual(submit("action", "align", action).status_code, 200)
        self.assertEqual(submit("action", "align", action).status_code, 200)
        self.assertEqual(submit("action", "arbitrary").status_code, 400)
        self.assertEqual(ViewerEvent.objects.filter(username="docente", kind="active").count(), 1)
        self.assertEqual(ViewerEvent.objects.filter(username="docente", kind="action").count(), 1)
        self.assertEqual(viewer.get(reverse("uso")).status_code, 302)
        self.client.force_login(owner)
        report = self.client.get(reverse("uso"), {"usuario": "docente"})
        self.assertContains(report, "15 s")
        self.assertContains(report, "Comparar el mismo corte")
