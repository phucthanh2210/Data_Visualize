"""FastAPI service and static frontend host for the GenAI Vietnam dashboard."""

from __future__ import annotations

import os
from pathlib import Path

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .data import ROOT, dashboard_payload

app = FastAPI(
    title="GenAI Vietnam Dashboard API",
    description="Read-only, source-linked indicators for Generative AI in Vietnam.",
    version="1.0.0",
)

origins = os.getenv("DASHBOARD_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in origins if origin.strip()],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/api/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/dashboard", tags=["dashboard"])
def dashboard(
    year: int | None = Query(default=None, ge=2000, le=2100),
    topic: str | None = Query(default=None, min_length=1, max_length=80),
    search: str | None = Query(default=None, max_length=160),
) -> dict:
    try:
        payload = dashboard_payload()
    except (OSError, RuntimeError, ValueError) as error:
        raise HTTPException(status_code=503, detail=f"Không thể nạp dữ liệu: {error}") from error

    indicators = payload["indicators"]
    if year is not None:
        indicators = [item for item in indicators if item["year"] == year]
    if topic:
        indicators = [item for item in indicators if item["topic"] == topic]
    if search:
        needle = search.casefold()
        indicators = [
            item for item in indicators
            if needle in " ".join(str(item.get(key, "")) for key in ("indicator", "topic", "note", "source_title")).casefold()
        ]

    payload["indicators"] = indicators
    return payload


@app.get("/api/sources", tags=["data"])
def sources() -> list[dict]:
    try:
        return dashboard_payload()["sources"]
    except (OSError, RuntimeError, ValueError) as error:
        raise HTTPException(status_code=503, detail=f"Không thể nạp nguồn: {error}") from error


frontend_dist = ROOT / "frontend" / "dist"
if frontend_dist.is_dir():
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
