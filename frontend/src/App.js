import React, { useState } from "react";
import axios from "axios";

function App() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);

  const sendMessage = async () => {
    const res = await axios.post("http://localhost:3001/chat", { question });
    setMessages([...messages, { user: question }, { bot: res.data.answer }]);
    setQuestion("");
  };

  return (
    <div style={{ maxWidth: 600, margin: "0 auto" }}>
      <h2>MentorIA</h2>
      <div style={{ border: "1px solid #ccc", padding: 10, height: 300, overflowY: "auto" }}>
        {messages.map((m, i) => (
          <p key={i}>
            <b>{m.user ? "Você" : "Bot"}:</b> {m.user || m.bot}
          </p>
        ))}
      </div>
      <input
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        style={{ width: "80%" }}
        placeholder="Digite sua pergunta..."
      />
      <button onClick={sendMessage}>Enviar</button>
    </div>
  );
}

export default App;
