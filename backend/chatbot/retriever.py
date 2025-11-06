import json
import os
from openai import OpenAI
from typing import TypedDict, Optional 
import numpy as np

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
class FAQResult(TypedDict):
    answer: str
    score: float

#Load FAQs from JSON file
faq_path = os.path.join(os.path.dirname(__file__), "faq_data.json")
with open(faq_path, "r", encoding="utf-8") as f:
    faq_pairs = json.load(f)

def find_best_faq(user_query: str) -> Optional[FAQResult]:
    """
    Compare user query with FAQ questions and return the best matching answer.
    """
    # Convert all FAQ questions into strings for matching
    questions = [faq["question"] for faq in faq_pairs]

    # Use OpenAI embeddings for semantic similarity
    query_embedding = client.embeddings.create(
        model="text-embedding-3-small",
        input=user_query
    ).data[0].embedding

    faq_embeddings = [
        client.embeddings.create(
            model="text-embedding-3-small",
            input=q
        ).data[0].embedding
        for q in questions
    ]

    # Compute cosine similarity manually
    similarities = [
        np.dot(query_embedding, faq_emb) / (np.linalg.norm(query_embedding) * np.linalg.norm(faq_emb))
        for faq_emb in faq_embeddings
    ]

    # Pick the FAQ with highest similarity
    best_index = int(np.argmax(similarities))
    best_score = similarities[best_index]

    # # Threshold to avoid random matches
    # if best_score > 0.1:
    #     return faq_pairs[best_index]["answer"]

    # return None
    
    return {
        "answer": faq_pairs[best_index]["answer"],
        "score": best_score
    }
