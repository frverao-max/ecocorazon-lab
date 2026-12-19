from django.contrib.auth.signals import user_logged_in, user_logged_out
from django.dispatch import receiver

from .models import AccessEvent


@receiver(user_logged_in)
def log_login(sender, user, **kwargs):
    AccessEvent.objects.create(username=user.get_username(), action=AccessEvent.Action.LOGIN)


@receiver(user_logged_out)
def log_logout(sender, user, **kwargs):
    if user is not None:
        AccessEvent.objects.create(username=user.get_username(), action=AccessEvent.Action.LOGOUT)
