import math
import re
import threading
from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from typing import Protocol

from app.core.config import Settings


class ResumeUnavailable(Exception):
    """The resume could not be loaded."""

    def __init__(self, message: str = "The resume isn't available right now."):
        super().__init__(message)


@dataclass(frozen=True)
class Chunk:
    text: str
    source: str
    index: int


def load_resume_text(path: Path) -> str:
    try:
        from pypdf import PdfReader

        reader = PdfReader(str(path))
        text = "\n\n".join((page.extract_text() or "") for page in reader.pages)
    except Exception as e:
        raise ResumeUnavailable() from e
    if not text.strip():
        raise ResumeUnavailable()
    return text


def _is_heading(line: str) -> bool:
    s = line.strip()
    return 0 < len(s) <= 40 and (s.isupper() or s.endswith(":")) and any(c.isalpha() for c in s)


def _hard_split(piece: str, max_chars: int, overlap: int) -> list[str]:
    out, start = [], 0
    while start < len(piece):
        end = min(start + max_chars, len(piece))
        if end < len(piece):
            cut = piece.rfind(" ", start + max_chars // 2, end)
            if cut > start:
                end = cut
        out.append(piece[start:end].strip())
        if end >= len(piece):
            break
        start = max(end - overlap, start + 1)
    return [p for p in out if p]


def split_into_chunks(
    text: str, target: int = 700, max_chars: int = 800, overlap: int = 100, source: str = "resume"
) -> list[Chunk]:
    # Pieces: paragraphs split on blank lines, and heading-like lines start a new piece.
    pieces: list[str] = []
    for para in re.split(r"\n\s*\n", text):
        cur: list[str] = []
        for line in para.splitlines():
            if _is_heading(line) and cur:
                pieces.append("\n".join(cur))
                cur = []
            cur.append(line.strip())
        if cur:
            pieces.append("\n".join(cur))
    merged: list[str] = []
    buf = ""
    for p in (p.strip() for p in pieces):
        if not p:
            continue
        if buf and len(buf) + 2 + len(p) <= target:
            buf = f"{buf}\n{p}"
        else:
            if buf:
                merged.append(buf)
            buf = p
    if buf:
        merged.append(buf)
    texts: list[str] = []
    for m in merged:
        texts.extend(_hard_split(m, max_chars, overlap) if len(m) > max_chars else [m])
    return [Chunk(text=t, source=source, index=i) for i, t in enumerate(texts)]


class Retriever(Protocol):
    def search(self, query: str, k: int = 4) -> list[Chunk]: ...


_STOPWORDS = frozenset(
    "a an the of in on at to for and or is are was were be been do does did how what which who whom with by from "
    "as it its this that these those has have had can you your he his him jaydev tell me about many much".split()
)
_SYNONYMS = {
    "years": ["experience", "exp"],
    "year": ["experience", "exp"],
    "exp": ["experience", "years"],
    "experience": ["years", "exp"],
    "certifications": ["certified", "certification", "certs"],
    "certification": ["certified", "certifications", "certs"],
    "certs": ["certified", "certification", "certifications"],
    "certified": ["certification", "certifications"],
}


def _tokens(text: str) -> list[str]:
    return [t for t in re.findall(r"[a-z0-9][a-z0-9+#.\-]*[a-z0-9+#]|[a-z0-9]", text.lower()) if t not in _STOPWORDS]


class KeywordRetriever:
    """Pure-Python BM25 over chunks."""

    def __init__(self, chunks: list[Chunk], k1: float = 1.5, b: float = 0.75):
        self.chunks = chunks
        self.k1, self.b = k1, b
        self._tf = [Counter(_tokens(c.text)) for c in chunks]
        self._len = [sum(tf.values()) for tf in self._tf]
        self._avg = (sum(self._len) / len(chunks)) if chunks else 0.0
        df: Counter[str] = Counter()
        for tf in self._tf:
            df.update(tf.keys())
        n = len(chunks)
        self._idf = {t: math.log(1 + (n - d + 0.5) / (d + 0.5)) for t, d in df.items()}

    def search(self, query: str, k: int = 4) -> list[Chunk]:
        terms = _tokens(query)
        expanded = list(terms)
        for t in terms:
            expanded.extend(_SYNONYMS.get(t, []))
        if not expanded or not self.chunks:
            return []
        scored: list[tuple[float, int]] = []
        for i, tf in enumerate(self._tf):
            score = 0.0
            for t in expanded:
                f = tf.get(t, 0)
                if not f:
                    continue
                denom = f + self.k1 * (1 - self.b + self.b * self._len[i] / (self._avg or 1))
                score += self._idf.get(t, 0.0) * f * (self.k1 + 1) / denom
            if score > 0:
                scored.append((score, i))
        scored.sort(key=lambda x: (-x[0], x[1]))
        return [self.chunks[i] for _, i in scored[:k]]


# SWAP POINT for advanced RAG: implement another class with `search(query, k) -> list[Chunk]`
# (for example an embeddings/vector-store retriever) and return it from get_retriever() below.
# Nothing else (agent, route, UI) needs to change.
_cache_lock = threading.Lock()
_cache: dict[tuple[str, float], Retriever] = {}


def get_retriever(settings: Settings) -> Retriever:
    path = settings.profile_resume_path
    try:
        key = (str(path.resolve()), path.stat().st_mtime)
    except OSError as e:
        raise ResumeUnavailable() from e
    with _cache_lock:
        if key not in _cache:
            _cache.clear()
            _cache[key] = KeywordRetriever(split_into_chunks(load_resume_text(path)))
        return _cache[key]
