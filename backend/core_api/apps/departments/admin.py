from django.contrib import admin
from .forms import DepartmentForm, WardBedForm
from .models import Department, WardBed


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    form = DepartmentForm
    list_display = ('code', 'name', 'department_type', 'building_wing', 'floor', 'bed_capacity', 'available_beds', 'is_active')
    search_fields = ('code', 'name', 'building_wing')
    list_filter = ('department_type', 'is_active')


@admin.register(WardBed)
class WardBedAdmin(admin.ModelAdmin):
    form = WardBedForm
    list_display = ('bed_number', 'room_number', 'department', 'status', 'current_patient', 'updated_at')
    search_fields = ('bed_number', 'room_number', 'department__name', 'current_patient__mrn')
    list_filter = ('status', 'department')
