from django.contrib import admin
from django.http import HttpResponse
from django.urls import path, include
from rest_framework.authtoken.views import obtain_auth_token


def home(request):
    host = request.get_host().split(':')[0]
    app_url = f'http://{host}:3000/'
    return HttpResponse(
        '<h1>Almoxarifado Fabrica</h1>'
        '<p>Backend ligado. Abra o sistema em '
        f'<a href="{app_url}">{app_url}</a>.</p>'
    )


urlpatterns = [
    path('', home),
    path('admin/', admin.site.urls),
    path('api/', include('estoque.urls')),
    path('api/login/', obtain_auth_token),
]
