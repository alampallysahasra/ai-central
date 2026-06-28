const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(cors({origin:'*'}));
app.use(express.json());

async function askGroq(question) {
  try {
    const res = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: question }]
      },
      {
        headers: { Authorization: "Bearer " + process.env.mygroq },
        timeout: 15000
      }
    );
    return res.data.choices[0].message.content;
  } catch(e) {
    console.log('Groq failed:', e.message);
    return null;
  }
}

async function askGemini(question) {
  try {
    const res = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + process.env.mygemini,
      { contents: [{ parts: [{ text: question }] }] },
      { timeout: 15000 }
    );
    return res.data.candidates[0].content.parts[0].text;
  } catch(e) {
    console.log('Gemini failed:', e.message);
    return null;
  }
}

async function askMistral(question) {
  try {
    const res = await axios.post(
      'https://api.mistral.ai/v1/chat/completions',
      {
        model: "mistral-small-latest",
        messages: [{ role: "user", content: question }]
      },
      {
        headers: { Authorization: "Bearer " + process.env.mymistral },
        timeout: 15000
      }
    );
    return res.data.choices[0].message.content;
  } catch(e) {
    console.log('Mistral failed:', e.message);
    return null;
  }
}

async function askOpenRouter(question) {
  try {
    const res = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: "deepseek/deepseek-r1:free",
        messages: [{ role: "user", content: question }]
      },
      {
        headers: { Authorization: "Bearer " + process.env.myopenrouter },
        timeout: 15000
      }
    );
    return res.data.choices[0].message.content;
  } catch(e) {
    console.log('OpenRouter failed:', e.message);
    return null;
  }
}

async function askCohere(question) {
  try {
    const res = await axios.post(
      'https://api.cohere.com/v2/chat',
      {
        model: "command-a-03-2025",
        messages: [{ role: "user", content: question }]
      },
      {
        headers: { Authorization: "Bearer " + process.env.mycohere },
        timeout: 15000
      }
    );
    return res.data.message.content[0].text;
  } catch(e) {
    console.log('Cohere failed:', e.message);
    return null;
  }
}

app.post('/ask', async (req, res) => {
  const { question } = req.body;
  console.log('Question received:', question);

  const [groq, gemini, mistral, openrouter, cohere] = await Promise.all([
    askGroq(question),
    askGemini(question),
    askMistral(question),
    askOpenRouter(question),
    askCohere(question),
  ]);

  const all = [
    { source: 'Groq', answer: groq },
    { source: 'Gemini', answer: gemini },
    { source: 'Mistral', answer: mistral },
    { source: 'OpenRouter', answer: openrouter },
    { source: 'Cohere', answer: cohere },
  ];

  const successful = all.filter(r => r.answer !== null).slice(0, 2);
  console.log('Working AIs:', successful.map(r => r.source));
  res.json({ top3: successful });
});

app.listen(3001, () => console.log('Server running on port 3001'));