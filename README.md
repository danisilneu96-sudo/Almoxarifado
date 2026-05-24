# Almoxarifado Fabrica

Sistema simples para controle de estoque de fabrica, com backend em Django REST Framework e frontend em React.

## Funcionalidades

- Login com token.
- Cadastro, edicao, busca e exclusao de produtos.
- Entrada e saida de estoque com historico.
- Bloqueio de saida quando nao ha quantidade suficiente.
- Resumo com total de produtos, itens, estoque baixo e valor total.
- Relatorio de estoque baixo e valor por produto.

## Rodar o backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

## Rodar o frontend

```powershell
cd frontend
npm install
npm start
```

O frontend espera a API em `http://127.0.0.1:8000/api/`.

## Acessar pelo celular

Com o computador e o celular na mesma rede Wi-Fi, abra no navegador do celular:

```text
http://IP-DO-COMPUTADOR:3000/
```

Neste computador, o IP encontrado foi:

```text
http://192.168.3.51:3000/
```

Para funcionar no celular, o backend precisa rodar aceitando conexoes da rede:

```powershell
cd backend
.\venv\Scripts\python.exe manage.py runserver 0.0.0.0:8000
```

E o frontend precisa estar ligado na porta 3000. Se o Windows perguntar sobre permissao de rede para Python ou Node.js, permita na rede privada.

## Se aparecer "npm nao e reconhecido"

Esse erro significa que o Node.js/npm nao esta instalado no Windows ou nao foi adicionado ao PATH.

1. Instale o Node.js em https://nodejs.org/
2. Feche o PowerShell.
3. Abra o PowerShell de novo.
4. Confira:

```powershell
node -v
npm -v
```

Depois rode novamente:

```powershell
cd E:\almoxarifado-fabrica\frontend
npm install
npm start
```

## Colocar online no Render

O projeto ja tem um arquivo `render.yaml` pronto para criar:

- `almoxarifado-api`: backend Django.
- `almoxarifado-fabrica`: frontend React.
- `almoxarifado-db`: banco PostgreSQL.

Passos:

1. Crie uma conta em https://render.com/.
2. Suba este projeto para um repositorio no GitHub.
3. No Render, abra **Blueprints** e clique em **New Blueprint Instance**.
4. Conecte o repositorio deste projeto.
5. Confirme a criacao dos servicos.
6. Aguarde o deploy terminar.

URLs esperadas:

```text
Frontend: https://almoxarifado-fabrica.onrender.com
Backend:  https://almoxarifado-api.onrender.com
```

Se o Render gerar URLs diferentes, ajuste:

- No frontend, variavel `REACT_APP_API_URL` com a URL do backend terminando em `/api`.
- No backend, variavel `CSRF_TRUSTED_ORIGINS` com a URL do frontend.

Depois que o backend estiver online, crie o usuario administrador no Shell do Render:

```bash
python manage.py createsuperuser
```

Para usar um dominio proprio, adicione o dominio no servico do frontend e coloque esse dominio nas variaveis `CSRF_TRUSTED_ORIGINS` e `CORS_ALLOWED_ORIGINS` do backend.
