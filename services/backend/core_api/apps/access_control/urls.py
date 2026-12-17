from django.urls import path
from . import views

app_name = 'access_control'

urlpatterns = [
    path('', views.index, name='index'),
]
