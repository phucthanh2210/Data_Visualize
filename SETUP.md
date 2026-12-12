# Setup và chạy

## Môi trường

- Python 3.10 trở lên
- `pandas`, `matplotlib`; Jupyter để chạy notebook

```bash
python -m venv .venv
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
pip install -e .
```

## Chạy pipeline

Từ thư mục gốc repo:

```bash
python scripts/run_pipeline.py
```

Để chỉ tạo bảng sạch và báo cáo chất lượng, không tạo biểu đồ:

```bash
python scripts/run_pipeline.py --no-figures
```

Kết quả được ghi vào `outputs/processed/` và `outputs/figures/`.

## Notebook

Mở `notebooks/01_GenAI_Viet_Nam.ipynb` từ thư mục repo và chạy các cell theo thứ tự. Dùng môi trường Python đã cài các gói ở trên.
