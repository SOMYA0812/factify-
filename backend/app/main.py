"""
Factify – FastAPI main application entry point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import verify, history, bookmarks, health

app = FastAPI(
    title="Factify API",
    description="AI-powered fact-checking API using TensorFlow LSTM model",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router,     prefix="/api",       tags=["Health"])
app.include_router(verify.router,     prefix="/api/verify", tags=["Verify"])
app.include_router(history.router,    prefix="/api",        tags=["History"])
app.include_router(bookmarks.router,  prefix="/api",        tags=["Bookmarks"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
