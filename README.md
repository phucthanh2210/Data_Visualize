# Phân tích Generative AI tại Việt Nam

Repo lưu bộ dữ liệu đã thu thập, làm sạch và notebook phân tích xu hướng sử dụng AI tạo sinh tại Việt Nam.

## Quy trình

1. **Thu thập:** tổng hợp các chỉ số công khai từ báo cáo khảo sát, Google Year in Search và trang giá dịch vụ; mỗi dòng gắn mã nguồn.
2. **Làm sạch:** chuẩn hóa trường và kiểu dữ liệu, xử lý trùng lặp/giá trị thiếu, kiểm tra tỷ lệ phần trăm và tính hợp lệ của mã nguồn.
3. **Phân tích:** mô tả mức độ sử dụng, công cụ, mục đích và mức độ ứng dụng trong giáo dục/doanh nghiệp.
4. **Trực quan hóa:** tạo biểu đồ cột phù hợp với các số liệu chéo hiện có; không vẽ chuỗi xu hướng khi kỳ/mẫu khảo sát không đồng nhất.

## Tệp chính

- [`notebooks/01_GenAI_Viet_Nam.ipynb`](notebooks/01_GenAI_Viet_Nam.ipynb): notebook quy trình từ kiểm tra dữ liệu đến biểu đồ và xuất bảng sạch.
- [`outputs/Du_lieu_GenAI_Viet_Nam.csv`](outputs/Du_lieu_GenAI_Viet_Nam.csv): bảng chỉ số tổng hợp.
- [`outputs/Nguon_du_lieu.csv`](outputs/Nguon_du_lieu.csv): danh mục nguồn và liên kết.
- [`outputs/Du_lieu_GenAI_Viet_Nam.xlsx`](outputs/Du_lieu_GenAI_Viet_Nam.xlsx): workbook có dữ liệu, nguồn và hướng dẫn đọc.

## Chạy notebook

Cần Python 3, Jupyter, `pandas` và `matplotlib`. Mở notebook từ thư mục repo hoặc `notebooks/`, sau đó chạy tuần tự các cell. Notebook xuất `outputs/Du_lieu_GenAI_Viet_Nam_clean.csv`.

## Giới hạn dữ liệu

Các nguồn khảo sát có mẫu số và phương pháp khác nhau; số người dùng hoạt động theo từng nền tảng ở Việt Nam chưa có trong nguồn rà soát; khảo sát doanh nghiệp có chỉ số AI nói chung, không riêng GenAI. Xem các ghi chú ngay trong workbook/notebook trước khi so sánh hoặc diễn giải.
