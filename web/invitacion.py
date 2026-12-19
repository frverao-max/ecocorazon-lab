from django.contrib.auth import get_user_model, login
from django.core import signing
from django.http import HttpResponse
from django.shortcuts import redirect, render
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET, require_http_methods

SALT = "ecocorazon.invitacion-profesor"
DURATION = 7 * 24 * 60 * 60
SESSION_KEY = "invitacion_profesor"


def demo_user():
    return get_user_model().objects.filter(
        username="profesor", is_active=True, is_staff=False, is_superuser=False,
        groups__isnull=True, user_permissions__isnull=True,
    ).first()


def valid_user(token):
    try:
        pk = signing.loads(token, salt=SALT, max_age=DURATION)
    except (signing.BadSignature, TypeError):
        return None
    user = demo_user()
    if user and user.pk == pk and not user.has_usable_password():
        return user
    return None


@never_cache
@require_GET
def invite(request, token):
    if not valid_user(token):
        return HttpResponse("Esta invitación venció o ya no está disponible.", status=404)
    request.session[SESSION_KEY] = token
    response = redirect("entrar-prueba")
    response["Referrer-Policy"] = "no-referrer"
    return response


@never_cache
@require_http_methods(["GET", "POST"])
def enter_demo(request):
    token = request.session.get(SESSION_KEY)
    user = valid_user(token) if token else None
    if user is None:
        return HttpResponse("Abre el enlace de invitación que te compartieron.", status=403)
    if request.user.is_authenticated:
        return redirect("simulador")
    wrong_name = False
    if request.method == "POST":
        if request.POST.get("username", "").strip() == user.get_username():
            login(request, user, backend="django.contrib.auth.backends.ModelBackend")
            request.session.pop(SESSION_KEY, None)
            return redirect("simulador")
        wrong_name = True
    response = render(request, "entrar-prueba.html", {"wrong_name": wrong_name})
    # This canonical page contains no invitation token. Same-origin form POSTs
    # must retain their origin for Django's CSRF validation.
    response["Referrer-Policy"] = "same-origin"
    return response
