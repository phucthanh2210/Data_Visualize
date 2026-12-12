# Setup và chạy

## Môi trường

- Python 3.10 trở lên
- `pandas`, `matplotlib`, `fastapi`, `uvicorn`; Jupyter để chạy notebook
- Node.js 20.19+ và npm để chạy dashboard web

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

## Dashboard full stack

Từ thư mục gốc repo, chạy API trong terminal thứ nhất:

```bash
uvicorn backend.app.main:app --reload --port 8000
```

Trong terminal thứ hai:

```bash
cd frontend
npm install
npm run dev
```

Mở `http://localhost:5173`; API docs ở `http://localhost:8000/docs`. Vite chuyển tiếp các yêu cầu `/api` sang FastAPI.

Để chạy bản build qua FastAPI:

```bash
cd frontend
npm run build
cd ..
uvicorn backend.app.main:app --port 8000
```

Sau khi có `frontend/dist`, FastAPI phục vụ giao diện và API trên cùng host.
