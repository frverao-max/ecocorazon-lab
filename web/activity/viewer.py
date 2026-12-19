import json
from datetime import timedelta
from pathlib import Path
from uuid import UUID

from django.contrib.admin.views.decorators import staff_member_required
from django.db.models import Count
from django.http import HttpResponse, JsonResponse
from django.shortcuts import render
from django.utils import timezone
from django.views.decorators.http import require_POST

from .models import ViewerEvent

ROOT = Path(__file__).resolve().parents[2]
DATA_ROOT = ROOT / "plataforma" / "data" if (ROOT / "plataforma" / "data").is_dir() else ROOT / "data"
WINDOWS = {
    view["id"]: view["name"]
    for view in json.loads((DATA_ROOT / "ventanas-web.json").read_text(encoding="utf8"))
}
ACTIONS = {
    "window": "Cambiar de ventana",
    "align": "Comparar el mismo corte",
    "front": "Vista frontal",
    "isolate-slice": "Aislar lámina",
    "export-slice": "Guardar lámina",
    "guide-pulse": "Ver un pulso y su eco",
    "send-pulse": "Emitir pulso",
    "sweep-rays": "Construir sector de ecos",
    "slide-cranial": "Deslizar hacia cabeza o pies",
    "slide-lateral": "Deslizar a derecha o izquierda",
    "roll": "Girar la sonda",
    "tilt": "Inclinar la sonda",
    "sweep": "Bascular la sonda",
    "show-pw": "Mostrar u ocultar la muestra Doppler",
}
SAMPLE_SECONDS = 15


@require_POST
def record(request):
    if not request.user.is_authenticated:
        return HttpResponse(status=401)
    try:
        data = json.loads(request.body)
        kind, target = data["kind"], data["target"]
        if not isinstance(target, str):
            return HttpResponse(status=400)
        username = request.user.get_username()
        if kind == ViewerEvent.Kind.ACTIVE and target in WINDOWS:
            slot = int(timezone.now().timestamp()) // SAMPLE_SECONDS
            receipt = f"active:{request.user.pk}:{slot}"
        elif kind == ViewerEvent.Kind.ACTION and target in ACTIONS:
            receipt = f"action:{UUID(data['id'])}"
        else:
            return HttpResponse(status=400)
    except (KeyError, TypeError, ValueError, AttributeError):
        return HttpResponse(status=400)
    ViewerEvent.objects.get_or_create(
        receipt=receipt, defaults={"username": username, "kind": kind, "target": target},
    )
    return JsonResponse({"ok": True})


@staff_member_required(login_url="/administracion/login/")
def report(request):
    if not request.user.is_superuser:
        return HttpResponse(status=403)
    username = request.GET.get("usuario", "").strip()
    events = ViewerEvent.objects.filter(occurred_at__gte=timezone.now() - timedelta(days=30))
    if username:
        events = events.filter(username=username)

    def duration(samples):
        minutes, seconds = divmod(samples * SAMPLE_SECONDS, 60)
        return f"{minutes} min {seconds:02d} s" if minutes else f"{seconds} s"

    def totals(kind, labels, format_total):
        rows = events.filter(kind=kind).values("target").annotate(total=Count("pk"))
        return [
            (labels.get(row["target"], row["target"]), format_total(row["total"]))
            for row in rows.order_by("-total", "target")
        ]

    active = events.filter(kind=ViewerEvent.Kind.ACTIVE)
    users = active.values("username").annotate(samples=Count("pk")).order_by("-samples", "username")
    return render(request, "actividad.html", {
        "username": username,
        "users": [(row["username"], duration(row["samples"])) for row in users],
        "windows": totals(ViewerEvent.Kind.ACTIVE, WINDOWS, duration),
        "actions": totals(ViewerEvent.Kind.ACTION, ACTIONS, str),
        "opens": events.filter(kind=ViewerEvent.Kind.OPEN)[:100],
    })
