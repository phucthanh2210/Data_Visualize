"""Regression checks for data invariants (run with pytest when requested)."""

from pathlib import Path

from genai_vn.pipeline import clean_data, load_data, load_sources, validate_data


ROOT = Path(__file__).resolve().parents[1]


def test_committed_dataset_passes_core_validation():
    raw = load_data(ROOT / "outputs" / "Du_lieu_GenAI_Viet_Nam.csv")
    sources = load_sources(ROOT / "outputs" / "Nguon_du_lieu.csv")
    clean = clean_data(raw)
    assert validate_data(clean, sources) == []


def test_cleaning_keeps_unpublished_counts_missing():
    raw = load_data(ROOT / "outputs" / "Du_lieu_GenAI_Viet_Nam.csv")
    clean = clean_data(raw)
    counts = clean.loc[clean["Chủ đề"].eq("Số người dùng"), "Giá trị"]
    assert len(counts) == 3
    assert counts.isna().all()
