"""
TensorFlow LSTM model for fake-news detection.

Architecture:
  Input → Tokenization → Embedding → LSTM → Dense → Sigmoid → Prediction
"""
import os
import re
import logging

logger = logging.getLogger(__name__)

# ── optional tensorflow import (graceful fallback to mock) ────────────────────
try:
    os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
    import numpy as np
    import tensorflow as tf
    from tensorflow.keras.models import Sequential, load_model
    from tensorflow.keras.layers import (
        Embedding, LSTM, Dense, Dropout, SpatialDropout1D
    )
    from tensorflow.keras.preprocessing.text import Tokenizer
    from tensorflow.keras.preprocessing.sequence import pad_sequences
    TF_AVAILABLE = True
except ImportError:
    TF_AVAILABLE = False
    logger.warning("TensorFlow not installed – running in MOCK mode.")

# ── constants ─────────────────────────────────────────────────────────────────
VOCAB_SIZE   = 10_000
EMBED_DIM    = 128
MAX_LEN      = 300
LSTM_UNITS   = 64
MODEL_PATH   = os.path.join(os.path.dirname(__file__), "saved_model", "factify_lstm.h5")

# ── simple stopword list ──────────────────────────────────────────────────────
_STOPWORDS = {
    "a","an","the","is","it","in","on","at","to","for","of","and","or","but",
    "not","with","this","that","was","are","be","by","as","from","have","has",
}

# ── Singleton model manager ───────────────────────────────────────────────────
class FactifyModel:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialised = False
        return cls._instance

    def initialise(self):
        if self._initialised:
            return
        if TF_AVAILABLE:
            self._build_or_load_model()
        else:
            self._mock_mode = True
        self._initialised = True

    # ── tokenizer helpers ─────────────────────────────────────────────────────
    def _preprocess(self, text: str) -> str:
        text = text.lower()
        text = re.sub(r"http\S+", "", text)
        text = re.sub(r"[^a-z\s]", " ", text)
        tokens = [w for w in text.split() if w not in _STOPWORDS]
        return " ".join(tokens)

    # ── model construction ────────────────────────────────────────────────────
    def _build_model(self) -> "tf.keras.Model":  # type: ignore[name-defined]
        model = Sequential([
            Embedding(VOCAB_SIZE, EMBED_DIM, input_length=MAX_LEN),
            SpatialDropout1D(0.2),
            LSTM(LSTM_UNITS, dropout=0.2, recurrent_dropout=0.2),
            Dense(32, activation="relu"),
            Dropout(0.3),
            Dense(1, activation="sigmoid"),
        ])
        model.compile(
            loss="binary_crossentropy",
            optimizer="adam",
            metrics=["accuracy"],
        )
        return model

    def _build_or_load_model(self):
        self._tokenizer = Tokenizer(num_words=VOCAB_SIZE, oov_token="<OOV>")
        os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)

        if os.path.exists(MODEL_PATH):
            logger.info("Loading saved LSTM model from %s", MODEL_PATH)
            self._model = load_model(MODEL_PATH)
        else:
            logger.info("No saved model found – building & training on synthetic data…")
            self._model = self._build_model()
            self._train_synthetic()
            self._model.save(MODEL_PATH)

        self._mock_mode = False

    def _train_synthetic(self):
        """Train on small synthetic dataset so the model has valid weights."""
        real_samples = [
            "Scientists confirm climate change is accelerating due to carbon emissions",
            "New study shows vaccines are safe and effective against diseases",
            "Government announces new economic policy to reduce inflation",
            "Research proves exercise improves mental health significantly",
            "WHO reports global vaccination rates improving worldwide",
        ]
        fake_samples = [
            "Scientists secretly hide cure for cancer to earn more money",
            "Vaccines contain microchips to track citizens location",
            "The earth is flat and governments are hiding the truth",
            "Drinking bleach cures all diseases according to doctors",
            "Aliens control world leaders and are planning an invasion",
        ]
        texts  = real_samples + fake_samples
        labels = [1] * len(real_samples) + [0] * len(fake_samples)
        cleaned = [self._preprocess(t) for t in texts]

        self._tokenizer.fit_on_texts(cleaned)
        seqs  = self._tokenizer.texts_to_sequences(cleaned)
        X     = pad_sequences(seqs, maxlen=MAX_LEN, padding="post", truncating="post")
        y     = np.array(labels, dtype=np.float32)

        self._model.fit(X, y, epochs=5, batch_size=4, verbose=0)

    # ── public predict API ────────────────────────────────────────────────────
    def predict(self, text: str) -> dict:
        if not self._initialised:
            self.initialise()

        if getattr(self, "_mock_mode", False):
            return self._mock_predict(text)

        cleaned = self._preprocess(text)
        seq = self._tokenizer.texts_to_sequences([cleaned])
        X   = pad_sequences(seq, maxlen=MAX_LEN, padding="post", truncating="post")
        raw = float(self._model.predict(X, verbose=0)[0][0])

        # raw ≈ 1 → REAL news, raw ≈ 0 → FAKE news
        if raw >= 0.70:
            verdict    = "TRUE"
            confidence = raw
        elif raw >= 0.40:
            verdict    = "PARTIALLY TRUE"
            confidence = 0.40 + (raw - 0.40) * 0.5
        else:
            verdict    = "FALSE"
            confidence = 1.0 - raw

        return {
            "verdict":    verdict,
            "confidence": round(confidence * 100, 1),
            "raw_score":  round(raw, 4),
        }

    def _mock_predict(self, text: str) -> dict:
        """Deterministic mock when TF is unavailable."""
        import hashlib
        h = int(hashlib.md5(text.encode()).hexdigest(), 16)
        val = (h % 100) / 100.0
        if val >= 0.65:
            return {"verdict": "TRUE",           "confidence": round(65 + val * 35, 1), "raw_score": val}
        elif val >= 0.35:
            return {"verdict": "PARTIALLY TRUE", "confidence": round(40 + val * 25, 1), "raw_score": val}
        else:
            return {"verdict": "FALSE",          "confidence": round(60 + (1 - val) * 40, 1), "raw_score": val}


# global singleton
factify_model = FactifyModel()
