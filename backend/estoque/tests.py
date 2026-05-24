from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Movimentacao, Perfil, Produto


class EstoqueApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='operador', password='senha123')
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')

    def test_nao_cadastra_produto_com_quantidade_negativa(self):
        response = self.client.post(
            '/api/produtos/',
            {
                'nome': 'Parafuso',
                'categoria': 'Fixacao',
                'quantidade': -1,
                'localizacao': 'A1',
                'valor': '0.25',
            },
            format='json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn('quantidade', response.data)

    def test_nao_cadastra_produto_com_estoque_minimo_negativo(self):
        response = self.client.post(
            '/api/produtos/',
            {
                'nome': 'Broca',
                'categoria': 'Ferramenta',
                'quantidade': 3,
                'estoque_minimo': -1,
                'localizacao': 'B2',
                'valor': '12.00',
            },
            format='json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn('estoque_minimo', response.data)

    def test_entrada_aumenta_quantidade_do_produto(self):
        produto = Produto.objects.create(nome='Porca', categoria='Fixacao', quantidade=2, valor=1)

        response = self.client.post(
            '/api/movimentacoes/',
            {'produto': produto.id, 'tipo': 'E', 'quantidade': 3},
            format='json',
        )

        produto.refresh_from_db()
        self.assertEqual(response.status_code, 201)
        self.assertEqual(produto.quantidade, 5)

    def test_cadastra_produto_com_marca(self):
        response = self.client.post(
            '/api/produtos/',
            {
                'nome': 'Disjuntor',
                'marca': 'Schneider',
                'categoria': 'Eletrica',
                'quantidade': 8,
                'estoque_minimo': 2,
                'localizacao': 'C1',
                'valor': '35.00',
            },
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['marca'], 'Schneider')

    def test_saida_maior_que_estoque_e_bloqueada(self):
        produto = Produto.objects.create(nome='Arruela', categoria='Fixacao', quantidade=2, valor=1)

        response = self.client.post(
            '/api/movimentacoes/',
            {'produto': produto.id, 'tipo': 'S', 'quantidade': 3, 'projeto': 'Linha 1'},
            format='json',
        )

        produto.refresh_from_db()
        self.assertEqual(response.status_code, 400)
        self.assertEqual(produto.quantidade, 2)

    def test_saida_precisa_informar_projeto(self):
        produto = Produto.objects.create(nome='Rolamento', categoria='Manutencao', quantidade=4, valor=10)

        response = self.client.post(
            '/api/movimentacoes/',
            {'produto': produto.id, 'tipo': 'S', 'quantidade': 1, 'projeto': ''},
            format='json',
        )

        produto.refresh_from_db()
        self.assertEqual(response.status_code, 400)
        self.assertIn('projeto', response.data)
        self.assertEqual(produto.quantidade, 4)

    def test_saida_salva_projeto(self):
        produto = Produto.objects.create(nome='Cabo', categoria='Eletrica', quantidade=5, valor=3)

        response = self.client.post(
            '/api/movimentacoes/',
            {'produto': produto.id, 'tipo': 'S', 'quantidade': 2, 'projeto': 'Projeto Alfa'},
            format='json',
        )

        produto.refresh_from_db()
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['projeto'], 'Projeto Alfa')
        self.assertEqual(produto.quantidade, 3)

    def test_usuario_sem_perfil_nao_exclui_produto(self):
        produto = Produto.objects.create(nome='Rele', categoria='Eletrica', quantidade=1, valor=20)

        response = self.client.delete(f'/api/produtos/{produto.id}/')

        self.assertEqual(response.status_code, 403)
        self.assertTrue(Produto.objects.filter(id=produto.id).exists())

    def test_admin_pode_excluir_produto(self):
        Perfil.objects.create(user=self.user, tipo='admin')
        produto = Produto.objects.create(nome='Sensor', categoria='Automacao', quantidade=1, valor=80)

        response = self.client.delete(f'/api/produtos/{produto.id}/')

        self.assertEqual(response.status_code, 204)
        self.assertFalse(Produto.objects.filter(id=produto.id).exists())

    def test_movimentacao_nao_pode_ser_editada(self):
        produto = Produto.objects.create(nome='Cabo PP', categoria='Eletrica', quantidade=4, valor=5)
        movimentacao = Movimentacao.objects.create(
            produto=produto,
            usuario=self.user,
            tipo='E',
            quantidade=2,
        )

        response = self.client.patch(
            f'/api/movimentacoes/{movimentacao.id}/',
            {'quantidade': 8},
            format='json',
        )

        movimentacao.refresh_from_db()
        self.assertEqual(response.status_code, 405)
        self.assertEqual(movimentacao.quantidade, 2)
