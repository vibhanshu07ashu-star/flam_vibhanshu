# AI Study Assistant - Frontend Internship Assignment

An interactive, responsive study assistant React application designed to transform free-form notes or topics into custom flashcards and multiple-choice quizzes. Built with Vite, React (hooks), and a secure Node/Express proxy server connected to the Gemini API.

## Features

1. **Dashboard & Presets**: Paste custom notes, adjust difficulty levels (Easy, Medium, Hard), and select output modes. Presets (React Hooks, Photosynthesis, Web Security) are available for 1-click testing.
2. **Interactive 3D Flashcards**: Study terms with keyboard shortcuts (Space to flip, Left/Right arrows to navigate). Users can mark cards as "Mastered" or "Needs Practice" and review only practice cards.
3. **Multiple-Choice Quizzes**: Take quizzes with instant visual feedback (green for correct, red for incorrect) and detailed explanations. Summary screens aggregate scores, and users can **re-test only their incorrect answers**.
4. **AI Error Simulator (Chaos Mode)**: Evaluate UI stability by simulating failure states:
   - Malformed JSON (parser crash prevention)
   - Incorrect JSON Schema (missing or mismatched fields)
   - Empty response
   - Request timeout (aborted by client after 10 seconds)
   - 500 Server Error
5. **Secure Proxy Server**: A local Node/Express proxy ensures LLM API keys are never shipped in frontend builds. Keys can be set in a `.env` file or supplied via an in-memory override header in the UI.

---

## Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm (v9 or higher)

### Setup & Installation
1. Clone or extract the project to your workspace directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Configure your Gemini API key in a `.env` file at the root:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *Note: If you do not create a `.env` file, you can also paste your API key directly in the web application's **Settings** panel.*

### Running the App
Start the frontend dev server and the backend proxy server concurrently:
```bash
npm run dev
```
The React frontend runs at [http://localhost:5173](http://localhost:5173) and the backend server runs at [http://localhost:3001](http://localhost:3001).

---

## AI-Usage Note
This project was developed with the assistance of **Antigravity (built by Google DeepMind)**. 
- **What AI was used for**: Bootstrapping initial React component boilerplates, generating the unified `index.css` system, and formatting the Express server proxy logic.
- **What was built manually/customized**: Refining state management (tracking mastered cards, incorrect quiz indices), implementing the `AbortController` request cancellation pattern, enforcing the JSON parser schema validator, and developing the "Chaos Mode" simulator to test each of the five required error conditions.

---

## Known Limitations
1. **Gemini API Rate Limits**: The free tier of the Gemini API has a rate limit. If exceeded, the app will display a friendly "Resource Exhausted" error message instead of crashing.
2. **Context Window Size**: Copy-pasting extremely long PDFs or textbooks may exceed the model prompt limits. An input character counter is provided to help guide the user.
3. **Local Storage Security**: Storing the API Key in local storage is convenient for development and local usage, but would not be used in a public production build (which would rely on a centralized session-based authentication backend).

---

## Time Spent
Total time spent: **~3.5 hours**
- **Planning & Architecture Design**: 45 mins
- **Backend Setup & API Integration**: 45 mins
- **Frontend Core Components**: 1 hour
- **Error Handling & Chaos Mode Simulation**: 45 mins
- **Verification & Styling Polish**: 30 mins
