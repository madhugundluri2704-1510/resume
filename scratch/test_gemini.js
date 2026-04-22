const { GoogleGenerativeAI } = require("@google/generative-ai");
const apiKey = "AIzaSyCL06MmKI4uapFNQRlPlyCQSlBeHnGDdew";

async function listModels() {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  try {
    const response = await fetch(url);
    const data = await response.json();
    if (data.models) {
      console.log("Model names:", data.models.map(m => m.name));
    } else {
      console.log("No models found:", data);
    }
  } catch (err) {
    console.error("Error listing models:", err.message);
  }
}

listModels();
