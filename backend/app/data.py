"""Read-only dataset adapter for the dashboard API."""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Any

import pandas as pd

from genai_vn.pipeline import clean_data, load_data, load_sources, validate_data

ROOT = Path(__file__).resolve().parents[2]
DATA_PATH = ROOT / "outputs" / "Du_lieu_GenAI_Viet_Nam.csv"
SOURCES_PATH = ROOT / "outputs" / "Nguon_du_lieu.csv"


def _native(value: Any) -> Any:
    if value is None or pd.isna(value):
        return None
    if hasattr(value, "item"):
        value = value.item()
    return value


@lru_cache(maxsize=1)
def load_dashboard_bundle() -> dict[str, Any]:
    """Load, clean, and validate committed CSV files once per process."""
    raw = load_data(DATA_PATH)
    sources_df = load_sources(SOURCES_PATH)
    clean = clean_data(raw)
    errors = validate_data(clean, sources_df)
    if errors:
        raise RuntimeError("Dashboard data failed validation: " + "; ".join(errors))

    sources = {
        str(row["Nguồn_ID"]): {
            "id": str(row["Nguồn_ID"]),
            "title": str(row["Tổ chức / tài liệu"]),
            "year": int(row["Năm dữ liệu"]) if pd.notna(row["Năm dữ liệu"]) else None,
            "kind": str(row["Loại"]),
            "url": str(row["URL"]),
        }
        for _, row in sources_df.iterrows()
    }

    indicators: list[dict[str, Any]] = []
    for _, row in clean.iterrows():
        source = sources.get(str(row["Nguồn_ID"]), {})
        indicators.append(
            {
                "id": str(row["ID"]),
                "year": int(row["Năm"]) if pd.notna(row["Năm"]) else None,
                "topic": str(row["Chủ đề"]),
                "indicator": str(row["Chỉ số"]),
                "value": _native(row["Giá trị"]),
                "unit": str(row["Đơn vị"]),
                "population": str(row["Đối tượng / mẫu số"]),
                "scope": str(row["Phạm vi"]),
                "data_type": str(row["Loại dữ liệu"]),
                "note": str(row["Ghi chú diễn giải"]),
                "source_id": str(row["Nguồn_ID"]),
                "source_title": source.get("title", "Nguồn không xác định"),
                "source_url": source.get("url", ""),
            }
        )

    return {"indicators": indicators, "sources": list(sources.values()), "raw_count": len(raw)}


def dashboard_payload() -> dict[str, Any]:
    bundle = load_dashboard_bundle()
    indicators = bundle["indicators"]
    return {
        **bundle,
        "filters": {
            "years": sorted({item["year"] for item in indicators if item["year"] is not None}),
            "topics": sorted({item["topic"] for item in indicators}),
        },
        "quality": {
            "validated": True,
            "records": len(indicators),
            "sources": len(bundle["sources"]),
            "missing_values": sum(item["value"] is None for item in indicators),
            "unknown_user_counts": sum(item["topic"] == "Số người dùng" for item in indicators),
        },
        "pipeline": [
            {"step": 1, "title": "Phân tích vấn đề", "status": "complete", "detail": "Xác định câu hỏi, phạm vi Việt Nam và các giới hạn so sánh."},
            {"step": 2, "title": "Thu thập & tạo dữ liệu", "status": "complete", "detail": "Tổng hợp chỉ số công khai và liên kết từng dòng tới nguồn."},
            {"step": 3, "title": "Làm sạch dữ liệu", "status": "complete", "detail": "Chuẩn hóa kiểu dữ liệu, giữ NA và kiểm tra mã nguồn/phạm vi tỷ lệ."},
            {"step": 4, "title": "Chọn loại biểu đồ", "status": "complete", "detail": "Dùng biểu đồ cột cho nhóm chỉ số; tránh dựng chuỗi thời gian không tương thích."},
            {"step": 5, "title": "Chọn công cụ", "status": "complete", "detail": "React, Recharts, FastAPI, pandas và CSV có nguồn."},
            {"step": 6, "title": "Chuẩn bị dữ liệu", "status": "complete", "detail": "API nạp bảng đã kiểm định và cung cấp bộ lọc cho giao diện."},
            {"step": 7, "title": "Tạo biểu đồ", "status": "complete", "detail": "Dashboard hiển thị KPI, so sánh công cụ, mục đích và ứng dụng."},
        ],
    }
