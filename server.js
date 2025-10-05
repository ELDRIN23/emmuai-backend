import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());

const PORT = process.env.PORT || 5000;

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  try {
    // Correct chat completions endpoint
    const groqResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama3-8b-8192",
          messages: [
            { role: "system", content: "You are EmmuAI, a friendly chatbot assistant." },
            { role: "user", content: message },
          ],
          temperature: 1,
          max_completion_tokens: 8192,
        }),
      }
    );

    const data = await groqResponse.json();
    const reply = data.choices?.[0]?.message?.content || "No reply from Groq 😅";

    res.json({ reply });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Failed to connect to Groq API" });
  }
});

app.listen(PORT, () => console.log(`EmmuAI Backend running on port ${PORT}`));
