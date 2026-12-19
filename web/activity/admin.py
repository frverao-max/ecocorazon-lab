from django.contrib import admin
from .models import AccessEvent


@admin.register(AccessEvent)
class AccessEventAdmin(admin.ModelAdmin):
    list_display = ("occurred_at", "username", "action")
    list_filter = ("action", "occurred_at")
    search_fields = ("username",)
    readonly_fields = ("username", "action", "occurred_at")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
