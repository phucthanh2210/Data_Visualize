# Methodology: thu thập và làm sạch

## Thu thập

Các chỉ số được ghi từ báo cáo khảo sát/tài liệu nguồn vào bảng `outputs/Du_lieu_GenAI_Viet_Nam.csv`. Mỗi dòng mang một ID ổn định và `Nguồn_ID`; chi tiết URL nằm trong `outputs/Nguon_du_lieu.csv`. Google Year in Search được mã hóa thành tín hiệu xếp hạng/nổi bật, không chuyển thành lượt tìm kiếm giả định.

## Làm sạch

1. Giữ tập cột chuẩn hóa theo định nghĩa dữ liệu.
2. Cắt khoảng trắng và gộp nhiều khoảng trắng trong các trường văn bản.
3. Ép `Năm` và `Giá trị` sang kiểu số; giá trị không công bố giữ NA.
4. Loại ID trùng nếu có, giữ lần xuất hiện đầu và ghi số dòng loại trong báo cáo chất lượng.
5. Kiểm tra năm, khoảng tỷ lệ 0–100, ID duy nhất và tham chiếu nguồn.
6. Sắp xếp kết quả theo năm, chủ đề và ID; lưu ở `outputs/processed/`.

## Cách đọc chỉ số

- Mỗi tỷ lệ phải được đọc cùng `Đối tượng / mẫu số`, `Phạm vi` và `Ghi chú diễn giải`.
- Công cụ/mục đích là câu hỏi đa lựa chọn; tổng phần trăm có thể vượt 100%.
- Khảo sát cá nhân về việc đã dùng AI không đồng nghĩa với triển khai chính thức tại trường học hay doanh nghiệp.
- Chỉ báo tìm kiếm là tương đối/xếp hạng; không so với phần trăm khảo sát.
- Giá tham khảo được ghi theo thị trường/đơn vị tiền tệ của nguồn và ngày rà soát; giá có thể thay đổi theo thời điểm. Mức Microsoft 365 Personal có Copilot là giá của gói tích hợp, không phải Copilot độc lập.

## Hạn chế

Nguồn công khai được rà soát chưa cung cấp MAU/WAU theo từng nền tảng tại Việt Nam; khảo sát consumer AI và doanh nghiệp không có cùng mẫu/định nghĩa; doanh nghiệp năm 2026 đo AI nói chung, không chỉ GenAI. Tập dữ liệu phù hợp cho mô tả và biểu đồ có chú thích, chưa phù hợp để ước lượng thị trường toàn quốc hoặc dự báo.
