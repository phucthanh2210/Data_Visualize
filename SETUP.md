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

### Máy cá nhân / VS Code

Mở thư mục gốc repo trong VS Code, chọn kernel của `.venv`, rồi mở `notebooks/01_GenAI_Viet_Nam.ipynb` và chạy cell theo thứ tự. Cell đầu dò đường dẫn repo từ thư mục hiện hành lên trên; `pip install -r requirements.txt` cài các gói cần thiết.

Nếu notebook nằm ngoài repo hoặc kernel có thư mục làm việc khác, đặt biến môi trường trước khi khởi chạy kernel:

```powershell
$env:GENAI_VN_PROJECT_ROOT = "C:\duong-dan\toi\Data_Visualize"
```

### Kaggle

Nhập notebook mới nhất từ GitHub, bật **Settings → Internet**, rồi chạy cell đầu. Cell này tìm repo trong Input dataset trước; nếu chưa có, nó clone nhánh `main` vào `/kaggle/working/Data_Visualize`. Không cần đính kèm repo thủ công khi Kaggle Internet hoạt động. Nếu không bật được Internet, hãy đính kèm repo đầy đủ (gồm `src/` và `outputs/`) thành Input dataset.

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
