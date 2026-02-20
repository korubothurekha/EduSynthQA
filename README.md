# EduSynthQA 🎓✨

AI-powered educational Question & Answer dataset generator. Upload your educational documents (PDF, TXT, DOCX) and get high-quality Q&A pairs validated by AI.

![Flow](https://img.shields.io/badge/Flow-Frontend→Backend→Gemini-blue)
![Stack](https://img.shields.io/badge/Stack-MERN-green)

## Features

- 📄 **Multi-format Support**: PDF, TXT, DOCX
- 🤖 **AI-Powered Generation**: Uses Google Gemini 1.5 Flash
- ✅ **Auto-Validation**: Validates Q&A pairs against source content
- 🔄 **Smart Regeneration**: Retries up to 3 times if accuracy < 60%
- 📊 **Multiple Question Types**: MCQ, Short Answer, True/False, Fill in the Blanks
- 📥 **PDF Export**: Download your Q&A dataset as a formatted PDF

## Architecture

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│   React     │ ───► │   Express   │ ───► │   Gemini    │
│  Frontend   │ ◄─── │   Backend   │ ◄─── │    API      │
└─────────────┘      └─────────────┘      └─────────────┘
```

## Quick Start

### Prerequisites
- Node.js 18+ 
- Gemini API Key ([Get one here](https://aistudio.google.com/app/apikey))

### 1. Clone & Setup

```bash
cd EDUSYNTHQA
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file in the `server` folder:
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
```

Start the server:
```bash
npm run dev
```

### 3. Setup Frontend

Open a new terminal:
```bash
cd client
npm install
npm start
```

### 4. Open the App

Visit [http://localhost:3000](http://localhost:3000)

## Project Structure

```
EDUSYNTHQA/
├── client/                    # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/        # UI Components
│   │   │   ├── Header.js
│   │   │   ├── FileUpload.js
│   │   │   ├── QuestionTypeSelector.js
│   │   │   ├── GenerationProgress.js
│   │   │   ├── QADisplay.js
│   │   │   └── ErrorDisplay.js
│   │   ├── services/
│   │   │   └── api.js         # API calls
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
├── server/                    # Express Backend
│   ├── controllers/
│   │   └── qaController.js    # Request handlers
│   ├── services/
│   │   ├── fileProcessor.js   # PDF/DOCX/TXT extraction
│   │   └── geminiService.js   # Gemini API integration
│   ├── routes/
│   │   └── qaRoutes.js        # API routes
│   ├── utils/
│   │   ├── chunker.js         # Text chunking
│   │   └── pdfGenerator.js    # PDF export
│   ├── index.js               # Server entry
│   └── package.json
│
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/qa/generate` | Upload file, generate Q&A dataset |
| POST | `/api/qa/export-pdf` | Export Q&A dataset to PDF |
| GET | `/health` | Health check |

## Configuration

### Accuracy Threshold
Default: 60% - Edit in `server/controllers/qaController.js`:
```javascript
const ACCURACY_THRESHOLD = 0.6;
```

### Max Regeneration Attempts
Default: 3 - Edit in `server/controllers/qaController.js`:
```javascript
const MAX_REGENERATION_ATTEMPTS = 3;
```

## Tech Stack

**Frontend:**
- React 18
- Axios
- React Dropzone
- Lucide Icons

**Backend:**
- Node.js
- Express
- Google Generative AI (Gemini)
- Multer (file uploads)
- pdf-parse, mammoth (document processing)
- PDFKit (PDF generation)

---

Built with ❤️ for educators and learners


