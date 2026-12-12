"""Load, clean, validate, summarize, and plot the collected indicator dataset."""

from __future__ import annotations

from pathlib import Path

import pandas as pd

DATA_COLUMNS = [
    "ID", "Năm", "Chủ đề", "Chỉ số", "Giá trị", "Đơn vị",
    "Đối tượng / mẫu số", "Phạm vi", "Loại dữ liệu", "Ghi chú diễn giải", "Nguồn_ID",
]
SOURCE_COLUMNS = ["Nguồn_ID", "Tổ chức / tài liệu", "Năm dữ liệu", "Loại", "URL"]
TEXT_COLUMNS = [
    "ID", "Chủ đề", "Chỉ số", "Đơn vị", "Đối tượng / mẫu số", "Phạm vi",
    "Loại dữ liệu", "Ghi chú diễn giải", "Nguồn_ID",
]


def load_data(path: str | Path) -> pd.DataFrame:
    """Read the collected indicator table while preserving IDs and empty values."""
    return pd.read_csv(path, encoding="utf-8-sig", dtype={"ID": "string", "Nguồn_ID": "string"})


def load_sources(path: str | Path) -> pd.DataFrame:
    """Read the source registry."""
    return pd.read_csv(path, encoding="utf-8-sig", dtype={"Nguồn_ID": "string"})


def clean_data(data: pd.DataFrame) -> pd.DataFrame:
    """Normalize whitespace and types; keep unpublished values missing (NA).

    Duplicate IDs are removed by keeping the first occurrence. Callers should
    review the duplicate count before accepting the output.
    """
    missing_columns = sorted(set(DATA_COLUMNS) - set(data.columns))
    if missing_columns:
        raise ValueError(f"Missing required columns: {missing_columns}")

    clean = data.loc[:, DATA_COLUMNS].copy()
    for column in TEXT_COLUMNS:
        clean[column] = (
            clean[column]
            .astype("string")
            .str.replace(r"\s+", " ", regex=True)
            .str.strip()
            .replace("", pd.NA)
        )
    clean["Năm"] = pd.to_numeric(clean["Năm"], errors="coerce").astype("Int64")
    clean["Giá trị"] = pd.to_numeric(clean["Giá trị"], errors="coerce")
    clean = clean.drop_duplicates(subset=["ID"], keep="first")
    return clean.sort_values(["Năm", "Chủ đề", "ID"], na_position="last").reset_index(drop=True)


def validate_data(data: pd.DataFrame, sources: pd.DataFrame) -> list[str]:
    """Return validation errors; an empty list means the core checks passed."""
    errors: list[str] = []
    missing_columns = sorted(set(DATA_COLUMNS) - set(data.columns))
    if missing_columns:
        return [f"Thiếu cột bắt buộc: {missing_columns}"]
    if data["ID"].isna().any() or data["ID"].astype("string").str.strip().eq("").any():
        errors.append("Có ID bị thiếu hoặc rỗng.")
    duplicated = data.loc[data["ID"].duplicated(keep=False), "ID"].dropna().unique().tolist()
    if duplicated:
        errors.append(f"ID trùng: {duplicated}")
    bad_year = data["Năm"].isna() | ~data["Năm"].between(1900, 2100)
    if bad_year.any():
        errors.append(f"Năm không hợp lệ ở {int(bad_year.sum())} dòng.")
    percent = data["Đơn vị"].astype("string").eq("%")
    bad_percent = percent & (data["Giá trị"].isna() | ~data["Giá trị"].between(0, 100))
    if bad_percent.any():
        errors.append(f"Tỷ lệ phần trăm thiếu hoặc ngoài khoảng 0–100 ở {int(bad_percent.sum())} dòng.")
    known_sources = set(sources["Nguồn_ID"].dropna().astype(str)) if "Nguồn_ID" in sources else set()
    unknown = sorted(set(data["Nguồn_ID"].dropna().astype(str)) - known_sources)
    if unknown:
        errors.append(f"Mã nguồn không tồn tại trong danh mục: {unknown}")
    return errors


def data_quality_report(raw: pd.DataFrame, clean: pd.DataFrame) -> pd.DataFrame:
    """Summarize row counts, duplicates, missing fields, and types for documentation."""
    return pd.DataFrame(
        [
            ("rows_before", len(raw)),
            ("rows_after", len(clean)),
            ("duplicate_ids_removed", len(raw) - len(clean)),
            ("missing_numeric_values_after_cleaning", int(clean["Giá trị"].isna().sum())),
            ("unknown_user_count_rows", int(clean["Chủ đề"].eq("Số người dùng").sum())),
        ],
        columns=["check", "value"],
    )


def make_figures(data: pd.DataFrame, output_dir: str | Path) -> list[Path]:
    """Create only charts supported by the observed data; returns written paths."""
    import matplotlib.pyplot as plt

    target = Path(output_dir)
    target.mkdir(parents=True, exist_ok=True)
    written: list[Path] = []

    chart_specs = [
        ("Công cụ", "Công cụ AI được sử dụng", "Tỷ lệ người trả lời khảo sát (%)", "01_cong_cu_ai.png"),
        ("Mục đích", "Mục đích sử dụng AI", "Tỷ lệ người dùng AI được khảo sát (%)", "02_muc_dich.png"),
    ]
    for topic, title, xlabel, filename in chart_specs:
        frame = data.loc[data["Chủ đề"].eq(topic) & data["Giá trị"].notna()].copy()
        if topic == "Mục đích":
            # Keep only the two measures from the same Decision Lab survey.
            # Public First (D024) uses a different sample and question wording.
            frame = frame.loc[frame["ID"].isin(["D004", "D005"])]
        if frame.empty:
            continue
        if topic == "Công cụ":
            frame["Nhãn"] = frame["Chỉ số"].str.replace(" đã sử dụng", "", regex=False)
        else:
            frame["Nhãn"] = frame["Chỉ số"]
        frame = frame.sort_values("Giá trị")
        fig, ax = plt.subplots(figsize=(10, max(3.5, len(frame) * 0.65)))
        ax.barh(frame["Nhãn"], frame["Giá trị"], color="#176B87")
        ax.set(xlabel=xlabel, title=title, xlim=(0, 100))
        ax.grid(axis="x", alpha=0.2)
        fig.tight_layout()
        path = target / filename
        fig.savefig(path, dpi=160, bbox_inches="tight")
        plt.close(fig)
        written.append(path)

    business = data.loc[
        data["Chủ đề"].eq("Doanh nghiệp")
        & data["Năm"].eq(2026)
        & data["Đơn vị"].eq("%")
        & data["Giá trị"].notna()
    ].sort_values("Giá trị")
    if not business.empty:
        fig, ax = plt.subplots(figsize=(10, max(3.5, len(business) * 0.65)))
        ax.barh(business["Chỉ số"], business["Giá trị"], color="#5B5F97")
        ax.set(xlabel="Tổ chức/doanh nghiệp được khảo sát (%)", title="Mức độ áp dụng AI tại doanh nghiệp — 2026", xlim=(0, 100))
        ax.grid(axis="x", alpha=0.2)
        fig.tight_layout()
        path = target / "03_doanh_nghiep_ai_2026.png"
        fig.savefig(path, dpi=160, bbox_inches="tight")
        plt.close(fig)
        written.append(path)
    return written


def run_pipeline(root: str | Path, *, figures: bool = True) -> dict[str, object]:
    """Run load → clean → validate → export and optionally create figures."""
    root = Path(root)
    raw = load_data(root / "outputs" / "Du_lieu_GenAI_Viet_Nam.csv")
    sources = load_sources(root / "outputs" / "Nguon_du_lieu.csv")
    clean = clean_data(raw)
    errors = validate_data(clean, sources)
    if errors:
        raise ValueError("Kiểm tra dữ liệu thất bại:\n- " + "\n- ".join(errors))

    processed_dir = root / "outputs" / "processed"
    processed_dir.mkdir(parents=True, exist_ok=True)
    clean_path = processed_dir / "Du_lieu_GenAI_Viet_Nam_clean.csv"
    clean.to_csv(clean_path, index=False, encoding="utf-8-sig")
    report = data_quality_report(raw, clean)
    report.to_csv(processed_dir / "data_quality_report.csv", index=False, encoding="utf-8-sig")
    figures_written = make_figures(clean, root / "outputs" / "figures") if figures else []
    return {"data": clean, "sources": sources, "quality_report": report, "clean_path": clean_path, "figures": figures_written}
