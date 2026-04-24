from sentence_transformers import SentenceTransformer
import faiss
import numpy as np

model = SentenceTransformer("all-MiniLM-L6-v2")

# Knowledge base
documents = [
    "High drift indicates data distribution shift. Retraining is required.",
    "Latency spike may indicate system overload.",
    "Accuracy drop means model is not generalizing well.",
    "Low drift and high accuracy indicate a healthy system.",
]

embeddings = model.encode(documents)

index = faiss.IndexFlatL2(embeddings.shape[1])
index.add(np.array(embeddings))


def get_explanation(query: str):
    query_vec = model.encode([query])
    D, I = index.search(np.array(query_vec), k=1)
    return documents[I[0][0]]