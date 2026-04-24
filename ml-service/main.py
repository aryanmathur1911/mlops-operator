from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np
from sklearn.ensemble import IsolationForest

from rag import get_explanation

app = FastAPI()

# -------------------------
# Dummy training data
# -------------------------
# Normal behavior baseline
X_train = np.random.normal(loc=0.0, scale=1.0, size=(200, 3))

model = IsolationForest(contamination=0.1)
model.fit(X_train)

# -------------------------
# Request schema
# -------------------------
class Metrics(BaseModel):
    accuracy: float
    drift: float
    latency: float

# -------------------------
# Prediction API
# -------------------------
@app.post("/predict")
def predict(metrics: Metrics):
    X = np.array([[metrics.accuracy, metrics.drift, metrics.latency / 500]])

    prediction = model.predict(X)[0]

    if prediction == -1:
        explanation = get_explanation("high drift and low accuracy")
        return {
            "status": "anomaly",
            "risk": "high",
            "explanation": explanation
        }
    else:
        explanation = get_explanation("healthy system")
        return {
            "status": "normal",
            "risk": "low",
            "explanation": explanation
        }