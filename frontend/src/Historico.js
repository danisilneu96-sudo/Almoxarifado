import React, { useEffect, useState } from "react";
import axios from "axios";
import { Container, Typography, Card, CardContent, Grid } from "@mui/material";

function Historico({ token }) {

  const [mov, setMov] = useState([]);

  const config = {
    headers: {
      Authorization: `Token ${token}`
    }
  };

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/movimentacoes/", config)
      .then(res => setMov(res.data));
  }, []);

  return (
    <Container>
      <Typography variant="h4" style={{ marginTop: 20 }}>
        📊 Histórico
      </Typography>

      <Grid container spacing={2} style={{ marginTop: 20 }}>
        {mov.map(m => (
          <Grid item xs={12} md={4} key={m.id}>
            <Card>
              <CardContent>
                <Typography>Produto: {m.produto}</Typography>
                <Typography>Usuário: {m.usuario}</Typography>
                <Typography>Tipo: {m.tipo === 'E' ? 'Entrada' : 'Saída'}</Typography>
                <Typography>Qtd: {m.quantidade}</Typography>
                <Typography>
                  {new Date(m.data).toLocaleString()}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

export default Historico;