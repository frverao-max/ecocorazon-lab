from django.contrib.auth.views import PasswordResetConfirmView
from django.core.signing import BadSignature, TimestampSigner


class ActivationToken:
    signer = TimestampSigner(salt="ecocorazon.activar-administrador")

    def make_token(self, user):
        return self.signer.sign(str(user.pk))

    def check_token(self, user, token):
        if user is None or not user.is_active or not user.is_superuser or user.has_usable_password():
            return False
        try:
            return self.signer.unsign(token, max_age=900) == str(user.pk)
        except BadSignature:
            return False


class ActivateAdministrator(PasswordResetConfirmView):
    token_generator = ActivationToken()
    success_url = "/administracion/"
    title = "Elige tu contraseña de administrador"
