import React, { useState } from "react";
import axios from "axios";
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import LockIcon from "@mui/icons-material/Lock";

const API_HOST = window.location.hostname || "127.0.0.1";
const API_BASE = process.env.REACT_APP_API_URL || `http://${API_HOST}:8000/api`;

function Login({ setToken }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState("");

  const fazerLogin = async (event) => {
    event.preventDefault();
    setErro("");

    try {
      const response = await axios.post(`${API_BASE}/login/`, {
        username,
        password,
      });
      localStorage.setItem("token", response.data.token);
      setToken(response.data.token);
    } catch (error) {
      setErro("Usuario ou senha invalidos.");
    }
  };

  return (
    <Box className="login-shell">
      <Container maxWidth="xs">
        <Paper component="form" elevation={0} className="login-card" onSubmit={fazerLogin}>
          <Stack spacing={2}>
            <Box className="login-icon">
              <LockIcon />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={800}>
                Almoxarifado Fabrica
              </Typography>
              <Typography color="text.secondary">Acesse para controlar o estoque.</Typography>
            </Box>
            {erro && <Alert severity="error">{erro}</Alert>}
            <TextField label="Usuario" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
            <TextField label="Senha" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Button type="submit" variant="contained" size="large">
              Entrar
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}

export default Login;
