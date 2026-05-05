# 📅 KẾ HOẠCH NGHIÊN CỨU CHI TIẾT 11 THÁNG
## Đề tài: Nền tảng Cộng tác Gán nhãn Dữ liệu Hình ảnh tích hợp AI (Pre-Label AI)

> **Nhóm SV**: Hoàng Thị Hoạt, Đỗ Công Trí, Nguyễn Đức Mạnh, Nguyễn Lý Tiền
> **GVHD**: ThS. Nguyễn Hải Dương, TS. Phạm Hữu Tùng
> **Thời gian**: Tháng 1/2026 – Tháng 11/2026 (48 tuần)

---

## TỔNG QUAN 5 GIAI ĐOẠN

```
  T1──T2──T3       T3──T4──T5       T5──T6──T7──T8     T9──T10        T11
  ┌───────────┐    ┌───────────┐    ┌──────────────┐   ┌──────────┐   ┌──────┐
  │ GĐ 1:     │    │ GĐ 2:     │    │ GĐ 3:        │   │ GĐ 4:    │   │GĐ 5:│
  │ Nghiên cứu│───►│ Thiết kế  │───►│ Phát triển   │──►│ Thử      │──►│Báo   │
  │ Lý thuyết │    │ Hệ thống  │    │ & Xây dựng   │   │ nghiệm   │   │cáo   │
  │ (12 tuần) │    │ (8 tuần)  │    │ (16 tuần)    │   │ (8 tuần) │   │(4 t) │
  └───────────┘    └───────────┘    └──────────────┘   └──────────┘   └──────┘
```

---

## GIAI ĐOẠN 1: NGHIÊN CỨU CƠ SỞ LÝ THUYẾT (Tuần 1–12)

### Tháng 1/2026 (Tuần 1–4)

| Tuần | Nội dung | Sản phẩm |
|:----:|----------|----------|
| **1** | Phân tích đồ án anh Luận: Chạy thử Docker, đọc code `main.py`, hiểu luồng auto-label | Báo cáo phân tích 3-5 trang |
| **2** | Khảo sát công cụ gán nhãn: CVAT, Label Studio, Labelbox. So sánh ưu/nhược điểm | Bảng so sánh chi tiết |
| **3** | Nghiên cứu YOLOv8: Kiến trúc, các metric (mAP, IoU, Precision, Recall) | Tài liệu tổng hợp YOLOv8 |
| **4** | Nghiên cứu Active Learning, Pre-trained models, Transfer Learning | Tài liệu lý thuyết AL |

### Tháng 2/2026 (Tuần 5–8)

| Tuần | Nội dung | Sản phẩm |
|:----:|----------|----------|
| **5** | Nghiên cứu kiến trúc Microservices, so sánh Monolith vs Microservices | Sơ đồ kiến trúc đề xuất v1 |
| **6** | Nghiên cứu WebSocket, STOMP protocol, cơ chế Operational Transformation (OT) vs CRDTs | Tài liệu kỹ thuật real-time |
| **7** | Nghiên cứu Canvas API, Konva.js/Fabric.js cho annotation tool | Demo Canvas prototype |
| **8** | Nghiên cứu AWS S3, Pre-signed URL, Direct-to-Cloud Upload | Tài liệu hạ tầng cloud |

### Tháng 3/2026 – Nửa đầu (Tuần 9–12)

| Tuần | Nội dung | Sản phẩm |
|:----:|----------|----------|
| **9** | Nghiên cứu Docker, docker-compose, CI/CD cơ bản | Docker setup guide |
| **10** | Nghiên cứu Message Queue (RabbitMQ) cho xử lý bất đồng bộ | Tài liệu async processing |
| **11** | Tổng hợp, viết báo cáo Chương 1+2 (Tổng quan + Cơ sở lý thuyết) | Bản nháp Chương 1-2 |
| **12** | **MILESTONE 1**: Báo cáo tiến độ lần 1 với GVHD. Nhận phản hồi | Slide báo cáo + Q&A |

---

## GIAI ĐOẠN 2: PHÂN TÍCH & THIẾT KẾ HỆ THỐNG (Tuần 13–20)

### Tháng 3 – Nửa sau (Tuần 13–14)

| Tuần | Nội dung | Sản phẩm |
|:----:|----------|----------|
| **13** | Phân tích yêu cầu: Xác định actors, use-cases, user stories | Tài liệu SRS (đặc tả yêu cầu) |
| **14** | Phân tích sự khác biệt hệ thống cũ vs mới, liệt kê kịch bản xung đột | Bảng gap analysis |

### Tháng 4/2026 (Tuần 15–18)

| Tuần | Nội dung | Sản phẩm |
|:----:|----------|----------|
| **15** | Thiết kế ERD (Entity Relationship Diagram), viết SQL schema | ERD + SQL scripts |
| **16** | Thiết kế API Contract: JSON schema, endpoint list, Swagger spec | Tài liệu API v1 |
| **17** | Thiết kế luồng dữ liệu (Data Flow Diagrams), Sequence Diagrams | Sơ đồ luồng + Sequence |
| **18** | Thiết kế UI/UX Wireframe cho Workspace, Dashboard, Annotation Tool | Wireframe Figma/bản vẽ |

### Tháng 5/2026 – Nửa đầu (Tuần 19–20)

| Tuần | Nội dung | Sản phẩm |
|:----:|----------|----------|
| **19** | Thiết kế kiến trúc triển khai (Deployment Architecture), security model | Sơ đồ deployment |
| **20** | **MILESTONE 2**: Báo cáo tiến độ lần 2. Review thiết kế với GVHD | Tài liệu thiết kế hoàn chỉnh |

---

## GIAI ĐOẠN 3: PHÁT TRIỂN & XÂY DỰNG (Tuần 21–36)

### Sprint 1: Core System (Tuần 21–24) – Tháng 5-6

| Tuần | Nội dung | Sản phẩm |
|:----:|----------|----------|
| **21** | Setup dự án: Docker Compose, PostgreSQL, Spring Boot skeleton, Nuxt.js skeleton | Boilerplate chạy được |
| **22** | Backend: Auth module (Google OAuth2 + JWT), User entity + CRUD | Login/Register hoạt động |
| **23** | Backend: Team, Member, Role (RBAC) module | Quản lý nhóm + phân quyền |
| **24** | Frontend: Layout, Sidebar, Auth pages, Dashboard skeleton | UI framework + navigation |

### Sprint 2: Project & Image Management (Tuần 25–28) – Tháng 6-7

| Tuần | Nội dung | Sản phẩm |
|:----:|----------|----------|
| **25** | Backend: Project CRUD, Label management | API Projects + Labels |
| **26** | Backend: Image upload → AWS S3, ImageBatch management | Upload pipeline hoạt động |
| **27** | Frontend: Project pages, Image gallery, Upload UI | Giao diện quản lý project |
| **28** | Frontend: Direct-to-Cloud upload với Pre-signed URL | Upload trực tiếp nhanh |

### Sprint 3: AI Service & Auto-Label (Tuần 29–32) – Tháng 7-8

| Tuần | Nội dung | Sản phẩm |
|:----:|----------|----------|
| **29** | AI Service: Setup FastAPI + YOLOv8, endpoint `/predict-batch` | AI service chạy độc lập |
| **30** | Backend: Tích hợp gọi AI service, AutoLabelingJob, xử lý async | Auto-label pipeline E2E |
| **31** | Backend: Message Queue (RabbitMQ) cho batch processing | Xử lý bất đồng bộ |
| **32** | Fine-tune YOLOv8 trên domain cụ thể (biển báo/y tế) | Model custom trained |

### Sprint 4: Annotation Tool & Real-time (Tuần 33–36) – Tháng 8-9

| Tuần | Nội dung | Sản phẩm |
|:----:|----------|----------|
| **33** | Frontend: Canvas annotation tool - BBox drawing, resize, delete | Vẽ/sửa bbox trên canvas |
| **34** | Frontend: Polygon tool, label selector, toolbar, shortcuts | Annotation tool đầy đủ |
| **35** | WebSocket: Image locking, real-time notifications, progress tracking | Cộng tác real-time |
| **36** | Export module: COCO JSON, YOLO format, Pascal VOC | Export/Import hoạt động |

---

## GIAI ĐOẠN 4: TRIỂN KHAI THỬ NGHIỆM & ĐÁNH GIÁ (Tuần 37–44)

### Tháng 9-10/2026 (Tuần 37–44)

| Tuần | Nội dung | Sản phẩm |
|:----:|----------|----------|
| **37** | Deploy lên AWS (EC2 + RDS + S3). Cấu hình production | Hệ thống live trên cloud |
| **38** | Tạo bộ dữ liệu mẫu: biển báo giao thông hoặc y tế. Mời tester | Bộ dữ liệu gán nhãn |
| **39** | Đo benchmark: latency, sync delay, throughput | Bảng kết quả đo hiệu năng |
| **40** | So sánh tốc độ: gán nhãn thủ công vs có AI hỗ trợ | Biểu đồ so sánh |
| **41** | Đánh giá mAP score của AI pre-label vs ground truth | Báo cáo accuracy AI |
| **42** | Fix bugs, tối ưu hiệu năng, polish UI/UX | Phiên bản ổn định |
| **43** | Viết tài liệu hướng dẫn sử dụng (User Manual) | User guide |
| **44** | **MILESTONE 3**: Báo cáo tiến độ lần 3. Demo hệ thống | Demo + slides |

---

## GIAI ĐOẠN 5: HOÀN THIỆN BÁO CÁO (Tuần 45–48)

### Tháng 11/2026 (Tuần 45–48)

| Tuần | Nội dung | Sản phẩm |
|:----:|----------|----------|
| **45** | Viết Chương 3 (Phân tích thiết kế) + Chương 4 (Triển khai) | Bản nháp Chương 3-4 |
| **46** | Viết Chương 5 (Thử nghiệm & Đánh giá) + Kết luận | Bản nháp Chương 5 + KL |
| **47** | Tổng hợp, chỉnh sửa, format báo cáo. Chuẩn bị poster/slide | Báo cáo hoàn chỉnh |
| **48** | **BẢO VỆ**: Nộp báo cáo + Đóng gói sản phẩm + Trình bày | Sản phẩm cuối cùng |

---

## 📊 PHÂN CÔNG DỰ KIẾN (4 Thành Viên)

| Thành viên | Vai trò chính | Module phụ trách |
|-----------|--------------|-----------------|
| **Hoàng Thị Hoạt** | Trưởng nhóm | Backend Core (Spring Boot), API design, báo cáo |
| **Đỗ Công Trí** | Dev Backend | AI Service (FastAPI + YOLOv8), fine-tune model |
| **Nguyễn Đức Mạnh** | Dev Frontend | Nuxt.js UI, Canvas Annotation Tool, WebSocket client |
| **Nguyễn Lý Tiền** | Dev DevOps | Docker, AWS deployment, Database, testing |

---

## 🎯 CÁC MỐC QUAN TRỌNG (MILESTONES)

```
  Tuần 12          Tuần 20          Tuần 36          Tuần 44          Tuần 48
    │                │                │                │                │
    ▼                ▼                ▼                ▼                ▼
  ┌──────┐        ┌──────┐        ┌──────┐        ┌──────┐        ┌──────┐
  │ M1   │        │ M2   │        │ M3   │        │ M4   │        │ M5   │
  │Báo   │        │Thiết │        │Code  │        │Demo  │        │BẢO   │
  │cáo   │        │kế    │        │hoàn  │        │live  │        │VỆ    │
  │lý    │        │xong  │        │thiện │        │system│        │      │
  │thuyết│        │      │        │      │        │      │        │      │
  └──────┘        └──────┘        └──────┘        └──────┘        └──────┘
```
