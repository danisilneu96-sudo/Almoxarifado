from django.db import transaction
from rest_framework import mixins, serializers, status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Movimentacao, Produto
from .serializers import MovimentacaoSerializer, ProdutoSerializer


class ProdutoViewSet(viewsets.ModelViewSet):
    queryset = Produto.objects.all()
    serializer_class = ProdutoSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Produto.objects.all().order_by('nome')

    def destroy(self, request, *args, **kwargs):
        perfil = getattr(request.user, 'perfil', None)
        if not request.user.is_superuser and (not perfil or perfil.tipo != 'admin'):
            return Response({'erro': 'Sem permissao'}, status=status.HTTP_403_FORBIDDEN)
        return super().destroy(request, *args, **kwargs)


class MovimentacaoViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = Movimentacao.objects.all()
    serializer_class = MovimentacaoSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Movimentacao.objects.select_related('produto', 'usuario').order_by('-data')

    @transaction.atomic
    def perform_create(self, serializer):
        produto = serializer.validated_data['produto']
        tipo = serializer.validated_data['tipo']
        quantidade = serializer.validated_data['quantidade']

        if quantidade <= 0:
            raise serializers.ValidationError({'quantidade': 'Informe uma quantidade maior que zero.'})

        if tipo == 'S' and produto.quantidade < quantidade:
            raise serializers.ValidationError({'quantidade': 'Estoque insuficiente para esta saida.'})

        produto.quantidade = produto.quantidade + quantidade if tipo == 'E' else produto.quantidade - quantidade
        produto.save(update_fields=['quantidade'])
        serializer.save(usuario=self.request.user)
