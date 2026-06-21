from django.urls import path
from . import views

urlpatterns = [
    path("login/", views.login_view, name="login"),
    path("logout/", views.logout_view, name="logout"),
    path("", views.dashboard, name="dashboard"),
    path("detecciones/", views.detecciones_list, name="detecciones"),
    path("alertas/", views.alertas_list, name="alertas"),
    path("zonas/", views.zonas_list, name="zonas"),
    # API endpoints for Framer
    path("api/login", views.api_login, name="api_login"),
    path("api/dashboard", views.api_dashboard, name="api_dashboard"),
    path("api/detecciones", views.api_detecciones, name="api_detecciones"),
    path("api/alertas", views.api_alertas, name="api_alertas"),
    path("api/zonas", views.api_zonas, name="api_zonas"),
    path("super-dashboard/", views.super_dashboard, name="super_dashboard"),
    # Video feed (MJPEG from webcam)
    path("video-feed/", views.video_feed, name="video_feed"),
    path("video-status/", views.video_status, name="video_status"),
    # SmartCity React SPA
    path("smartcity/", views.smartcity_spa, name="smartcity_spa"),
    # SmartCity API endpoints (formato que espera React)
    path("api/smartcity/dashboard", views.smartcity_dashboard, name="smartcity_dashboard"),
    path("api/smartcity/detecciones", views.smartcity_detecciones, name="smartcity_detecciones"),
    path("api/smartcity/alertas", views.smartcity_alertas, name="smartcity_alertas"),
    path("api/smartcity/zonas", views.smartcity_zonas, name="smartcity_zonas"),
    path("api/smartcity/camaras", views.smartcity_camaras, name="smartcity_camaras"),
    path("api/smartcity/alertas/<str:alerta_id>/resolver", views.smartcity_resolver_alerta, name="smartcity_resolver_alerta"),
]


