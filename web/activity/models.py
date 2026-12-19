from django.db import models


class AccessEvent(models.Model):
    class Action(models.TextChoices):
        LOGIN = "login", "Entrada"
        LOGOUT = "logout", "Salida"

    username = models.CharField("usuario", max_length=150)
    action = models.CharField("acción", max_length=6, choices=Action.choices)
    occurred_at = models.DateTimeField("fecha y hora", auto_now_add=True, db_index=True)

    class Meta:
        verbose_name = "acceso"
        verbose_name_plural = "registro de accesos"
        ordering = ["-occurred_at"]


class ViewerEvent(models.Model):
    class Kind(models.TextChoices):
        OPEN = "open", "Apertura del visor"
        ACTIVE = "active", "Tiempo activo"
        ACTION = "action", "Uso de función"

    username = models.CharField("usuario", max_length=150)
    kind = models.CharField("tipo", max_length=8, choices=Kind.choices)
    target = models.CharField("elemento", max_length=40, blank=True)
    occurred_at = models.DateTimeField("fecha y hora", auto_now_add=True, db_index=True)
    receipt = models.CharField(max_length=80, null=True, unique=True)

    class Meta:
        verbose_name = "evento del visor"
        verbose_name_plural = "eventos del visor"
        ordering = ["-occurred_at"]
