from django.apps import AppConfig


class ActivityConfig(AppConfig):
    name = "activity"
    verbose_name = "Actividad"

    def ready(self):
        from . import signals
