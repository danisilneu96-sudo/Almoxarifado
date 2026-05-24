from django.contrib import admin

from .models import Movimentacao, Perfil, Produto


admin.site.register(Produto)
admin.site.register(Movimentacao)
admin.site.register(Perfil)
