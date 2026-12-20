import hashlib
import json
import os
import sqlite3
import time
from pathlib import Path
from typing import Any, Optional


DEFAULT_DB_PATH = (
    Path("/tmp/super_commuter_flight_cache.db")
    if os.getenv("VERCEL")
    else Path(__file__).resolve().parent.parent / "data" / "flight_cache.db"
)


class FlightCache:
    """Lightweight SQLite cache to avoid burning SerpApi quota on repeated searches."""

    def __init__(self, db_path: Path = DEFAULT_DB_PATH, ttl_hours: Optional[float] = None):
        self.db_path = db_path
        self.ttl_seconds = float(ttl_hours or os.getenv("CACHE_TTL_HOURS", "12")) * 3600
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    def _init_db(self) -> None:
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS flight_queries (
                    cache_key TEXT PRIMARY KEY,
                    payload TEXT NOT NULL,
                    created_at REAL NOT NULL
                )
                """
            )
            conn.commit()

    @staticmethod
    def make_key(params: dict) -> str:
        raw = json.dumps(params, sort_keys=True, separators=(",", ":"))
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    def get(self, params: dict) -> Optional[Any]:
        key = self.make_key(params)
        now = time.time()
        with sqlite3.connect(self.db_path) as conn:
            row = conn.execute(
                "SELECT payload, created_at FROM flight_queries WHERE cache_key = ?",
                (key,),
            ).fetchone()
            if not row:
                return None
            payload, created_at = row
            if now - created_at > self.ttl_seconds:
                conn.execute("DELETE FROM flight_queries WHERE cache_key = ?", (key,))
                conn.commit()
                return None
            return json.loads(payload)

    def set(self, params: dict, value: Any) -> None:
        key = self.make_key(params)
        now = time.time()
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                """
                INSERT OR REPLACE INTO flight_queries (cache_key, payload, created_at)
                VALUES (?, ?, ?)
                """,
                (key, json.dumps(value), now),
            )
            conn.commit()

    def clear(self) -> int:
        with sqlite3.connect(self.db_path) as conn:
            cur = conn.execute("DELETE FROM flight_queries")
            conn.commit()
            return cur.rowcount
