# 📚 TÀI LIỆU KIẾN THỨC NGHIÊN CỨU KHOA HỌC
## Dự Án: Hệ Thống Gán Nhãn Dữ Liệu Hình Ảnh với AI (Pre-Label AI)

> **Dựa trên đồ án tốt nghiệp**: Nguyễn Văn Luận - MSSV: 0195266
> **Ngày tạo**: 04/05/2026
> **Trạng thái**: Đang hoàn thiện

---

## 🏗️ Tổng Quan Kiến Trúc Hệ Thống

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        HỆ THỐNG PRE-LABEL AI                          │
│                                                                        │
│  ┌──────────────┐    ┌──────────────────┐    ┌───────────────────┐    │
│  │  🎨 Frontend │    │  ☕ Spring Boot  │    │  🐍 AI Service   │    │
│  │  (Nuxt.js)   │◄──►│  (Core Backend)  │◄──►│  (FastAPI+YOLO)  │    │
│  │  Port: 3000  │    │  Port: 8080      │    │  Port: 8000      │    │
│  └──────────────┘    └────────┬─────────┘    └───────────────────┘    │
│                               │                                        │
│                    ┌──────────┴──────────┐                             │
│                    │  🐘 PostgreSQL 17  │     ☁️ AWS S3              │
│                    │  Port: 5432        │     (Lưu trữ ảnh)          │
│                    └────────────────────┘                             │
│                                                                        │
│  🐳 Docker Compose (Đóng gói toàn bộ)                                │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📖 Mục Lục Tài Liệu

### Phần I: Kiến Thức Nền Tảng

| STT | File | Tên Tài Liệu | Mô Tả |
|:---:|:----:|:-------------|:-------|
| 1 | **A** | [Phần A - Trí Tuệ Nhân Tạo & Thị Giác Máy Tính](./A-AI-VA-COMPUTER-VISION.md) | YOLOv8, CNN, xử lý ảnh, Active Learning |
| 2 | **B** | [Phần B - Kiến Trúc Backend & Microservices](./B-BACKEND-VA-MICROSERVICES.md) | FastAPI, Spring Boot, REST API, JWT |
| 3 | **C** | [Phần C - Giao Diện & Công Cụ Tương Tác](./C-FRONTEND-VA-TUONG-TAC.md) | Nuxt.js, Canvas API, WebSocket, Pinia |
| 4 | **D** | [Phần D - Hạ Tầng & DevOps](./D-HA-TANG-VA-DEVOPS.md) | Docker, Docker Compose, AWS S3 |
| 5 | **E** | [Phần E - Cài Đặt Môi Trường](./E-CAI-DAT-MOI-TRUONG.md) | Setup, Tools, Checklist |

### Phần II: Phân Tích & Thiết Kế

| STT | File | Tên Tài Liệu | Mô Tả |
|:---:|:----:|:-------------|:-------|
| 6 | **01** | [Kế Hoạch 11 Tháng](./01-KE-HOACH-11-THANG.md) | 48 tuần, 5 giai đoạn, phân công nhiệm vụ |
| 7 | **02** | [Phân Tích Yêu Cầu](./02-PHAN-TICH-YEU-CAU.md) | Actors, quyền hạn, gap analysis, xung đột |
| 8 | **03** | [Thiết Kế Database](./03-THIET-KE-DATABASE.md) | ERD, SQL schema 12 bảng, JSONB strategy |
| 9 | **04** | [Luồng Dữ Liệu & API](./04-LUONG-DU-LIEU-VA-API.md) | Data flow, API contract, WebSocket events |
| 10 | **05** | [Wireframe Giao Diện](./05-WIREFRAME-GIAO-DIEN.md) | Dashboard, Workspace, Upload, Review |
| 11 | **06** | [Thực Hành & Kiểm Thử](./06-THUC-HANH-VA-KIEM-THU.md) | Chạy thử, phân tích code, SQL, test plan |

---

## 🔄 Luồng Hoạt Động Chính Của Hệ Thống

```
  ┌──────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────┐
  │ 1. UPLOAD │────►│ 2. AUTO-LABEL│────►│ 3. REVIEW    │────►│ 4. EXPORT│
  │ Tải ảnh   │     │ AI gán nhãn  │     │ Con người sửa│     │ Xuất dữ  │
  │ lên S3    │     │ tự động      │     │ nhãn AI      │     │ liệu     │
  └──────────┘     └──────────────┘     └──────────────┘     └──────────┘
       │                  │                    │                    │
       ▼                  ▼                    ▼                    ▼
  ┌──────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────┐
  │ Frontend  │     │ Spring Boot  │     │ Canvas Editor│     │ COCO/YOLO│
  │ Upload UI │     │ ──► FastAPI  │     │ Kéo-thả bbox │     │ Format   │
  │           │     │ ──► YOLO     │     │              │     │          │
  └──────────┘     └──────────────┘     └──────────────┘     └──────────┘
```

---

## 🗺️ Bản Đồ Kiến Thức (Knowledge Map)

```
                            ┌───────────────────┐
                            │   PRE-LABEL AI    │
                            │   KNOWLEDGE MAP   │
                            └─────────┬─────────┘
                                      │
              ┌───────────────────────┼───────────────────────┐
              │                       │                       │
    ┌─────────▼─────────┐  ┌─────────▼─────────┐  ┌─────────▼─────────┐
    │   A. AI & CV      │  │   B. Backend      │  │   C. Frontend     │
    │                   │  │                   │  │                   │
    │ • Deep Learning   │  │ • FastAPI (Python) │  │ • Nuxt.js/Vue.js  │
    │ • YOLOv8          │  │ • Spring Boot     │  │ • HTML5 Canvas    │
    │ • CNN             │  │ • PostgreSQL      │  │ • WebSocket       │
    │ • Object Detection│  │ • REST API        │  │ • Responsive UI   │
    │ • Image Processing│  │ • JWT Auth        │  │ • State Management│
    │ • Active Learning │  │ • Microservices   │  │ • Pinia Store     │
    └───────────────────┘  └───────────────────┘  └───────────────────┘
              │                       │                       │
              └───────────────────────┼───────────────────────┘
                                      │
                            ┌─────────▼─────────┐
                            │   D. DevOps       │
                            │                   │
                            │ • Docker          │
                            │ • AWS S3          │
                            │ • docker-compose  │
                            │ • CI/CD           │
                            └───────────────────┘
```

---

## 📊 Cấu Trúc Dự Án Tham Khảo

```
the-final/
├── 📄 docker-compose.yml          ← Điều phối toàn bộ services
├── 📄 .env                        ← Biến môi trường (BÍ MẬT)
├── 🐍 the-final-ai/              ← AI Service (Python/FastAPI)
│   ├── Dockerfile
│   ├── main.py                    ← Endpoint /predict-batch
│   ├── requirements.txt
│   └── yolov8n.pt                 ← Model YOLOv8 Nano (~6MB)
├── ☕ the-final-be/               ← Core Backend (Java/Spring Boot)
│   ├── Dockerfile
│   ├── pom.xml                    ← Dependencies (Maven)
│   └── src/main/java/com/huce/thefinal/
│       ├── controller/            ← 15 REST Controllers
│       ├── entity/                ← 18 JPA Entities
│       ├── service/               ← 18 Service interfaces
│       ├── dto/                   ← Data Transfer Objects
│       ├── repository/            ← JPA Repositories
│       ├── config/                ← Security, CORS, WebSocket
│       └── enums/                 ← AnnotationStatus, ImageStatus...
└── 🎨 the-final-fe/              ← Frontend (Nuxt.js 3)
    ├── Dockerfile
    ├── nuxt.config.ts
    ├── pages/                     ← 11 pages (annotate, dashboard...)
    ├── components/                ← UI components (shadcn-vue)
    ├── composables/               ← 18 Vue composables
    ├── stores/                    ← Pinia state management
    └── types/                     ← TypeScript type definitions
```

---

> 💡 **Ghi chú**: Mỗi phần tài liệu được thiết kế để đọc độc lập. Bạn có thể bắt đầu từ bất kỳ phần nào tùy theo nhu cầu nghiên cứu.
