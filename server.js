import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// JSON Schema definition for Gemini API structured output
const geminiSchema = {
  type: "OBJECT",
  properties: {
    flashcards: {
      type: "ARRAY",
      description: "A list of flashcards for studying. Empty if flashcard mode is not requested.",
      items: {
        type: "OBJECT",
        properties: {
          id: { type: "STRING" },
          question: { type: "STRING" },
          answer: { type: "STRING" }
        },
        required: ["id", "question", "answer"]
      }
    },
    quiz: {
      type: "ARRAY",
      description: "A list of multiple-choice quiz questions. Empty if quiz mode is not requested.",
      items: {
        type: "OBJECT",
        properties: {
          id: { type: "STRING" },
          question: { type: "STRING" },
          options: {
            type: "ARRAY",
            items: { type: "STRING" }
          },
          correctOptionIndex: { type: "INTEGER" },
          explanation: { type: "STRING" }
        },
        required: ["id", "question", "options", "correctOptionIndex", "explanation"]
      }
    }
  },
  required: ["flashcards", "quiz"]
};

// GET endpoint to check if API key is configured in the environment
app.get('/api/key-status', (req, res) => {
  res.json({
    isKeyConfigured: !!process.env.GEMINI_API_KEY
  });
});

// POST endpoint to handle generation
app.post('/api/generate', async (req, res) => {
  const { topic, notes, difficulty, mode, numCards, numQuestions } = req.body;
  const chaosMode = req.headers['x-chaos-mode'] || 'none';
  
  // Resolve API Key: prioritize client override header, then fall back to environment variable
  const apiKey = req.headers['x-api-key'] || process.env.GEMINI_API_KEY;

  // Handle Chaos Mode 1: 500 Server Error (Bypasses API Key validation)
  if (chaosMode === '500') {
    return res.status(500).json({
      error: "Chaos Mode: Internal Server Error",
      message: "This is a simulated 500 error triggered by Chaos Mode."
    });
  }

  // Handle Chaos Mode 3: Malformed JSON (Bypasses API Key validation)
  if (chaosMode === 'malformed') {
    const malformedPayload = '{"flashcards": [{"id": "fc_1", "question": "What is 1+1?", "answer": "2"}], "quiz": [] } } !!! {"corrupt": true';
    return res.status(200).send(malformedPayload);
  }

  // Handle Chaos Mode 4: Wrong Schema (Bypasses API Key validation)
  if (chaosMode === 'schema') {
    const badSchemaJson = {
      title: `Study material for ${topic}`,
      cards: [
        { q: "What is this?", a: "This is a wrong schema card." }
      ],
      questionsList: [
        { prompt: "Is this correct?", choices: ["Yes", "No"], answer: "No" }
      ]
    };
    return res.json(badSchemaJson);
  }

  // Handle Chaos Mode 5: Empty states (Bypasses API Key validation)
  if (chaosMode === 'empty') {
    return res.json({
      flashcards: [],
      quiz: []
    });
  }

  // Handle Chaos Mode 2: Slow Response / Timeout (Bypasses API Key validation, delays 15 seconds)
  if (chaosMode === 'timeout') {
    await new Promise(resolve => setTimeout(resolve, 15000));
    // Since client aborts after 10s, this usually won't reach client. If it does, return mock.
    return res.json({ flashcards: [], quiz: [] });
  }

  // Standard API call requiring active API Key
  if (!apiKey) {
    return res.status(401).json({
      error: "API Key Required",
      message: "Please configure GEMINI_API_KEY in your .env file or enter it in the app settings panel."
    });
  }

  try {
    const promptText = `
Generate study materials on the following topic or notes.
Difficulty Level: ${difficulty}
Requested Mode: ${mode}

Topic/Notes:
${notes || topic}

Provide:
${mode === 'both' || mode === 'flashcards' ? `- Exactly ${numCards || 5} flashcards (with distinct 'id', 'question', 'answer' fields).` : ''}
${mode === 'both' || mode === 'quiz' ? `- Exactly ${numQuestions || 5} multiple-choice quiz questions (with distinct 'id', 'question', 'options' array containing 4 answers, 'correctOptionIndex' 0-indexed, and a helpful 'explanation' field).` : ''}

You MUST follow the schema exactly.
`;

    // Construct Gemini API call
    // Using gemini-3.1-flash-lite as the fast, cost-efficient, and reliable model
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${apiKey}`;
    
    let response;
    let retries = 3;
    let delay = 1000;
    let lastError = null;

    for (let i = 0; i < retries; i++) {
      try {
        response = await fetch(geminiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: promptText }
                ]
              }
            ],
            generationConfig: {
              responseMimeType: "application/json",
              responseSchema: geminiSchema,
              temperature: 0.7
            }
          })
        });

        if (response.ok) {
          lastError = null;
          break;
        }

        const errorText = await response.text();
        lastError = new Error(`Gemini API returned status ${response.status}: ${errorText}`);
        
        console.warn(`Attempt ${i + 1} failed. Status: ${response.status}, Error: ${errorText}`);

        if (response.status === 503 || response.status === 429 || response.status >= 500) {
          if (i < retries - 1) {
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 2;
            continue;
          }
        }
        break;
      } catch (fetchErr) {
        lastError = fetchErr;
        console.warn(`Attempt ${i + 1} encountered connection error:`, fetchErr);
        if (i < retries - 1) {
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2;
          continue;
        }
        break;
      }
    }

    if (lastError) {
      throw lastError;
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      throw new Error("Gemini API returned an empty response candidate.");
    }

    // Parse to ensure it is valid JSON before sending
    const parsedJson = JSON.parse(rawText.trim());

    // Return the clean JSON
    res.json(parsedJson);

  } catch (err) {
    console.error("Backend Error:", err);
    res.status(500).json({
      error: "Generation Failed",
      message: err.message || "An unexpected error occurred while calling the AI model."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
