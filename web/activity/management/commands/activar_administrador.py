from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.urls import reverse
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode

from activacion import ActivationToken


class Command(BaseCommand):
    help = "Prepara una cuenta maestra y muestra una ruta de activación temporal."

    def add_arguments(self, parser):
        parser.add_argument("username")

    def handle(self, *args, **options):
        users = get_user_model().objects
        username = options["username"]
        user = users.filter(username=username).first()
        if user is None:
            if users.filter(is_superuser=True).exists():
                raise CommandError("Ya existe una cuenta maestra.")
            user = users.create_superuser(username=username)
        if not user.is_active or not user.is_superuser or user.has_usable_password():
            raise CommandError("La cuenta ya está configurada o no admite activación.")
        self.stdout.write(reverse("activar-administrador", kwargs={
            "uidb64": urlsafe_base64_encode(force_bytes(user.pk)),
            "token": ActivationToken().make_token(user),
        }))
