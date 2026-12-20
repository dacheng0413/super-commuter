import os
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.cache import FlightCache
from app.models import CommuteSearchRequest, CommuteSearchResponse
from app.services.commute_planner import plan_commute


load_dotenv()

app = FastAPI(
    title="Super Commuter API",
    description="Multi-week flight & budget stay planner for super commuters",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

cache = FlightCache()


def _resolve_api_key(header_key: Optional[str]) -> Optional[str]:
    if header_key and header_key.strip():
        return header_key.strip()
    env_key = os.getenv("SERPAPI_API_KEY", "").strip()
    if env_key and env_key != "your_serpapi_api_key_here":
        return env_key
    return None


@app.get("/api/health")
def health() -> dict:
    return {
        "status": "ok",
        "serpapi_configured": _resolve_api_key(None) is not None,
    }


@app.post("/api/search", response_model=CommuteSearchResponse)
async def search_commute(
    req: CommuteSearchRequest,
    x_serpapi_key: Optional[str] = Header(default=None, alias="X-SerpApi-Key"),
) -> CommuteSearchResponse:
    api_key = _resolve_api_key(x_serpapi_key)
    try:
        return await plan_commute(req, serpapi_key=api_key, cache=cache)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/cache/clear")
def clear_cache() -> dict:
    deleted = cache.clear()
    return {"cleared_entries": deleted}
