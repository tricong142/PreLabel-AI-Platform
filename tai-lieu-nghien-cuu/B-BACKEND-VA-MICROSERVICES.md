# PHẦN B: KIẾN TRÚC BACKEND & MICROSERVICES

## Mục lục
1. [Kiến trúc Microservices](#1-kiến-trúc-microservices)
2. [FastAPI - AI Service](#2-fastapi---ai-service)
3. [Spring Boot - Core Backend](#3-spring-boot---core-backend)
4. [RESTful API & JSON](#4-restful-api--json)
5. [Database & ORM](#5-database--orm)
6. [Bảo mật & Xác thực](#6-bảo-mật--xác-thực)

---

## 1. Kiến Trúc Microservices

### 1.1. Monolith vs Microservices

```
  MONOLITH (Khối đơn):              MICROSERVICES (Vi dịch vụ):
  ┌────────────────────┐            ┌──────┐  ┌──────┐  ┌──────┐
  │  UI + Logic + DB   │            │  FE  │  │  BE  │  │  AI  │
  │  Tất cả trong 1    │    vs      │      │  │      │  │      │
  │  ứng dụng duy nhất │            │ :3000│  │ :8080│  │ :8000│
  └────────────────────┘            └──┬───┘  └──┬───┘  └──┬───┘
  ❌ Khó scale                         │  REST   │  REST   │
  ❌ 1 lỗi = sập hết                   └────────┼────────┘
                                       ✅ Scale riêng từng phần
                                       ✅ Lỗi 1 service ≠ sập hết
```

### 1.2. Kiến Trúc Trong Dự Án

```
  ┌──────────────────────────────────────────────────────────────────┐
  │                    LUỒNG DỮ LIỆU CHÍNH                         │
  │                                                                  │
  │  Browser ──HTTP──► Nuxt.js ──REST──► Spring Boot ──REST──► FastAPI│
  │  (User)            :3000             :8080                :8000  │
  │                                        │                        │
  │                                        ├──JPA──► PostgreSQL     │
  │                                        │         :5432          │
  │                                        │                        │
  │                                        └──SDK──► AWS S3         │
  │                                                  (Ảnh)          │
  └──────────────────────────────────────────────────────────────────┘
```

**Vai trò từng service:**

| Service | Ngôn ngữ | Port | Vai trò |
|---------|---------|------|---------|
| **Frontend** | TypeScript/Nuxt.js | 3000 | Giao diện người dùng |
| **Core Backend** | Java/Spring Boot | 8080 | Điều phối, quản lý nghiệp vụ |
| **AI Service** | Python/FastAPI | 8000 | Chạy mô hình YOLOv8 |
| **PostgreSQL** | SQL | 5432 | Lưu trữ dữ liệu có cấu trúc |
| **AWS S3** | Cloud | - | Lưu trữ file ảnh |

---

## 2. FastAPI - AI Service

### 2.1. FastAPI là gì?

FastAPI là framework Python **hiện đại, tốc độ cao** để xây dựng API:

```
  Ưu điểm FastAPI:
  ┌─────────────────────────────────────────┐
  │ ✅ Nhanh (dựa trên Starlette + uvicorn)│
  │ ✅ Auto-generate API docs (Swagger)     │
  │ ✅ Type hints → Validation tự động      │
  │ ✅ Async/await support                  │
  │ ✅ Pydantic → Serialize/Deserialize     │
  └─────────────────────────────────────────┘
```

### 2.2. Phân Tích File `main.py` Của Dự Án

```python
# === 1. KHỞI TẠO ===
from fastapi import FastAPI
from ultralytics import YOLO

app = FastAPI()                    # Tạo ứng dụng FastAPI
model = YOLO('yolov8n.pt')        # Load model 1 lần khi khởi động

# === 2. ĐỊNH NGHĨA DTO (Data Transfer Object) ===
class ImageItem(BaseModel):        # Pydantic model = Schema validation
    imageId: int                   # Bắt buộc là số nguyên
    url: str                       # Bắt buộc là chuỗi

class BatchAutoLabelRequest(BaseModel):
    images: List[ImageItem]        # Danh sách ảnh
    confidenceThreshold: float = 0.5   # Mặc định 0.5
    targetClasses: Optional[List[str]] = None  # Lọc class (tùy chọn)

# === 3. ENDPOINT ===
@app.post("/predict-batch")        # POST method tại /predict-batch
async def predict_batch(req: BatchAutoLabelRequest):
    # Xử lý từng ảnh...
    return {"results": results_data}
```

### 2.3. Luồng Xử Lý Auto-Label

```
  Spring Boot                    FastAPI
  ┌────────────┐                ┌────────────────────────────────┐
  │            │  POST          │                                │
  │ Gửi danh  │ /predict-batch │  1. Nhận request               │
  │ sách ảnh  │───────────────►│  2. Lặp qua từng ảnh:          │
  │ (imageId  │                │     a. Tải ảnh từ URL (S3)     │
  │  + URL)   │                │     b. Chạy YOLO detect        │
  │            │  200 OK        │     c. Lọc theo confidence     │
  │ Nhận kết  │◄───────────────│     d. Lọc theo targetClasses  │
  │ quả JSON  │                │  3. Trả về predictions          │
  └────────────┘                └────────────────────────────────┘
```

---

## 3. Spring Boot - Core Backend

### 3.1. Kiến Trúc Layered (Phân tầng)

```
  ┌────────────────────────────────────────────────────────────┐
  │                   SPRING BOOT LAYERS                       │
  │                                                            │
  │  ┌──────────────────────────────────────────────────────┐  │
  │  │  CONTROLLER (15 files)                               │  │
  │  │  Nhận HTTP request, validate, gọi Service            │  │
  │  │  VD: AnnotationController, ProjectController...      │  │
  │  └──────────────────────┬───────────────────────────────┘  │
  │                         │ gọi                              │
  │  ┌──────────────────────▼───────────────────────────────┐  │
  │  │  SERVICE (18 interfaces + impl)                      │  │
  │  │  Xử lý logic nghiệp vụ                              │  │
  │  │  VD: AutoLabelService, ImageService...               │  │
  │  └──────────────────────┬───────────────────────────────┘  │
  │                         │ gọi                              │
  │  ┌──────────────────────▼───────────────────────────────┐  │
  │  │  REPOSITORY (JPA)                                    │  │
  │  │  Truy vấn Database (tự động generate SQL)            │  │
  │  └──────────────────────┬───────────────────────────────┘  │
  │                         │ SQL                              │
  │  ┌──────────────────────▼───────────────────────────────┐  │
  │  │  DATABASE (PostgreSQL 17)                            │  │
  │  │  18 bảng: users, images, annotations, projects...    │  │
  │  └──────────────────────────────────────────────────────┘  │
  └────────────────────────────────────────────────────────────┘
```

### 3.2. Các Module Chính

| Module | Controllers | Chức năng |
|--------|-----------|----------|
| **Auth** | AuthController | Đăng nhập Google OAuth2 + JWT |
| **Team** | TeamController, MemberController | Quản lý nhóm, thành viên, quyền |
| **Project** | ProjectController | Tạo/quản lý dự án gán nhãn |
| **Image** | ImageController, UploadController | Upload ảnh lên S3, quản lý ảnh |
| **Annotation** | AnnotationController | CRUD annotation, auto-label |
| **Label** | LabelController | Quản lý danh mục nhãn |
| **Dataset** | DatasetController | Tạo dataset, chia train/val/test |
| **Notification** | NotificationController | Thông báo real-time (WebSocket) |

### 3.3. Entity Quan Trọng: Annotation

```java
@Entity
@Table(name = "annotations")
public class Annotation extends BaseEntity {
    private Long imageId;        // Ảnh nào
    private Long projectId;      // Dự án nào
    private String type;         // bbox | polygon | keypoint
    private Long labelId;        // Nhãn gì (dog, car...)
    private JsonNode dataJson;   // {"x1":10, "y1":20, "x2":100, "y2":150}
    private Float confidence;    // 0.0 → 1.0 (AI confidence)
    private Integer version;     // Theo dõi lịch sử chỉnh sửa
    private AnnotationStatus status;  // MANUAL | AI_PREDICTION | REVIEWED
}
```

---

## 4. RESTful API & JSON

### 4.1. REST Principles

```
  REST = Representational State Transfer

  ┌──────────┬────────────────┬──────────────────────────────┐
  │ HTTP     │ CRUD           │ Ví dụ trong dự án            │
  │ Method   │ Operation      │                              │
  ├──────────┼────────────────┼──────────────────────────────┤
  │ GET      │ Read (Đọc)     │ GET /api/projects            │
  │ POST     │ Create (Tạo)   │ POST /api/annotations        │
  │ PUT      │ Update (Sửa)   │ PUT /api/annotations/{id}    │
  │ DELETE   │ Delete (Xóa)   │ DELETE /api/images/{id}      │
  └──────────┴────────────────┴──────────────────────────────┘
```

### 4.2. JSON Response Format

```json
{
  "code": 200,
  "msg": "Success",
  "data": {
    "items": [
      {
        "id": 1,
        "fileName": "dog_001.jpg",
        "url": "https://s3.amazonaws.com/.../dog_001.jpg",
        "isAnnotated": true,
        "status": "AUTO_LABELED"
      }
    ],
    "pageNumber": 0,
    "pageSize": 200,
    "totalElements": 1000,
    "totalPages": 5
  }
}
```

### 4.3. Giao Tiếp Giữa Các Service

```
  Frontend → Backend:
  GET /api/images?projectId=1&status=UNLABELED&page=0&size=200

  Backend → AI Service:
  POST http://ai-service:8000/predict-batch
  Body: {
    "images": [
      {"imageId": 1, "url": "https://s3.../img1.jpg"},
      {"imageId": 2, "url": "https://s3.../img2.jpg"}
    ],
    "confidenceThreshold": 0.5,
    "targetClasses": ["person", "car"]
  }

  AI Service → Backend:
  Response: {
    "results": [
      {
        "imageId": 1,
        "predictions": [
          {"label": "person", "confidence": 0.92,
           "dataJson": {"x1": 50, "y1": 30, "x2": 200, "y2": 400}}
        ]
      }
    ]
  }
```

---

## 5. Database & ORM

### 5.1. Sơ Đồ Quan Hệ (Simplified ERD)

```
  ┌──────────┐     ┌──────────┐     ┌───────────┐
  │  User    │────►│  Member  │◄────│   Team    │
  │ (id,name │     │(userId,  │     │(id, name) │
  │  email)  │     │ teamId,  │     └─────┬─────┘
  └────┬─────┘     │ role)    │           │
       │           └──────────┘           │
       │                            ┌─────▼─────┐
       │                            │  Project   │
       │                            │(id, teamId │
       │                            │ name)      │
       │                            └─────┬──────┘
       │                                  │
       │           ┌──────────────────────┼──────────────┐
       │           │                      │              │
  ┌────▼─────┐  ┌──▼──────┐     ┌────────▼───┐  ┌──────▼─────┐
  │Annotation│  │ Image   │     │   Label    │  │  Dataset   │
  │(imageId, │  │(projId, │     │(projId,    │  │(projId,    │
  │ labelId, │  │ batchId,│     │ name,      │  │ name)      │
  │ dataJson)│  │ objKey) │     │ color)     │  └────────────┘
  └──────────┘  └─────────┘     └────────────┘
```

### 5.2. JPA & Spring Data

```java
// Repository - Tự động tạo SQL query từ tên method!
public interface ImageRepository extends JpaRepository<Image, Long> {
    // Spring tự tạo: SELECT * FROM images WHERE project_id = ? AND status = ?
    List<Image> findByProjectIdAndStatus(Long projectId, ImageStatus status);

    // Pagination tự động
    Page<Image> findByBatchId(Long batchId, Pageable pageable);
}
```

### 5.3. JSONB - Lưu Dữ Liệu Linh Hoạt

```
  PostgreSQL JSONB cho phép lưu dữ liệu JSON trực tiếp:

  annotations table:
  ┌────┬──────────┬────────────────────────────────────┐
  │ id │ type     │ data_json (JSONB)                  │
  ├────┼──────────┼────────────────────────────────────┤
  │ 1  │ bbox     │ {"x1":50, "y1":30, "x2":200, "y2":400} │
  │ 2  │ polygon  │ {"points":[[10,20],[30,40],[50,60]]}    │
  │ 3  │ keypoint │ {"x":100, "y":200, "visible":true}      │
  └────┴──────────┴────────────────────────────────────┘

  → Linh hoạt: mỗi loại annotation có cấu trúc JSON khác nhau
  → Truy vấn: WHERE data_json->>'x1' > '50'
```

---

## 6. Bảo Mật & Xác Thực

### 6.1. Luồng Authentication

```
  ┌────────┐     ┌──────────┐     ┌───────────┐     ┌──────────┐
  │ User   │────►│ Google   │────►│ Spring    │────►│ Frontend │
  │ Login  │     │ OAuth2   │     │ Boot      │     │ lưu JWT  │
  └────────┘     │ xác thực │     │ tạo JWT   │     │ vào      │
                 │ danh tính│     │ token     │     │ cookie   │
                 └──────────┘     └───────────┘     └──────────┘

  Mọi request tiếp theo:
  ┌──────────┐  Authorization: Bearer <JWT_TOKEN>  ┌───────────┐
  │ Frontend │────────────────────────────────────►│ Backend   │
  │          │                                      │ Verify JWT│
  └──────────┘                                      └───────────┘
```

### 6.2. JWT Token

```
  JWT = Header.Payload.Signature

  Header:  {"alg": "HS256", "typ": "JWT"}
  Payload: {"sub": "user@gmail.com", "role": "ADMIN", "exp": 1735689600}
  Signature: HMACSHA256(header + payload, JWT_SECRET_KEY)
```

### 6.3. Phân Quyền (RBAC)

```
  ┌──────────────┬──────────┬──────────┬──────────┬──────────┐
  │ Quyền        │ OWNER    │ ADMIN    │ LABELER  │ VIEWER   │
  ├──────────────┼──────────┼──────────┼──────────┼──────────┤
  │ Tạo project  │    ✅    │    ✅    │    ❌    │    ❌    │
  │ Mời thành viên│   ✅    │    ✅    │    ❌    │    ❌    │
  │ Upload ảnh   │    ✅    │    ✅    │    ❌    │    ❌    │
  │ Gán nhãn     │    ✅    │    ✅    │    ✅    │    ❌    │
  │ Review nhãn  │    ✅    │    ✅    │    ❌    │    ❌    │
  │ Xem dữ liệu │    ✅    │    ✅    │    ✅    │    ✅    │
  │ Xóa project  │    ✅    │    ❌    │    ❌    │    ❌    │
  └──────────────┴──────────┴──────────┴──────────┴──────────┘
```

---

> 📌 **Tài liệu tham khảo:**
> - [FastAPI Documentation](https://fastapi.tiangolo.com/)
> - [Spring Boot Guides](https://spring.io/guides)
> - [PostgreSQL JSONB](https://www.postgresql.org/docs/current/datatype-json.html)
> - [JWT.io](https://jwt.io/)
