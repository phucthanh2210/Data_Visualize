# Dashboard GenAI Việt Nam

Frontend React + TypeScript cho dự án dữ liệu Generative AI tại Việt Nam. Giao diện đọc dữ liệu từ API `/api/dashboard` và `/api/sources`.

Từ thư mục gốc repo, chạy backend bằng `uvicorn backend.app.main:app --reload --port 8000`. Sau đó trong thư mục này chạy `npm install` và `npm run dev`. Vite chuyển tiếp `/api` sang `http://127.0.0.1:8000`.

Dùng `npm run build` để tạo `dist/`. FastAPI có thể phục vụ giao diện đã build khi được khởi chạy từ thư mục gốc repo.
