"""Retrieval-augmented helpers over the platform's own knowledge (courses, roles, jobs).

Uses a lightweight TF-IDF style scorer so no external vector database is needed.
Swap ``KnowledgeIndex`` for embeddings + pgvector when the corpus grows.
"""

from collections import Counter
from dataclasses import dataclass
from math import log

import re

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "how", "in", "is", "it",
    "of", "on", "or", "that", "the", "this", "to", "what", "when", "which", "with", "you",
    "your", "i", "my", "me", "we", "can", "do", "does", "should",
}


def tokenize(text: str) -> list[str]:
    return [t for t in re.findall(r"[a-z0-9+#.]+", (text or "").lower()) if t not in STOPWORDS]


@dataclass
class Document:
    doc_id: str
    text: str
    payload: dict


class KnowledgeIndex:
    def __init__(self, documents: list[Document]):
        self.documents = documents
        self._tokens = [Counter(tokenize(d.text)) for d in documents]
        self._df: Counter = Counter()
        for tokens in self._tokens:
            for term in tokens:
                self._df[term] += 1
        self._n = max(len(documents), 1)

    def _idf(self, term: str) -> float:
        return log((self._n + 1) / (self._df.get(term, 0) + 1)) + 1

    def search(self, query: str, k: int = 5) -> list[tuple[float, Document]]:
        q = Counter(tokenize(query))
        if not q:
            return []
        scored = []
        for doc, tokens in zip(self.documents, self._tokens):
            score = 0.0
            for term, q_count in q.items():
                if term in tokens:
                    tf = tokens[term] / (sum(tokens.values()) or 1)
                    score += q_count * tf * self._idf(term) ** 2
            if score > 0:
                scored.append((score, doc))
        scored.sort(key=lambda pair: pair[0], reverse=True)
        return scored[:k]


def build_index(documents: list[Document]) -> KnowledgeIndex:
    return KnowledgeIndex(documents)
