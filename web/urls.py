import os
from pathlib import Path

from django.contrib import admin
from django.contrib.auth import views
from django.http import HttpResponse
from django.templatetags.static import static
from django.urls import path, reverse
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import ensure_csrf_cookie
from django.utils.html import format_html

from activity.models import ViewerEvent
from activity.viewer import record, report
from activacion import ActivateAdministrator
from invitacion import enter_demo, invite

admin.site.site_header = "Medicina intensiva · Administración"
admin.site.site_title = "Medicina intensiva"
admin.site.index_title = "Cuentas y actividad"
admin.site.index_template = "admin/inicio.html"
PROJECT = Path(__file__).resolve().parent.parent


def viewer_path():
    configured = os.environ.get("ECO_VIEWER_HTML")
    if configured:
        return Path(configured)
    # Local: una sola fuente actual. Producción previa: dist junto a web.
    for root in (PROJECT / "plataforma", PROJECT):
        candidate = root / "dist" / "Corazon interactivo.html"
        if candidate.is_file():
            return candidate
    return PROJECT / "referencia" / "Corazon interactivo.html"


@never_cache
@ensure_csrf_cookie
def simulador(request):
    visor = viewer_path()
    html = visor.read_bytes()
    if not request.user.is_authenticated:
        return HttpResponse(html, content_type="text/html; charset=utf-8")
    tracker = format_html(
        '<script src="{}" data-endpoint="{}" defer></script>',
        static("actividad/visor.js"), reverse("registrar-uso"),
    )
    if request.method == "GET":
        ViewerEvent.objects.create(
            username=request.user.get_username(), kind=ViewerEvent.Kind.OPEN,
        )
    return HttpResponse(
        html.replace(b"</body>", tracker.encode("utf8") + b"</body>", 1),
        content_type="text/html; charset=utf-8",
    )


urlpatterns = [
    path("", simulador, name="inicio"),
    path("entrar/", views.LoginView.as_view(template_name="entrar.html"), name="login"),
    path("salir/", views.LogoutView.as_view(), name="logout"),
    path("activar/<uidb64>/<token>/", ActivateAdministrator.as_view(), name="activar-administrador"),
    path("cambiar-clave/", views.PasswordChangeView.as_view(
        template_name="clave.html", success_url="/",
    ), name="cambiar-clave"),
    path("ecografia/", simulador, name="simulador"),
    path("invitacion/<token>/", invite, name="invitacion-prueba"),
    path("probar/", enter_demo, name="entrar-prueba"),
    path("ecografia/actividad/", record, name="registrar-uso"),
    path("administracion/uso/", report, name="uso"),
    path("administracion/", admin.site.urls),
]
