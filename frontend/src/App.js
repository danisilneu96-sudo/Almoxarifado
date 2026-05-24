import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import LogoutIcon from "@mui/icons-material/Logout";
import RemoveIcon from "@mui/icons-material/Remove";
import SearchIcon from "@mui/icons-material/Search";
import Login from "./Login";
import "./App.css";

const API_HOST = window.location.hostname || "127.0.0.1";
const API_BASE = process.env.REACT_APP_API_URL || `http://${API_HOST}:8000/api`;
const EMPTY_FORM = {
  nome: "",
  marca: "",
  categoria: "",
  quantidade: "",
  estoque_minimo: "5",
  localizacao: "",
  valor: "",
};

const EMPTY_MOVEMENT = {
  produto: null,
  tipo: "E",
  quantidade: 1,
  projeto: "",
};

function currency(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function minimumStock(produto) {
  return Number(produto.estoque_minimo ?? 5);
}

function lowStock(produto) {
  return Number(produto.quantidade || 0) <= minimumStock(produto);
}

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [produtos, setProdutos] = useState([]);
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busca, setBusca] = useState("");
  const [aba, setAba] = useState("almoxarifado");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [editando, setEditando] = useState(null);
  const [movimentando, setMovimentando] = useState(EMPTY_MOVEMENT);

  const config = useMemo(
    () => ({
      headers: { Authorization: `Token ${token}` },
    }),
    [token]
  );

  const produtosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return produtos;
    return produtos.filter((produto) =>
      [produto.nome, produto.marca, produto.categoria, produto.localizacao]
        .join(" ")
        .toLowerCase()
        .includes(termo)
    );
  }, [busca, produtos]);

  const produtosComEstoqueBaixo = useMemo(() => produtos.filter(lowStock), [produtos]);

  const resumo = useMemo(() => {
    const itens = produtos.reduce((total, produto) => total + Number(produto.quantidade || 0), 0);
    const baixo = produtosComEstoqueBaixo.length;
    const total = produtos.reduce(
      (soma, produto) => soma + Number(produto.quantidade || 0) * Number(produto.valor || 0),
      0
    );
    return { produtos: produtos.length, itens, baixo, total };
  }, [produtos, produtosComEstoqueBaixo]);

  const produtosMaisMovimentados = useMemo(() => {
    const porProduto = new Map();

    movimentacoes.forEach((mov) => {
      const nome = mov.produto_nome || `Produto ${mov.produto}`;
      const quantidade = Number(mov.quantidade || 0);
      const atual = porProduto.get(nome) || { nome, total: 0, entradas: 0, saidas: 0 };

      atual.total += quantidade;
      if (mov.tipo === "E") {
        atual.entradas += quantidade;
      } else {
        atual.saidas += quantidade;
      }

      porProduto.set(nome, atual);
    });

    return Array.from(porProduto.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);
  }, [movimentacoes]);

  const carregarDados = useCallback(async () => {
    try {
      const [produtosResp, movimentacoesResp] = await Promise.all([
        axios.get(`${API_BASE}/produtos/`, config),
        axios.get(`${API_BASE}/movimentacoes/`, config),
      ]);
      setProdutos(produtosResp.data);
      setMovimentacoes(movimentacoesResp.data);
      setErro("");
    } catch (error) {
      setErro("Nao foi possivel carregar os dados. Verifique se o backend esta ligado.");
    }
  }, [config]);

  useEffect(() => {
    if (token) {
      carregarDados();
    }
  }, [token, carregarDados]);

  if (!token) {
    return <Login setToken={setToken} />;
  }

  const atualizarCampo = (campo, valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  };

  const limparMensagens = () => {
    setErro("");
    setSucesso("");
  };

  const adicionarProduto = async (event) => {
    event.preventDefault();
    limparMensagens();

    if (!form.nome.trim() || !form.categoria.trim()) {
      setErro("Preencha pelo menos nome e categoria.");
      return;
    }

    try {
      await axios.post(
        `${API_BASE}/produtos/`,
        {
          nome: form.nome.trim(),
          marca: form.marca.trim(),
          categoria: form.categoria.trim(),
          quantidade: Number(form.quantidade || 0),
          estoque_minimo: Number(form.estoque_minimo || 0),
          localizacao: form.localizacao.trim(),
          valor: Number(form.valor || 0),
        },
        config
      );
      setForm(EMPTY_FORM);
      setSucesso("Produto cadastrado.");
      carregarDados();
    } catch (error) {
      setErro("Nao foi possivel cadastrar o produto.");
    }
  };

  const abrirMovimentacao = (produto, tipo) => {
    setMovimentando({ produto, tipo, quantidade: 1, projeto: "" });
  };

  const fecharMovimentacao = () => {
    setMovimentando(EMPTY_MOVEMENT);
  };

  const confirmarMovimentacao = async () => {
    limparMensagens();
    const quantidade = Number(movimentando.quantidade);

    if (!quantidade || quantidade <= 0) {
      setErro("Informe uma quantidade maior que zero.");
      return;
    }

    if (movimentando.tipo === "S" && quantidade > Number(movimentando.produto.quantidade)) {
      setErro("Estoque insuficiente para esta saida.");
      return;
    }

    if (movimentando.tipo === "S" && !movimentando.projeto.trim()) {
      setErro("Informe para qual projeto foi a saida.");
      return;
    }

    try {
      await axios.post(
        `${API_BASE}/movimentacoes/`,
        {
          produto: movimentando.produto.id,
          tipo: movimentando.tipo,
          quantidade,
          projeto: movimentando.projeto.trim(),
        },
        config
      );
      setSucesso(movimentando.tipo === "E" ? "Entrada registrada." : "Saida registrada.");
      fecharMovimentacao();
      carregarDados();
    } catch (error) {
      setErro(error.response?.data?.quantidade || "Nao foi possivel registrar a movimentacao.");
    }
  };

  const salvarEdicao = async () => {
    limparMensagens();
    try {
      await axios.put(`${API_BASE}/produtos/${editando.id}/`, editando, config);
      setEditando(null);
      setSucesso("Produto atualizado.");
      carregarDados();
    } catch (error) {
      setErro("Nao foi possivel atualizar o produto.");
    }
  };

  const excluirProduto = async (produto) => {
    if (!window.confirm(`Excluir ${produto.nome}?`)) return;
    limparMensagens();
    try {
      await axios.delete(`${API_BASE}/produtos/${produto.id}/`, config);
      setSucesso("Produto excluido.");
      carregarDados();
    } catch (error) {
      setErro(error.response?.data?.erro || "Nao foi possivel excluir o produto.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  const renderProductForm = () => (
    <Box component="form" onSubmit={adicionarProduto} className="product-form">
      <Typography variant="h6">Novo produto</Typography>
      <TextField label="Nome" value={form.nome} onChange={(e) => atualizarCampo("nome", e.target.value)} />
      <TextField label="Marca" value={form.marca} onChange={(e) => atualizarCampo("marca", e.target.value)} />
      <TextField label="Categoria" value={form.categoria} onChange={(e) => atualizarCampo("categoria", e.target.value)} />
      <TextField label="Quantidade" type="number" value={form.quantidade} onChange={(e) => atualizarCampo("quantidade", e.target.value)} />
      <TextField label="Estoque minimo" type="number" value={form.estoque_minimo} onChange={(e) => atualizarCampo("estoque_minimo", e.target.value)} inputProps={{ min: 0 }} />
      <TextField label="Localizacao" value={form.localizacao} onChange={(e) => atualizarCampo("localizacao", e.target.value)} />
      <TextField label="Valor unitario" type="number" value={form.valor} onChange={(e) => atualizarCampo("valor", e.target.value)} />
      <Button type="submit" variant="contained" startIcon={<AddIcon />}>
        Adicionar
      </Button>
    </Box>
  );

  const renderProductList = () => (
    <Box className="product-list">
      <TextField
        label="Buscar"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        InputProps={{ startAdornment: <SearchIcon className="search-icon" /> }}
        fullWidth
      />

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Produto</TableCell>
            <TableCell>Marca</TableCell>
            <TableCell>Categoria</TableCell>
            <TableCell>Local</TableCell>
            <TableCell align="right">Qtd</TableCell>
            <TableCell align="right">Min.</TableCell>
            <TableCell align="right">Valor</TableCell>
            <TableCell align="right">Acoes</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {produtosFiltrados.map((produto) => (
            <TableRow key={produto.id}>
              <TableCell>
                <Stack spacing={0.5}>
                  <strong>{produto.nome}</strong>
                  {lowStock(produto) && <Chip label="baixo" color="warning" size="small" />}
                </Stack>
              </TableCell>
              <TableCell>{produto.marca || "-"}</TableCell>
              <TableCell>{produto.categoria}</TableCell>
              <TableCell>{produto.localizacao || "-"}</TableCell>
              <TableCell align="right">{produto.quantidade}</TableCell>
              <TableCell align="right">{minimumStock(produto)}</TableCell>
              <TableCell align="right">{currency(produto.valor)}</TableCell>
              <TableCell align="right">
                <Tooltip title="Entrada">
                  <IconButton onClick={() => abrirMovimentacao(produto, "E")}>
                    <AddIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Saida">
                  <span>
                    <IconButton disabled={Number(produto.quantidade) <= 0} onClick={() => abrirMovimentacao(produto, "S")}>
                      <RemoveIcon />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title="Editar">
                  <IconButton onClick={() => setEditando({ ...produto })}>
                    <EditIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Excluir">
                  <IconButton color="error" onClick={() => excluirProduto(produto)}>
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
          {!produtosFiltrados.length && (
            <TableRow>
              <TableCell colSpan={8}>Nenhum produto encontrado.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Box>
  );

  return (
    <Box className="app-shell">
      <Container maxWidth="xl" className="app-container">
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} className="topbar">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box className="brand-mark">
              <Inventory2Icon />
            </Box>
            <Box>
              <Typography variant="h4" className="page-title">
                Almoxarifado Fabrica
              </Typography>
              <Typography className="page-subtitle">Controle de estoque e movimentacoes</Typography>
            </Box>
          </Stack>
          <Button variant="outlined" color="inherit" startIcon={<LogoutIcon />} onClick={logout}>
            Sair
          </Button>
        </Stack>

        <Paper className="summary-grid" elevation={0}>
          <Box className="summary-item">
            <Typography>Total de produtos</Typography>
            <strong>{resumo.produtos}</strong>
          </Box>
          <Box className="summary-item">
            <Typography>Itens no estoque</Typography>
            <strong>{resumo.itens}</strong>
          </Box>
          <Box className="summary-item warning">
            <Typography>Estoque baixo</Typography>
            <strong>{resumo.baixo}</strong>
          </Box>
          <Box className="summary-item">
            <Typography>Valor total</Typography>
            <strong>{currency(resumo.total)}</strong>
          </Box>
        </Paper>

        {(erro || sucesso) && (
          <Stack spacing={1} className="messages">
            {erro && <Alert severity="error">{erro}</Alert>}
            {sucesso && <Alert severity="success">{sucesso}</Alert>}
          </Stack>
        )}

        <Paper className="workspace" elevation={0}>
          <Tabs value={aba} onChange={(_, valor) => setAba(valor)} className="tabs">
            <Tab value="almoxarifado" label="Almoxarifado" />
            <Tab value="cadastro" label="Cadastrar produto" />
            <Tab value="pesquisa" label="Busca" />
            <Tab value="historico" label="Historico" />
            <Tab value="relatorio" label="Relatorio" />
          </Tabs>

          {aba === "almoxarifado" && (
            <Box className="stock-layout">
              {renderProductForm()}
              {renderProductList()}
            </Box>
          )}

          {aba === "cadastro" && <Box className="single-panel">{renderProductForm()}</Box>}

          {aba === "pesquisa" && <Box className="search-panel">{renderProductList()}</Box>}

          {aba === "historico" && (
            <Box className="history-list">
              {movimentacoes.map((mov) => (
                <Box className="history-row" key={mov.id}>
                  <Chip label={mov.tipo === "E" ? "Entrada" : "Saida"} color={mov.tipo === "E" ? "success" : "default"} />
                  <Box>
                    <Typography fontWeight={700}>{mov.produto_nome}</Typography>
                    <Typography color="text.secondary">
                      {mov.quantidade} unidade(s) por {mov.usuario || "usuario"}
                    </Typography>
                    {mov.projeto && (
                      <Typography color="text.secondary">Projeto: {mov.projeto}</Typography>
                    )}
                  </Box>
                  <Typography className="history-date">{new Date(mov.data).toLocaleString("pt-BR")}</Typography>
                </Box>
              ))}
              {!movimentacoes.length && <Typography>Nenhuma movimentacao registrada.</Typography>}
            </Box>
          )}

          {aba === "relatorio" && (
            <Box className="report-grid">
              <Box className="report-chart">
                <Typography variant="h6">Produtos mais movimentados</Typography>
                <Divider />
                {produtosMaisMovimentados.length ? (
                  <Box className="chart-frame">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={produtosMaisMovimentados} margin={{ top: 18, right: 12, left: 0, bottom: 48 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="nome" angle={-25} textAnchor="end" height={70} interval={0} />
                        <YAxis allowDecimals={false} />
                        <ChartTooltip
                          formatter={(value, name) => [
                            value,
                            name === "entradas" ? "Entradas" : "Saidas",
                          ]}
                        />
                        <Bar dataKey="entradas" stackId="movimentacao" fill="#1d6f5f" />
                        <Bar dataKey="saidas" stackId="movimentacao" fill="#a15c10" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                ) : (
                  <Typography className="empty-report">Nenhuma movimentacao registrada.</Typography>
                )}
              </Box>
              <Box>
                <Typography variant="h6">Produtos com estoque baixo</Typography>
                <Divider />
                {produtosComEstoqueBaixo.map((produto) => (
                  <Box className="report-row" key={produto.id}>
                    <span>{produto.nome}</span>
                    <strong>
                      {produto.quantidade} / {minimumStock(produto)}
                    </strong>
                  </Box>
                ))}
                {!produtosComEstoqueBaixo.length && (
                  <Typography className="empty-report">Nenhum produto abaixo do minimo.</Typography>
                )}
              </Box>
              <Box>
                <Typography variant="h6">Valor por produto</Typography>
                <Divider />
                {produtos.map((produto) => (
                  <Box className="report-row" key={produto.id}>
                    <span>{produto.nome}</span>
                    <strong>{currency(Number(produto.quantidade) * Number(produto.valor))}</strong>
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </Paper>
      </Container>

      <Dialog open={Boolean(editando)} onClose={() => setEditando(null)} fullWidth maxWidth="sm">
        <DialogTitle>Editar produto</DialogTitle>
        {editando && (
          <DialogContent className="edit-dialog">
            <TextField label="Nome" value={editando.nome} onChange={(e) => setEditando({ ...editando, nome: e.target.value })} />
            <TextField label="Marca" value={editando.marca || ""} onChange={(e) => setEditando({ ...editando, marca: e.target.value })} />
            <TextField label="Categoria" value={editando.categoria} onChange={(e) => setEditando({ ...editando, categoria: e.target.value })} />
            <TextField label="Quantidade" type="number" value={editando.quantidade} onChange={(e) => setEditando({ ...editando, quantidade: Number(e.target.value) })} />
            <TextField label="Estoque minimo" type="number" value={editando.estoque_minimo ?? 5} onChange={(e) => setEditando({ ...editando, estoque_minimo: Number(e.target.value) })} inputProps={{ min: 0 }} />
            <TextField label="Localizacao" value={editando.localizacao} onChange={(e) => setEditando({ ...editando, localizacao: e.target.value })} />
            <TextField label="Valor unitario" type="number" value={editando.valor} onChange={(e) => setEditando({ ...editando, valor: Number(e.target.value) })} />
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setEditando(null)}>Cancelar</Button>
          <Button variant="contained" onClick={salvarEdicao}>Salvar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(movimentando.produto)} onClose={fecharMovimentacao} fullWidth maxWidth="xs">
        <DialogTitle>{movimentando.tipo === "E" ? "Registrar entrada" : "Registrar saida"}</DialogTitle>
        {movimentando.produto && (
          <DialogContent className="movement-dialog">
            <Box>
              <Typography fontWeight={700}>{movimentando.produto.nome}</Typography>
              <Typography color="text.secondary">
                Estoque atual: {movimentando.produto.quantidade} unidade(s)
              </Typography>
            </Box>
            <TextField
              label="Quantidade"
              type="number"
              value={movimentando.quantidade}
              onChange={(e) => setMovimentando({ ...movimentando, quantidade: e.target.value })}
              inputProps={{ min: 1 }}
              autoFocus
            />
            {movimentando.tipo === "S" && (
              <TextField
                label="Projeto"
                value={movimentando.projeto}
                onChange={(e) => setMovimentando({ ...movimentando, projeto: e.target.value })}
                required
              />
            )}
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={fecharMovimentacao}>Cancelar</Button>
          <Button variant="contained" onClick={confirmarMovimentacao}>
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default App;
