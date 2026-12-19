from django.core import signing
from django.core.management.base import BaseCommand, CommandError
from django.urls import reverse

from invitacion import SALT, demo_user


class Command(BaseCommand):
    help = "Genera una invitación de siete días para la cuenta de prueba."

    def handle(self, *args, **options):
        user = demo_user()
        if user is None or user.has_usable_password():
            raise CommandError("La cuenta profesor debe estar activa, sin clave y sin privilegios.")
        self.stdout.write(reverse("invitacion-prueba", kwargs={
            "token": signing.dumps(user.pk, salt=SALT),
        }))
