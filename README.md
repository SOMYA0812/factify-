# Factify

Factify is a full-stack fact-checking workspace with a React + Vite frontend and a FastAPI backend. The frontend has been rebuilt around a clean Galaxy background, transparent CardNav navigation, dark filled BorderGlow buttons, animated input flows, session insights with graphs, saved results, and local settings.

The backend supports two practical development modes:

- Mock mode: fast setup, no TensorFlow install, deterministic local model fallback.
- LSTM mode: installs the original backend dependencies plus TensorFlow for the actual Keras LSTM path.

## Which One Should I Run?

If you are new and just want to see the app working:

```bat
start-dev.bat
```

If you want the full TensorFlow/LSTM fact-checking path:

```bat
start-full-fact-check.bat
```

The full path can take several minutes on the first run because TensorFlow is large. If it fails during TensorFlow install, install Python 3.10 or 3.11 from python.org, close and reopen your terminal, then run `start-full-fact-check.bat` again.

## Case 1: Quick Full-Stack Dev, Mock Backend

Use this when you want the frontend and backend running quickly without installing TensorFlow.

From the repo root:

```bash
node scripts/dev.mjs
```

On Windows you can also run:

```bat
start-dev.bat
```

What this does:

- creates `backend/venv` if needed
- installs `backend/requirements.mock.txt`
- installs frontend packages if `frontend/node_modules` is missing
- starts FastAPI at `http://localhost:8000`
- starts Vite on the first free port from `5173`
- prints the exact frontend URL
- proxies frontend `/api/*` calls to the backend

Stop both servers with `Ctrl+C`.

## Case 2: Manual Mock Backend + Frontend

Use this if you prefer two terminals.

Terminal 1:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.mock.txt
python -m app.main
```

For macOS/Linux:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.mock.txt
python -m app.main
```

Terminal 2:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal. The default is usually `http://localhost:5173`.

## Case 3: Original Backend Requirements

The original backend dependency list is preserved in:

```text
backend/requirements.txt
```

Install it manually when you want the older broad backend environment:

```bash
cd backend
python -m venv venv-original
venv-original\Scripts\activate
pip install -r requirements.txt
python -m app.main
```

For macOS/Linux:

```bash
cd backend
python3 -m venv venv-original
source venv-original/bin/activate
pip install -r requirements.txt
python -m app.main
```

## Case 4: Actual TensorFlow / LSTM Backend

Use this when you want the real TensorFlow/Keras LSTM path instead of mock mode.

Recommended Python:

- Python 3.10 or 3.11 from python.org, Anaconda, or another CPython distribution with TensorFlow wheels.
- Avoid MSYS Python for this mode; it can force source builds for scientific packages.

### Easiest Full-Stack Start

From the repo root on Windows:

```bat
start-full-fact-check.bat
```

Or with Node directly:

```bash
node scripts/dev-full.mjs
```

This creates `backend/venv-lstm`, installs `backend/requirements.lstm.txt`, starts FastAPI, starts Vite, and prints the frontend URL.

### Manual Full Backend Setup

Install and run manually:

```bash
cd backend
python -m venv venv-lstm
venv-lstm\Scripts\activate
pip install --upgrade pip
pip install -r requirements.lstm.txt
python -m app.main
```

For macOS/Linux:

```bash
cd backend
python3 -m venv venv-lstm
source venv-lstm/bin/activate
pip install --upgrade pip
pip install -r requirements.lstm.txt
python -m app.main
```

You can also ask the one-command runner to use the LSTM requirements and a separate venv:

PowerShell:

```powershell
$env:FACTIFY_BACKEND_REQUIREMENTS = "requirements.lstm.txt"
$env:FACTIFY_BACKEND_VENV = "venv-lstm"
node scripts/dev.mjs
```

cmd:

```bat
set FACTIFY_BACKEND_REQUIREMENTS=requirements.lstm.txt
set FACTIFY_BACKEND_VENV=venv-lstm
node scripts/dev.mjs
```

If TensorFlow is installed and available, `backend/app/models/lstm_model.py` loads or builds the Keras LSTM model. If TensorFlow is not available, the backend falls back to deterministic mock predictions so the API still works for frontend development.

## URLs

- Frontend: printed by Vite, usually `http://localhost:5173`
- Backend API: `http://localhost:8000`
- Health check: `http://localhost:8000/api/health`
- Swagger docs: `http://localhost:8000/docs`

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Backend and model health check |
| `POST` | `/api/verify/text` | Verify pasted text |
| `POST` | `/api/verify/url` | Verify an article URL |
| `POST` | `/api/verify/file` | Verify a PDF or image upload |
| `GET` | `/api/history` | Read verification history |
| `DELETE` | `/api/history/{id}` | Delete a history item |
| `GET` | `/api/bookmarks` | Read saved results |
| `POST` | `/api/bookmarks` | Save a result |
| `DELETE` | `/api/bookmarks/{id}` | Remove a saved result |

## Project Structure

```text
factify/
  backend/
    app/
      main.py
      models/lstm_model.py
      routes/
        verify.py
        history.py
        bookmarks.py
        health.py
      services/fact_checker.py
      utils/text_processor.py
    requirements.txt
    requirements.mock.txt
    requirements.lstm.txt
    start.bat
  frontend/
    src/
      api/client.ts
      components/
        AnimatedList.tsx
        AppBackdrop.tsx
        BorderGlow.tsx
        CardNav.tsx
        Galaxy.tsx
        GlowButton.tsx
        Layout.tsx
        SiteNav.tsx
        VerdictBadge.tsx
      context/
      pages/
        Landing.tsx
        Home.tsx
        Verify.tsx
        Results.tsx
        Dashboard.tsx
        History.tsx
        Bookmarks.tsx
        Profile.tsx
      types/
      utils/
    package.json
    vite.config.ts
  scripts/dev.mjs
  start-dev.bat
```

## Useful Commands

Frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

Backend health after starting the API:

```bash
curl http://localhost:8000/api/health
```

Quick text verification:

```bash
curl -X POST http://localhost:8000/api/verify/text ^
  -H "Content-Type: application/json" ^
  -d "{\"text\":\"Scientists confirm that regular exercise improves mental health according to published research evidence.\"}"
```
