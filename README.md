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
