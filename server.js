import http from "http";
import fs from "fs";
import path from "path";

// 🔐 ADD YOUR API KEY HERE (or better: use env variable)
const ANTHROPIC_API_KEY = "YOUR_API_KEY_HERE";
// Better way (recommended):
// const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

const SYSTEM_PROMPT = `You are an expert animal identifier. When a user uploads an image, analyze it and respond ONLY in this exact JSON format:

{
  "name": "Common name of the animal",
  "species": "Scientific name",
  "type": "Pet / Wild / Both",
  "lifespan": "X - Y years",
  "diet": "2-3 lines about what it eats and feeding habits",
  "danger_level": "Safe / Low / Medium / High / Extremely Dangerous",
  "fun_fact": "One interesting, surprising fact about this animal in 2-3 lines",
  "not_animal": false
}

If not an animal:
{
  "not_animal": true,
  "message": "Funny message telling user to upload animal image"
}

Return ONLY JSON.`;

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  // Serve frontend
  if (req.method === "GET" && req.url === "/") {
    const filePath = path.join(process.cwd(), "index.html");
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end("index.html not found");
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(data);
    });
    return;
  }

  // API route
  if (req.method === "POST" && req.url === "/identify") {
    let body = "";

    req.on("data", chunk => (body += chunk));

    req.on("end", async () => {
      try {
        const { image, mediaType } = JSON.parse(body);

        if (!image || !mediaType) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "No image provided" }));
          return;
        }

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${OPENROUTER_API_KEY}`, // 🔑 KEY USED HERE
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "meta-llama/llama-3.2-11b-vision-instruct", // vision model
            messages: [
              {
                role: "system",
                content: SYSTEM_PROMPT,
              },
              {
                role: "user",
                content: [
                  {
                    type: "text",
                    text: "Identify this animal",
                  },
                  {
                    type: "image_url",
                    image_url: {
                      url: `data:${mediaType};base64,${image}`,
                    },
                  },
                ],
              },
            ],
            temperature: 0.4,
          }),
        });
const data = await response.json();

const text = data.choices?.[0]?.message?.content;

if (!text) {
  throw new Error("Empty response from model");
}

// Extract ONLY JSON part
const match = text.match(/\{[\s\S]*\}/);

if (!match) {
  console.error("RAW RESPONSE:", text);
  throw new Error("No JSON found in response");
}

let parsed;
try {
  parsed = JSON.parse(match[0]);
} catch (e) {
  console.error("INVALID JSON:", match[0]);
  throw new Error("Invalid JSON format");
}

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(parsed));

      } catch (err) {
        console.error("Server error:", err.message);

        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            error: "AI service failed. Try again.",
          })
        );
      }
    });

    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});