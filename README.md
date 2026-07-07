# Factify – AI-Powered Fact Checking

> **Uncover the Truth. Stop the Misinformation.**

A full-stack, production-ready fact-checking web application powered by a **TensorFlow LSTM deep learning model**, built with **React + TypeScript + Tailwind CSS** and a **FastAPI** Python backend.

---

## 🏗️ Architecture

```
React Frontend (Vite)
    │
    ▼  HTTP / REST
FastAPI Backend (Python)
    │
    ▼
TensorFlow LSTM Model
    │
    ▼  Pipeline
Input → Tokenisation → Word Embedding → LSTM → Dense → Sigmoid → Prediction
```

---

## 🚀 Quick Start

### 1 – Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### 2 – Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

pip install -r requirements.txt
python -m app.main
# → http://localhost:8000
# → Swagger docs: http://localhost:8000/docs
```

---

## 📁 Project Structure

```
factify/
├── frontend/                    # React + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── api/client.ts        # Axios API client
│   │   ├── components/
│   │   │   ├── Layout.tsx       # Root layout (sidebar + navbar)
│   │   │   ├── Navbar.tsx       # Sticky top navbar
│   │   │   ├── Sidebar.tsx      # Hidden slide-in sidebar
│   │   │   ├── VerdictBadge.tsx # TRUE / PARTIALLY TRUE / FALSE badge
│   │   │   └── ConfidenceRing.tsx # SVG animated ring
│   │   ├── context/AppContext.tsx # Global state
│   │   ├── pages/
│   │   │   ├── Landing.tsx      # Animated particle landing page
│   │   │   ├── Home.tsx         # Search + trending + recent
│   │   │   ├── Verify.tsx       # Text / URL / File input tabs
│   │   │   ├── Results.tsx      # Verdict + sources + credibility
│   │   │   ├── Dashboard.tsx    # Recharts analytics
│   │   │   ├── History.tsx      # Filterable history list
│   │   │   ├── Bookmarks.tsx    # Saved results cards
│   │   │   └── Profile.tsx      # Stats + achievements + settings
│   │   ├── types/index.ts       # Shared TypeScript interfaces
│   │   └── utils/nanoid.ts      # Tiny ID generator
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
└── backend/                     # FastAPI + TensorFlow
    ├── app/
    │   ├── main.py              # FastAPI app + CORS
    │   ├── models/
    │   │   └── lstm_model.py    # TF LSTM model (Embedding→LSTM→Dense→Sigmoid)
    │   ├── routes/
    │   │   ├── verify.py        # POST /api/verify/{text|url|file}
    │   │   ├── history.py       # GET/DELETE /api/history
    │   │   ├── bookmarks.py     # GET/POST/DELETE /api/bookmarks
    │   │   └── health.py        # GET /api/health
    │   ├── services/
    │   │   └── fact_checker.py  # Orchestration + explanation generation
    │   └── utils/
    │       └── text_processor.py # URL scraping, PDF & image extraction
    └── requirements.txt
```

---

## 🧠 AI Pipeline

| Step | Layer | Description |
|------|-------|-------------|
| 1 | Input | Raw text / URL / PDF / Image |
| 2 | Tokenisation | Keras Tokenizer (vocab=10 000) |
| 3 | Word Embedding | Embedding(10000, 128, input_length=300) |
| 4 | LSTM | LSTM(64, dropout=0.2, recurrent_dropout=0.2) |
| 5 | Dense | Dense(32, activation='relu') + Dropout(0.3) |
| 6 | Sigmoid | Dense(1, activation='sigmoid') |
| 7 | Prediction | score ≥ 0.70 → TRUE · 0.40–0.70 → PARTIALLY TRUE · <0.40 → FALSE |

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary | `#a855f7` (neon purple) |
| Background | `#05020f` |
| Glass | `rgba(15,10,30,0.6)` + `backdrop-blur(16px)` |
| Font | Inter + Outfit (Google Fonts) |
| Animations | Float, pulse-neon, spin-slow, fade-in-up, slide-in-left |

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/health` | Health check |
| POST   | `/api/verify/text` | Verify text content |
| POST   | `/api/verify/url`  | Verify article from URL |
| POST   | `/api/verify/file` | Verify PDF or image |
| GET    | `/api/history` | Get verification history |
| DELETE | `/api/history/{id}` | Delete history item |
| GET    | `/api/bookmarks` | Get bookmarks |
| POST   | `/api/bookmarks` | Add bookmark |
| DELETE | `/api/bookmarks/{id}` | Remove bookmark |

Swagger UI: `http://localhost:8000/docs`

---

## 🔧 Tech Stack

**Frontend:** React 18, TypeScript, Tailwind CSS v4, Vite, React Router v6, Framer Motion, Recharts, Lucide React, Axios, React Dropzone

**Backend:** FastAPI, Uvicorn, TensorFlow 2.17, Keras LSTM, NumPy, Scikit-learn, BeautifulSoup4, PyPDF2, Pillow, Pydantic v2
