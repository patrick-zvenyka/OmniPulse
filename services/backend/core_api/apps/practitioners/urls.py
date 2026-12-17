from django.urls import path
from . import views

app_name = 'practitioners'

urlpatterns = [
    path('', views.index, name='index'),
]
