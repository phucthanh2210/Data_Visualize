# Design: kiến trúc và luồng xử lý

## Kiến trúc

```text
outputs/Du_lieu_GenAI_Viet_Nam.csv ─┐
                                    ├─> src/genai_vn/pipeline.py ─> outputs/processed/
outputs/Nguon_du_lieu.csv ──────────┘                         └─> outputs/figures/
                                                                  ↑
                                               notebook / CLI runner
```

Dashboard full stack dùng lại cùng pipeline: FastAPI đọc CSV, làm sạch và kiểm định khi nhận yêu cầu; Vite proxy `/api` trong chế độ phát triển, còn bản production được FastAPI phục vụ từ `frontend/dist`.

Dashboard full stack dùng lại cùng pipeline: FastAPI đọc CSV, làm sạch/kiểm định trước khi trả JSON; Vite proxy `/api` trong chế độ phát triển, còn bản production được FastAPI phục vụ từ `frontend/dist`.

## Thành phần

- `outputs/`: dữ liệu tổng hợp ban đầu, danh mục nguồn và sản phẩm được tái tạo.
- `src/genai_vn/pipeline.py`: nạp, làm sạch, kiểm định, xuất bảng và biểu đồ.
- `scripts/run_pipeline.py`: giao diện dòng lệnh để chạy pipeline từ thư mục repo.
- `notebooks/`: trình bày câu hỏi, kiểm tra dữ liệu, kết quả và biểu đồ theo thứ tự học tập.
- `config/project.json`: đường dẫn và chính sách dữ liệu trung tâm.
- `backend/app/`: API chỉ đọc, kiểm tra bộ dữ liệu khi nhận yêu cầu.
- `frontend/`: dashboard tương tác, bảng lọc được, nguồn tham khảo và mô tả 7 bước.
- `backend/app/`: API chỉ đọc, kiểm tra bộ dữ liệu khi khởi động yêu cầu.
- `frontend/`: dashboard tương tác, bảng lọc được, nguồn tham khảo và mô tả 7 bước.
- `docs/`: phạm vi nghiên cứu, thiết kế, phương pháp và cách đọc kết quả.

## Quyết định thiết kế

1. Giữ bảng dạng dài: mỗi dòng là một chỉ số, dễ lọc và nối nguồn.
2. Giữ `Giá trị` dạng số riêng với `Đơn vị`; số chưa công bố thành NA, không thành 0.
3. Giữ cột `Đối tượng / mẫu số` vì các phần trăm khác mẫu số không thể so trực tiếp.
4. Chỉ tạo biểu đồ cột cho các nhóm chỉ số có thể diễn giải; không vẽ line chart thời gian từ các khảo sát không đồng nhất.
5. Không truy cập mạng trong pipeline: dữ liệu đầu vào và danh mục nguồn được đóng gói cùng repo, giúp chạy lại ổn định.

## Luồng lỗi

Pipeline dừng nếu thiếu cột bắt buộc, ID trùng, năm không hợp lệ, tỷ lệ phần trăm ngoài 0–100 hoặc mã nguồn không có trong danh mục. Số liệu thiếu có chủ đích vẫn được giữ NA và báo cáo trong quality report.
