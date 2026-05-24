from django.contrib.auth.models import User
from django.db import models


class Produto(models.Model):
    nome = models.CharField(max_length=100)
    marca = models.CharField(max_length=100, blank=True)
    categoria = models.CharField(max_length=100)
    quantidade = models.IntegerField(default=0)
    estoque_minimo = models.IntegerField(default=5)
    localizacao = models.CharField(max_length=100, blank=True)
    valor = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    def __str__(self):
        return self.nome


class Movimentacao(models.Model):
    TIPO = (
        ('E', 'Entrada'),
        ('S', 'Saida'),
    )

    produto = models.ForeignKey(Produto, on_delete=models.CASCADE)
    usuario = models.ForeignKey(User, on_delete=models.CASCADE)
    tipo = models.CharField(max_length=1, choices=TIPO)
    quantidade = models.IntegerField()
    projeto = models.CharField(max_length=120, blank=True)
    data = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.produto.nome} - {self.get_tipo_display()}'


class Perfil(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    tipo = models.CharField(
        max_length=20,
        choices=[
            ('admin', 'Administrador'),
            ('funcionario', 'Funcionario'),
        ],
    )

    def __str__(self):
        return f'{self.user.username} - {self.get_tipo_display()}'
