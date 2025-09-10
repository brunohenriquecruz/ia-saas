const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { ChromaClient } = require("chromadb");
const fetch = require("node-fetch"); 
const app = express();
app.use(cors());
app.use(bodyParser.json());

const chroma = new ChromaClient({ path: "http://localhost:8000" });

async function initDB() {
  try {
    try { await chroma.deleteCollection({ name: "cursos" }); } catch {}
    const collection = await chroma.getOrCreateCollection({ name: "cursos" });
    await collection.add({
      ids: ["1", "2"],
      documents: [
        "Curso de Liderança: ensina técnicas de gestão de equipes.",
        "Curso de Vendas: aborda técnicas de negociação e fechamento."
      ]
    });
    console.log("Base de conhecimento inicializada!");
  } catch (err) {
    console.error("Erro ao inicializar ChromaDB:", err);
  }
}
initDB();

app.post('/chat', async (req, res) => {
  const { question } = req.body;

  try {
    const collection = await chroma.getCollection({ name: "cursos" });
    const results = await collection.query({ queryTexts: [question], nResults: 1 });
    const contexto = results.documents[0] || "Não encontrei nada relevante.";

    const response = await fetch("http://localhost:11434/api/v1/llama3", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: `Baseado no seguinte contexto: ${contexto}. Pergunta: ${question}`,
        max_tokens: 200
      })
    });

   let data;
    try {
     data = await response.json();
    } catch {
        const text = await response.text();
             data = { output_text: text };
         }

    res.json({ answer: data.output_text || "O modelo não retornou nada" });

  } catch (err) {
    console.error("Erro na rota /chat:", err);
    res.status(500).json({ error: "Erro ao processar sua pergunta." });
  }
});


app.listen(3001, () => console.log('Running..........3001'));
