from rest_framework import serializers

from .models import Movimentacao, Produto


class ProdutoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Produto
        fields = '__all__'

    def validate_quantidade(self, value):
        if value < 0:
            raise serializers.ValidationError('A quantidade nao pode ser negativa.')
        return value

    def validate_estoque_minimo(self, value):
        if value < 0:
            raise serializers.ValidationError('O estoque minimo nao pode ser negativo.')
        return value

    def validate_valor(self, value):
        if value < 0:
            raise serializers.ValidationError('O valor nao pode ser negativo.')
        return value


class MovimentacaoSerializer(serializers.ModelSerializer):
    produto_nome = serializers.CharField(source='produto.nome', read_only=True)
    usuario = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = Movimentacao
        fields = ['id', 'produto', 'produto_nome', 'usuario', 'tipo', 'quantidade', 'projeto', 'data']

    def validate(self, attrs):
        tipo = attrs.get('tipo')
        projeto = attrs.get('projeto', '').strip()

        if tipo == 'S' and not projeto:
            raise serializers.ValidationError({'projeto': 'Informe para qual projeto foi a saida.'})

        attrs['projeto'] = projeto if tipo == 'S' else ''
        return attrs
