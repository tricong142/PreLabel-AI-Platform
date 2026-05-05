# 🔬 THỰC HÀNH CHẠY THỬ & KIỂM THỬ API

## 1. Chạy Thử Đồ Án Anh Luận

### 1.1. Bước Chạy Nhanh

```powershell
# 1. Chuẩn bị
cd "c:\Users\huyld\Downloads\NCKH\Nguyễn_Văn_Luận_0195266\the-final"

# 2. Tạo file .env (điền thông tin thật)
cp .env.example .env
# Sửa POSTGRES_PASSWORD, AWS_ACCESS_KEY, AWS_SECRET_KEY, BUCKET_NAME...

# 3. Khởi động bằng Docker
docker-compose up -d --build

# 4. Kiểm tra 4 containers chạy
docker-compose ps

# 5. Truy cập
# Frontend:  http://localhost:3000
# Backend:   http://localhost:8080/swagger-ui/index.html
# AI:        http://localhost:8000/docs  ← FastAPI auto docs
# DB:        localhost:5432 (dùng pgAdmin kết nối)
```

### 1.2. Test AI Service Với Postman

```
  Request:
  ┌─────────────────────────────────────────────────┐
  │ Method: POST                                     │
  │ URL: http://localhost:8000/predict-batch          │
  │ Headers:                                         │
  │   Content-Type: application/json                 │
  │ Body:                                            │
  │ {                                                │
  │   "images": [                                    │
  │     {                                            │
  │       "imageId": 1,                              │
  │       "url": "https://ultralytics.com/images/bus.jpg" │
  │     }                                            │
  │   ],                                             │
  │   "confidenceThreshold": 0.5                     │
  │ }                                                │
  └─────────────────────────────────────────────────┘

  Expected Response:
  {
    "results": [
      {
        "imageId": 1,
        "predictions": [
          { "label": "person", "confidence": 0.88, "dataJson": {...} },
          { "label": "bus", "confidence": 0.86, "dataJson": {...} }
        ]
      }
    ]
  }
```

---

## 2. Chạy AI Service Độc Lập (Không Docker)

```powershell
# 1. Tạo virtual environment
cd the-final-ai
python -m venv venv
.\venv\Scripts\activate

# 2. Cài dependencies
pip install -r requirements.txt

# 3. Chạy
uvicorn main:app --reload --port 8000

# 4. Mở browser: http://localhost:8000/docs
#    → Swagger UI tự động, test trực tiếp!

# 5. Test nhanh bằng Python
python -c "
from ultralytics import YOLO
model = YOLO('yolov8n.pt')
results = model('https://ultralytics.com/images/bus.jpg')
for r in results:
    for box in r.boxes:
        cls = model.names[int(box.cls[0])]
        conf = float(box.conf[0])
        coords = box.xyxy[0].tolist()
        print(f'{cls}: {conf:.2f} at {coords}')
"
```

---

## 3. Phân Tích Code Từng Thành Phần

### 3.1. Phân Tích main.py (AI Service)

```python
# ======= PHÂN TÍCH LINE BY LINE =======

# --- IMPORT ---
from fastapi import FastAPI          # Web framework
from pydantic import BaseModel       # Data validation / DTO
from typing import List, Optional    # Type hints
from ultralytics import YOLO         # YOLOv8 model
import requests                      # HTTP client (tải ảnh)
from PIL import Image                # Xử lý ảnh
from io import BytesIO               # Bytes stream

# --- KHỞI TẠO ---
app = FastAPI()                      # Tạo app instance
model = YOLO('yolov8n.pt')          # Load model 1 LẦN khi startup
                                     # → Tránh load lại mỗi request

# --- DTO (Data Transfer Object) ---
class ImageItem(BaseModel):
    imageId: int                     # Pydantic tự validate: phải là int
    url: str                         # Pydantic tự validate: phải là string

class BatchAutoLabelRequest(BaseModel):
    images: List[ImageItem]          # Danh sách ảnh
    confidenceThreshold: float = 0.5 # Default = 0.5 nếu không truyền
    targetClasses: Optional[List[str]] = None
    # Optional: có thể None, dùng để lọc class

# --- ENDPOINT ---
@app.post("/predict-batch")          # Decorator: route POST
async def predict_batch(req):        # async: hỗ trợ concurrent
    for img_item in req.images:      # Lặp từng ảnh
        # 1. Tải ảnh từ URL → bytes → PIL Image
        response = requests.get(img_item.url, timeout=10)
        pil_image = Image.open(BytesIO(response.content))

        # 2. Chạy YOLOv8 inference
        yolo_results = model(pil_image, conf=req.confidenceThreshold)

        # 3. Parse kết quả
        for result in yolo_results:
            for box in result.boxes:
                class_name = model.names[int(box.cls[0])]
                # box.cls = tensor [0] → int → tên class
                conf = float(box.conf[0])
                # box.conf = tensor [0.92] → float
                coords = box.xyxy[0].tolist()
                # box.xyxy = tensor [[x1,y1,x2,y2]] → list

    return {"results": results_data}
```

### 3.2. Phân Tích Annotation Entity (Backend)

```java
// ======= PHÂN TÍCH ENTITY =======

@Entity                              // JPA: map class → table
@Table(name = "annotations")         // Tên bảng: annotations
@SQLRestriction("deleted_at is null") // Soft delete filter tự động

public class Annotation extends BaseEntity {
    // BaseEntity có: id, createdAt, updatedAt, deletedAt, createdBy

    private Long imageId;        // FK → images.id
    private Long projectId;      // Denormalized: tránh JOIN
    private String type;         // "bbox" | "polygon" | "keypoint"
    private Long labelId;        // FK → labels.id

    @JdbcTypeCode(SqlTypes.JSON)
    private JsonNode dataJson;   // JSONB: linh hoạt cho mọi loại
    // BBox:    {"x1":50, "y1":30, "x2":200, "y2":400}
    // Polygon: {"points":[[10,20],[30,40]]}

    private Float confidence;    // AI: 0.0-1.0, Manual: mặc định 1.0
    private Integer version;     // Version tracking cho conflict
    private Long previousVersionId; // Liên kết version cũ

    private AnnotationStatus status;
    // MANUAL | AI_PREDICTION | REVIEWED
}
```

---

## 4. Thiết Kế SQL Nâng Cao

### 4.1. Queries Thường Dùng

```sql
-- 1. Lấy ảnh chưa gán nhãn trong batch
SELECT i.*, 
       (SELECT COUNT(*) FROM annotations a WHERE a.image_id = i.id 
        AND a.deleted_at IS NULL) as annotation_count
FROM images i 
WHERE i.batch_id = 5 
  AND i.status = 'UNLABELED'
  AND i.deleted_at IS NULL
ORDER BY i.priority DESC, i.id ASC
LIMIT 200 OFFSET 0;

-- 2. Thống kê tiến độ project
SELECT 
    p.name as project_name,
    COUNT(*) as total_images,
    COUNT(*) FILTER (WHERE i.status = 'REVIEWED') as reviewed,
    COUNT(*) FILTER (WHERE i.status = 'AUTO_LABELED') as auto_labeled,
    COUNT(*) FILTER (WHERE i.status = 'UNLABELED') as unlabeled,
    ROUND(
        COUNT(*) FILTER (WHERE i.status = 'REVIEWED') * 100.0 / COUNT(*), 1
    ) as progress_pct
FROM projects p
JOIN images i ON i.project_id = p.id AND i.deleted_at IS NULL
WHERE p.id = 1
GROUP BY p.name;

-- 3. Lấy annotations với label name cho export COCO
SELECT 
    a.id, a.image_id, a.type, a.data_json, a.confidence,
    l.name as label_name, l.color_hex,
    i.filename, i.width, i.height, i.obj_key
FROM annotations a
JOIN labels l ON l.id = a.label_id
JOIN images i ON i.id = a.image_id
WHERE a.project_id = 1
  AND a.status IN ('MANUAL', 'REVIEWED')
  AND a.deleted_at IS NULL
ORDER BY a.image_id, a.id;

-- 4. Tìm annotations có confidence thấp (cần review)
SELECT a.*, l.name as label_name, i.filename
FROM annotations a
JOIN labels l ON l.id = a.label_id
JOIN images i ON i.id = a.image_id
WHERE a.status = 'AI_PREDICTION'
  AND a.confidence < 0.7
  AND a.deleted_at IS NULL
ORDER BY a.confidence ASC
LIMIT 50;
```

### 4.2. Export COCO JSON Format

```sql
-- Query để tạo COCO JSON
-- Structure: { images: [...], annotations: [...], categories: [...] }

-- images array:
SELECT json_build_object(
    'id', i.id,
    'file_name', i.filename,
    'width', i.width,
    'height', i.height
) FROM images i WHERE i.project_id = 1;

-- categories array:
SELECT json_build_object(
    'id', l.id,
    'name', l.name
) FROM labels l WHERE l.project_id = 1;

-- annotations array (bbox → COCO format):
SELECT json_build_object(
    'id', a.id,
    'image_id', a.image_id,
    'category_id', a.label_id,
    'bbox', json_build_array(
        (a.data_json->>'x1')::int,           -- x
        (a.data_json->>'y1')::int,           -- y
        (a.data_json->>'x2')::int - (a.data_json->>'x1')::int,  -- width
        (a.data_json->>'y2')::int - (a.data_json->>'y1')::int   -- height
    ),
    'area', (
        ((a.data_json->>'x2')::int - (a.data_json->>'x1')::int) *
        ((a.data_json->>'y2')::int - (a.data_json->>'y1')::int)
    ),
    'iscrowd', 0
) FROM annotations a WHERE a.project_id = 1 AND a.deleted_at IS NULL;
```

---

## 5. Kiểm Thử Kịch Bản

### 5.1. Test Plan

| # | Kịch bản test | Input | Expected Output |
|---|-------------|-------|----------------|
| T1 | Upload 10 ảnh JPG | 10 files qua form | 10 records trong DB, files trên S3 |
| T2 | Auto-label batch | batchId=1, conf=0.5 | Annotations created, status=AUTO_LABELED |
| T3 | Sửa bbox trên Canvas | Kéo bbox sang phải | annotation.data_json cập nhật |
| T4 | Xóa annotation | DELETE /annotations/1 | deleted_at = NOW() |
| T5 | Export COCO JSON | format=coco | File ZIP download được |
| T6 | 2 users mở cùng ảnh | WebSocket | User 2 thấy lock icon |
| T7 | AI với ảnh lỗi URL | URL 404 | Skip, không crash |
| T8 | Upload ảnh trùng tên | 2x "dog.jpg" | Cả 2 lưu được (key khác) |

### 5.2. cURL Commands Kiểm Thử

```bash
# Test 1: Health check AI
curl http://localhost:8000/

# Test 2: Predict batch
curl -X POST http://localhost:8000/predict-batch \
  -H "Content-Type: application/json" \
  -d '{"images":[{"imageId":1,"url":"https://ultralytics.com/images/bus.jpg"}],"confidenceThreshold":0.5}'

# Test 3: Backend health
curl http://localhost:8080/actuator/health

# Test 4: Get projects (cần JWT)
curl -H "Authorization: Bearer <TOKEN>" \
  http://localhost:8080/api/projects?teamId=1
```

---

## 6. Checklist Học & Thực Hành

```
  TUẦN 1-2: Nền tảng
  ☐ Chạy được Docker Compose của anh Luận
  ☐ Đọc hiểu main.py (AI service)
  ☐ Test AI với Postman
  ☐ Kết nối pgAdmin vào PostgreSQL
  ☐ Xem Swagger UI của Backend

  TUẦN 3-4: AI
  ☐ Chạy YOLOv8 detect trên 10 ảnh tự chọn
  ☐ Hiểu output: boxes, classes, confidence
  ☐ Thử thay model yolov8n → yolov8s, so sánh
  ☐ Đọc tài liệu COCO format

  TUẦN 5-6: Backend
  ☐ Đọc hiểu Spring Boot entity classes
  ☐ Hiểu cách JPA tự tạo SQL
  ☐ Tạo 1 API đơn giản với Spring Boot
  ☐ Test CRUD annotation qua Postman

  TUẦN 7-8: Frontend
  ☐ Tạo Vue component đơn giản
  ☐ Vẽ rectangle trên HTML5 Canvas
  ☐ Xử lý mouse events (click, drag)
  ☐ Load ảnh từ URL lên Canvas
```
