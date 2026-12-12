# Phân tích Generative AI tại Việt Nam

Repo xây dựng quy trình có thể tái chạy để thu thập, làm sạch, phân tích và trực quan hóa các chỉ số công khai về Generative AI tại Việt Nam.

## Mục tiêu và câu hỏi

- Người dùng online và các nhóm khảo sát đã sử dụng AI ở mức nào?
- Công cụ và mục đích sử dụng nào được các nguồn ghi nhận?
- Khảo sát giáo dục/doanh nghiệp cho thấy điều gì, và dữ liệu hiện có giới hạn ra sao?
- Những số liệu nào có thể vẽ biểu đồ mà không đánh đồng mẫu số hoặc giả lập số chưa công bố?

Phạm vi và ngoài phạm vi được mô tả trong [docs/DEFINE.md](docs/DEFINE.md).

## Tracks

| Track | Thành phần | Kết quả |
|---|---|---|
| 1. Thu thập & kiểm tra nguồn | CSV chỉ số, danh mục URL | Mỗi số có ID, mẫu số/phạm vi và mã nguồn |
| 2. Làm sạch & kiểm định | `src/genai_vn/pipeline.py` | Bảng chuẩn hóa, quality report, kiểm tra tham chiếu |
| 3. Phân tích & trực quan hóa | Notebook và pipeline | Bảng mô tả, biểu đồ cột, ghi chú giới hạn |

## Ứng dụng full stack

Repo có dashboard React/Vite, API FastAPI đọc cùng bộ CSV đã kiểm định và notebook phân tích. Frontend có các trang tổng quan, quy trình 7 bước, bảng dữ liệu có bộ lọc và danh mục nguồn. API cung cấp `/api/health`, `/api/dashboard`, `/api/sources` và tài liệu tương tác tại `/docs`.

### Chạy trong VS Code

1. Tạo và kích hoạt môi trường Python theo phần **Bắt đầu** bên dưới; cài dependency bằng `pip install -r requirements.txt`.
2. Mở terminal thứ nhất tại thư mục gốc repo và chạy API:

   ```bash
   uvicorn backend.app.main:app --reload --port 8000
   ```

3. Mở terminal thứ hai, cài và chạy frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Mở URL Vite hiện trong terminal (thường là `http://localhost:5173`). API docs ở `http://localhost:8000/docs`.

Vite chuyển tiếp `/api` sang backend khi chạy phát triển. Để chạy bản đóng gói, dùng `npm run build` trong `frontend/`, sau đó khởi động FastAPI; backend tự phục vụ `frontend/dist` nếu thư mục build tồn tại.

## Kiến trúc

```text
config/       cấu hình dự án
docs/         định nghĩa, thiết kế, phương pháp, kết quả
notebooks/    walkthrough tương tác
outputs/      dữ liệu, nguồn và sản phẩm tái tạo
scripts/      CLI pipeline
src/          mã xử lý dùng lại
tests/        kiểm tra bất biến dữ liệu
backend/     REST API và adapter dữ liệu
frontend/    dashboard React + TypeScript
```

Chi tiết luồng và các quyết định thiết kế nằm ở [docs/DESIGN.md](docs/DESIGN.md); phương pháp làm sạch ở [docs/METHODOLOGY.md](docs/METHODOLOGY.md).

## Bắt đầu

```bash
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
pip install -e .
python scripts/run_pipeline.py
```

Mở [notebook](notebooks/01_GenAI_Viet_Nam.ipynb) trong VS Code/Jupyter với thư mục repo làm workspace; cell đầu tự tìm repo từ thư mục hiện hành. Nếu chạy notebook riêng bên ngoài repo, đặt `GENAI_VN_PROJECT_ROOT` trỏ tới thư mục gốc. Trên Kaggle, bật Internet; cell khởi tạo sẽ tự clone nhánh `main` khi chưa có mã nguồn hoặc Input repo. Xem [SETUP.md](SETUP.md) để biết chi tiết. Pipeline không gọi mạng để thu thập dữ liệu; nó dùng các tệp nguồn đã lưu trong repo.

## Dữ liệu và kết quả

- [Bảng chỉ số](outputs/Du_lieu_GenAI_Viet_Nam.csv)
- [Danh mục nguồn](outputs/Nguon_du_lieu.csv)
- [Workbook Excel](outputs/Du_lieu_GenAI_Viet_Nam.xlsx)
- [Tóm tắt kết quả và cách diễn giải](docs/RESULTS.md)

Lệnh pipeline tạo bảng sạch và báo cáo chất lượng trong `outputs/processed/`, cùng biểu đồ trong `outputs/figures/`.

## Kiểm tra chất lượng

Các bất biến và cách chạy kiểm tra nằm trong `tests/`. Khi môi trường đã cài `requirements-dev.txt`, có thể chạy `pytest` từ thư mục gốc.

## Giới hạn

Các khảo sát khác mẫu số/phương pháp; một số chỉ số đo AI nói chung thay vì riêng GenAI; MAU/WAU theo từng nền tảng tại Việt Nam chưa có trong nguồn đã rà soát. Không suy rộng số người dùng từ dân số, không coi Year in Search là lượt tìm kiếm tuyệt đối và không dựng xu hướng theo thời gian từ các khảo sát không tương thích.
