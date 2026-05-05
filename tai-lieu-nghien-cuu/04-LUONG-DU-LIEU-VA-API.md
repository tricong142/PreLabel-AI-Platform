# 🔄 THIẾT KẾ LUỒNG DỮ LIỆU & API CONTRACT

## 1. Luồng Auto-Label (Quan trọng nhất)

```
  User bấm "Auto Label"
       │
       ▼
  ┌──────────┐  POST /api/auto-label     ┌──────────────┐
  │ Frontend │──────────────────────────►│ Spring Boot  │
  │ (Nuxt.js)│                           │ (Backend)    │
  └────┬─────┘                           └──────┬───────┘
       │                                         │
       │ WebSocket                               │ 1. Tạo AutoLabelingJob
       │ subscribe                               │    status = PENDING
       │ /topic/auto-label-progress              │
       │                                         │ 2. Lấy danh sách ảnh
       │                                         │    UNLABELED từ batch
       │                                         │
       │                                         │ 3. POST /predict-batch
       │                                    ┌────▼────────┐
       │                                    │  FastAPI    │
       │                                    │  (AI Svc)   │
       │                                    │             │
       │                                    │ Với mỗi ảnh:│
       │                                    │ a. GET URL  │──► AWS S3
       │                                    │ b. PIL Open │     (tải ảnh)
       │                                    │ c. YOLO()   │
       │                                    │ d. Filter   │
       │                                    └────┬────────┘
       │                                         │
       │                                         │ Response JSON
       │                                         ▼
       │                                    ┌──────────────┐
       │   WS: progress update              │ Spring Boot  │
       │◄───────────────────────────────────│              │
       │   "Đã xử lý 50/200 ảnh"           │ 4. Lưu từng  │
       │                                    │  annotation  │
       │   WS: completed                    │  vào DB      │
       │◄───────────────────────────────────│              │
       │   "Hoàn thành 200 ảnh!"           │ 5. Cập nhật  │
       │                                    │  image.status│
       ▼                                    │  = AUTO_     │
  Hiển thị kết quả                          │    LABELED   │
  trên Canvas                               └──────────────┘
```

---

## 2. Luồng Gán Nhãn Thủ Công

```
  ┌──────────┐                        ┌──────────────┐
  │ Frontend │                        │ Spring Boot  │
  │ Canvas   │                        │              │
  └────┬─────┘                        └──────┬───────┘
       │                                      │
       │ 1. GET /api/images?batchId=5         │
       │     &status=AUTO_LABELED             │
       │─────────────────────────────────────►│
       │                                      │ Query DB
       │◄─────────────────────────────────────│ Return images[]
       │                                      │
       │ 2. Mở ảnh #42, load từ S3 URL        │
       │    Vẽ bbox đã có lên Canvas           │
       │                                      │
       │ 3. User sửa bbox / vẽ bbox mới       │
       │    → WS: lock ảnh #42               │
       │─────────────────────────────────────►│ Broadcast lock
       │                                      │
       │ 4. POST /api/annotations             │
       │    Body: {imageId, labelId, ...}     │
       │─────────────────────────────────────►│
       │                                      │ Lưu annotation
       │◄─────────────────────────────────────│ 201 Created
       │                                      │
       │ 5. PUT /api/images/42/status         │
       │    Body: {status: "LABELED"}         │
       │─────────────────────────────────────►│
       │                                      │ Cập nhật status
       │ 6. WS: unlock ảnh #42               │
       │─────────────────────────────────────►│ Broadcast unlock
       │                                      │
       ▼                                      ▼
```

---

## 3. API Endpoints (Contract)

### 3.1. Authentication

```
  POST /api/auth/google-login
  Body: { "idToken": "eyJhbG..." }
  Response: {
    "code": 200,
    "data": {
      "accessToken": "eyJhbG...",
      "user": { "id": 1, "email": "...", "username": "..." }
    }
  }
```

### 3.2. Projects

```
  GET    /api/projects?teamId=1&page=0&size=20
  POST   /api/projects         Body: { "teamId":1, "name":"Traffic Signs" }
  GET    /api/projects/{id}
  PUT    /api/projects/{id}    Body: { "name":"...", "description":"..." }
  DELETE /api/projects/{id}
```

### 3.3. Images

```
  GET    /api/images?projectId=1&status=UNLABELED&page=0&size=200
  GET    /api/images/by-batch?batchId=5&page=0&size=200
  POST   /api/images/upload    Multipart: files[], projectId, batchId
  DELETE /api/images/{id}
  PUT    /api/images/{id}/status   Body: { "status": "LABELED" }
  PUT    /api/images/{id}/assign   Body: { "assignedTo": 5 }
```

### 3.4. Annotations (CRUD)

```
  GET    /api/annotations?imageId=42
  POST   /api/annotations
         Body: {
           "imageId": 42,
           "projectId": 1,
           "labelId": 3,
           "type": "bbox",
           "dataJson": { "x1":50, "y1":30, "x2":200, "y2":400 },
           "status": "MANUAL"
         }
  PUT    /api/annotations/{id}
         Body: { "dataJson": { "x1":55, "y1":35, "x2":210, "y2":410 } }
  DELETE /api/annotations/{id}
```

### 3.5. Auto-Label (Backend → AI Service)

```
  POST /api/auto-label/batch
  Body: {
    "batchId": 5,
    "confidenceThreshold": 0.5,
    "targetClasses": ["person", "car", "truck"]
  }
  Response: {
    "code": 200,
    "data": { "jobId": 12, "status": "PENDING", "totalImages": 200 }
  }

  GET /api/auto-label/jobs/{jobId}
  Response: {
    "code": 200,
    "data": {
      "jobId": 12,
      "status": "PROCESSING",
      "processed": 75,
      "totalImages": 200,
      "progress": 37.5
    }
  }
```

### 3.6. AI Service Internal API

```
  POST http://ai-service:8000/predict-batch
  Body: {
    "images": [
      { "imageId": 1, "url": "https://s3.../img1.jpg" },
      { "imageId": 2, "url": "https://s3.../img2.jpg" }
    ],
    "confidenceThreshold": 0.5,
    "targetClasses": ["person", "car"]
  }
  Response: {
    "results": [
      {
        "imageId": 1,
        "predictions": [
          {
            "label": "person",
            "confidence": 0.92,
            "dataJson": { "x1": 50, "y1": 30, "x2": 200, "y2": 400 }
          },
          {
            "label": "car",
            "confidence": 0.78,
            "dataJson": { "x1": 300, "y1": 200, "x2": 500, "y2": 350 }
          }
        ]
      }
    ]
  }
```

### 3.7. Export

```
  POST /api/exports
  Body: {
    "projectId": 1,
    "datasetId": 3,
    "format": "coco",       -- coco | yolo | voc
    "name": "Traffic v1.0"
  }

  GET /api/exports/{id}/download
  Response: File download (ZIP)
```

---

## 4. JSON Response Standard

```
  Tất cả API đều trả về format chuẩn:

  ┌─────────────────────────────────────────┐
  │ Thành công:                             │
  │ {                                       │
  │   "code": 200,                          │
  │   "msg": "Success",                     │
  │   "data": { ... }                       │
  │ }                                       │
  │                                         │
  │ Lỗi:                                   │
  │ {                                       │
  │   "code": 400,                          │
  │   "msg": "Validation failed",          │
  │   "errors": [                           │
  │     { "field": "name", "msg": "..." }  │
  │   ]                                     │
  │ }                                       │
  │                                         │
  │ Phân trang:                             │
  │ {                                       │
  │   "code": 200,                          │
  │   "data": {                             │
  │     "items": [...],                     │
  │     "pageNumber": 0,                    │
  │     "pageSize": 20,                     │
  │     "totalElements": 1000,              │
  │     "totalPages": 50                    │
  │   }                                     │
  │ }                                       │
  └─────────────────────────────────────────┘
```

---

## 5. WebSocket Events

```
  ┌────────────────────────────────────────────────────────┐
  │ Channel                    │ Event Data                │
  ├────────────────────────────┼────────────────────────────│
  │ /topic/image-locks         │ {imageId, lockedBy, action}│
  │ /topic/auto-label-progress │ {jobId, processed, total} │
  │ /topic/notifications       │ {userId, type, content}   │
  │ /topic/annotation-updates  │ {imageId, annotationId}   │
  └────────────────────────────────────────────────────────┘

  Lock event:
  { "imageId": 42, "lockedBy": "user@gmail.com", "action": "LOCK" }
  { "imageId": 42, "lockedBy": null, "action": "UNLOCK" }
```
