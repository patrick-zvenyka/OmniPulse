from django.urls import path
from . import views

app_name = 'mortality'

urlpatterns = [
    path('', views.index, name='index'),
]
