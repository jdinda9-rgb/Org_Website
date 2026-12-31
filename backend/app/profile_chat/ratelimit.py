import threading
import time
from collections import deque
from typing import Callable


class RateLimiter:
    """In-memory sliding window limiter: `limit` hits per `window` seconds per key."""

    def __init__(self, limit: int = 10, window: float = 60, clock: Callable[[], float] = time.monotonic):
        self.limit = limit
        self.window = window
        self._clock = clock
        self._hits: dict[str, deque[float]] = {}
        self._lock = threading.Lock()

    def check(self, key: str) -> bool:
        now = self._clock()
        with self._lock:
            for k in [k for k, q in self._hits.items() if not q or now - q[-1] >= self.window]:
                del self._hits[k]
            q = self._hits.setdefault(key, deque())
            while q and now - q[0] >= self.window:
                q.popleft()
            if len(q) >= self.limit:
                return False
            q.append(now)
            return True
