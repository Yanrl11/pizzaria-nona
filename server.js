const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware para JSON
app.use(express.json());

// Servir arquivos da pasta public
app.use(express.static(path.join(__dirname, "public")));

// Proteção contra muitos cupons por IP (simples)
let cupons = {};

app.post("/gerar-cupom", (req, res) => {
  const ip = req.ip;
  const agora = Date.now();

  if (cupons[ip] && agora - cupons[ip] < 24 * 60 * 60 * 1000) {
    return res.status(429).json({
      erro: "Você já gerou um cupom hoje. Tente novamente amanhã.",
    });
  }

  cupons[ip] = agora;

  res.json({
    sucesso: true,
    desconto: 10,
    mensagem: "Cupom de 10% gerado com sucesso!",
  });
});

// Rota principal
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});