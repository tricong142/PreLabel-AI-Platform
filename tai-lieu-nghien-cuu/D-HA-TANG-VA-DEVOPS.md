# PHẦN D: HẠ TẦNG & DEVOPS

## Mục lục
1. [Docker](#1-docker)
2. [Docker Compose](#2-docker-compose)
3. [AWS S3](#3-aws-s3)

---

## 1. Docker

### 1.1. Docker Là Gì?

Docker đóng gói ứng dụng + môi trường vào **container** - đảm bảo chạy giống nhau trên mọi máy:

```
  VẤN ĐỀ "Máy tôi chạy được mà!":

  Máy Developer A:          Máy Developer B:
  ┌──────────────────┐      ┌──────────────────┐
  │ Python 3.10      │      │ Python 3.8  ❌   │
  │ Java 21          │      │ Java 17     ❌   │
  │ Node 18          │      │ Node 16     ❌   │
  │ PostgreSQL 17    │      │ MySQL       ❌   │
  │ → Chạy OK ✅    │      │ → LỖI!          │
  └──────────────────┘      └──────────────────┘

  GIẢI PHÁP DOCKER:
  ┌──────────────────────────────────────────────┐
  │  Docker Container = Ứng dụng + Môi trường   │
  │                                              │
  │  Máy A, B, C, Server đều chạy GIỐNG NHAU    │
  │  Chỉ cần: docker-compose up ✅              │
  └──────────────────────────────────────────────┘
```

### 1.2. Các Khái Niệm Cốt Lõi

```
  ┌──────────┐    build    ┌──────────┐    run     ┌──────────┐
  │Dockerfile│───────────►│  Image   │───────────►│Container │
  │(Bản vẽ)  │            │(Khuôn)   │            │(Thực thể)│
  └──────────┘            └──────────┘            └──────────┘
   "Công thức"            "Đĩa CD"                "Chương trình
    nấu ăn"               đã ghi"                 đang chạy"
```

| Thuật ngữ | Giải thích | Ví dụ |
|-----------|-----------|-------|
| **Dockerfile** | File hướng dẫn build image | `FROM python:3.10-slim` |
| **Image** | Template chỉ đọc, chứa code + dependencies | `python:3.10-slim` |
| **Container** | Instance đang chạy của Image | `ai_service` đang listen :8000 |
| **Volume** | Lưu trữ bền vững (data không mất khi xóa container) | `postgres_data` |
| **Network** | Mạng nội bộ giữa các container | `app-network` |

### 1.3. Dockerfile Trong Dự Án

#### AI Service Dockerfile:
```dockerfile
FROM python:3.10-slim          # 1. Base image: Python 3.10

WORKDIR /app                   # 2. Thư mục làm việc

RUN apt-get update && apt-get install -y \  # 3. Cài thư viện hệ thống
    libgl1 libglib2.0-0 \                  #    (cần cho OpenCV/YOLO)
    libsm6 libxext6 libxrender1 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .        # 4. Copy file requirements
RUN pip install --no-cache-dir -r requirements.txt  # 5. Cài Python packages

COPY . .                       # 6. Copy toàn bộ source code

EXPOSE 8000                    # 7. Mở port 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
#    8. Lệnh chạy khi container start
```

#### Luồng Build:
```
  Dockerfile ──build──► Image ──run──► Container
  
  ┌────────────────────────────────────────────────┐
  │  Layer 1: python:3.10-slim        (50MB)       │
  │  Layer 2: apt-get install          (100MB)      │
  │  Layer 3: pip install              (500MB)      │
  │  Layer 4: COPY source code         (10MB)       │
  │  ─────────────────────────────────             │
  │  Total Image: ~660MB                           │
  │  Mỗi layer được cache → rebuild nhanh!         │
  └────────────────────────────────────────────────┘
```

---

## 2. Docker Compose

### 2.1. Tại Sao Cần Docker Compose?

```
  KHÔNG CÓ Docker Compose (chạy tay 4 lệnh):
  $ docker run postgres ...
  $ docker run ai-service ...
  $ docker run core-backend ...
  $ docker run frontend ...
  → Khó nhớ, dễ sai, phải setup network thủ công ❌

  CÓ Docker Compose (1 lệnh duy nhất):
  $ docker-compose up -d
  → Khởi động TẤT CẢ services cùng lúc ✅
```

### 2.2. Phân Tích docker-compose.yml

```yaml
services:
  # ═══════════════════════════════════════
  # 1. DATABASE - Nền tảng dữ liệu
  # ═══════════════════════════════════════
  postgres:
    image: postgres:17                    # Dùng image có sẵn
    container_name: the_final_db
    environment:
      POSTGRES_DB: the_final              # Tên database
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}  # Từ file .env
    ports:
      - "5432:5432"                       # host:container
    volumes:
      - postgres_data:/var/lib/postgresql/data  # Dữ liệu bền vững

  # ═══════════════════════════════════════
  # 2. AI SERVICE - Chạy YOLOv8
  # ═══════════════════════════════════════
  ai-service:
    build: ./the-final-ai                 # Build từ Dockerfile
    container_name: ai_service
    ports:
      - "8000:8000"

  # ═══════════════════════════════════════
  # 3. BACKEND - Spring Boot
  # ═══════════════════════════════════════
  core-backend:
    build: ./the-final-be
    depends_on:                           # Chờ postgres + ai-service
      - postgres
      - ai-service
    environment:
      DB_URL: jdbc:postgresql://the_final_db:5432/the_final
      AI_SERVER_URL: http://ai-service:8000   # Gọi AI qua Docker network

  # ═══════════════════════════════════════
  # 4. FRONTEND - Nuxt.js
  # ═══════════════════════════════════════
  frontend:
    build: ./the-final-fe
    depends_on:
      - core-backend
    environment:
      NUXT_PUBLIC_API_BASE_URL: http://localhost:8080/api

networks:
  app-network:
    driver: bridge      # Mạng nội bộ cho containers giao tiếp

volumes:
  postgres_data:        # Volume lưu data DB (không mất khi restart)
```

### 2.3. Thứ Tự Khởi Động (depends_on)

```
  ┌──────────┐
  │PostgreSQL│ ← Khởi động TRƯỚC (không phụ thuộc gì)
  └────┬─────┘
       │
  ┌────▼──────┐
  │AI Service │ ← Khởi động song song với PostgreSQL
  └────┬──────┘
       │
  ┌────▼────────┐
  │Core Backend │ ← Chờ PostgreSQL + AI Service sẵn sàng
  └────┬────────┘
       │
  ┌────▼───────┐
  │ Frontend   │ ← Chờ Backend sẵn sàng
  └────────────┘
```

### 2.4. Docker Network - Giao Tiếp Nội Bộ

```
  ┌─────────────── Docker Network: app-network ──────────────────┐
  │                                                               │
  │  Container có thể gọi nhau bằng TÊN SERVICE:                │
  │                                                               │
  │  core-backend ──► "http://ai-service:8000"      (ĐÚNG ✅)   │
  │  core-backend ──► "jdbc:postgresql://the_final_db:5432"      │
  │                                                               │
  │  KHÔNG dùng localhost trong Docker! (SAI ❌)                  │
  │  core-backend ──► "http://localhost:8000"        (SAI ❌)    │
  └───────────────────────────────────────────────────────────────┘
```

### 2.5. Lệnh Docker Compose Thường Dùng

```powershell
# Khởi động tất cả (background)
docker-compose up -d

# Rebuild + khởi động
docker-compose up -d --build

# Xem trạng thái
docker-compose ps

# Xem log service cụ thể
docker-compose logs -f ai-service

# Dừng tất cả
docker-compose down

# Dừng + XÓA dữ liệu
docker-compose down -v

# Vào container
docker exec -it ai_service bash
```

---

## 3. AWS S3

### 3.1. S3 Là Gì?

**S3 = Simple Storage Service** - Dịch vụ lưu trữ đối tượng (Object Storage) của Amazon:

```
  Tại sao không lưu ảnh trong Database?
  ┌────────────────────────────────────────────────┐
  │  Database (PostgreSQL):                        │
  │  • Lưu TEXT, NUMBER → Tốt ✅                  │
  │  • Lưu FILE ảnh 5MB × 10,000 ảnh = 50GB → ❌ │
  │    Chậm, tốn dung lượng, khó backup            │
  │                                                │
  │  AWS S3:                                       │
  │  • Chuyên lưu FILE (ảnh, video, document) ✅  │
  │  • Không giới hạn dung lượng                   │
  │  • Truy cập qua URL                           │
  │  • Giá rẻ (~$0.023/GB/tháng)                  │
  └────────────────────────────────────────────────┘
```

### 3.2. Cách Hoạt Động Trong Dự Án

```
  ┌──────────┐  1.Upload  ┌──────────┐  2.Lưu URL   ┌──────────┐
  │ Frontend │───────────►│ Backend  │──────────────►│PostgreSQL│
  │ (File ảnh)│           │          │  images.obj_key│          │
  └──────────┘            └────┬─────┘               └──────────┘
                               │
                          3. Upload file
                               │
                          ┌────▼─────┐
                          │  AWS S3  │
                          │ Bucket:  │
                          │ "my-proj"│
                          │          │
                          │ /images/ │
                          │  dog.jpg │
                          │  cat.jpg │
                          └──────────┘
                               │
                          4. Trả về URL
                          https://my-proj.s3.ap-southeast-1.amazonaws.com/images/dog.jpg
```

### 3.3. Cấu Hình AWS S3 Trong Backend

```java
// S3UploadService.java
@Service
public class S3UploadServiceImpl implements S3UploadService {

    @Value("${aws.access-key}")
    private String accessKey;

    @Value("${aws.secret-key}")
    private String secretKey;

    @Value("${aws.bucket-name}")
    private String bucketName;

    // Upload file lên S3
    public String upload(MultipartFile file, String key) {
        s3Client.putObject(PutObjectRequest.builder()
            .bucket(bucketName)
            .key(key)             // VD: "projects/1/images/dog.jpg"
            .build(),
            RequestBody.fromInputStream(file.getInputStream(), file.getSize())
        );
        return getPublicUrl(key);  // Trả về URL công khai
    }
}
```

### 3.4. Các Khái Niệm S3

| Thuật ngữ | Giải thích | Ví dụ |
|-----------|-----------|-------|
| **Bucket** | Thùng chứa (như ổ đĩa) | `my-prelabel-bucket` |
| **Object** | File được lưu | `images/dog_001.jpg` |
| **Key** | Đường dẫn tới object | `projects/1/images/dog.jpg` |
| **Region** | Vùng server | `ap-southeast-1` (Singapore) |
| **ACL** | Quyền truy cập | `public-read` hoặc `private` |
| **Pre-signed URL** | URL tạm thời có chữ ký | Hết hạn sau 15 phút |

### 3.5. Biến Môi Trường (.env)

```env
# File .env - BÍ MẬT, KHÔNG commit lên Git!
POSTGRES_PASSWORD=your_postgres_password
AWS_ACCESS_KEY=your_aws_access_key      # IAM User credentials
AWS_SECRET_KEY=your_aws_secret_key
BUCKET_NAME=your_s3_bucket_name         # Tên bucket S3
GOOGLE_CLIENT_ID=your_google_client_id  # OAuth2
JWT_SECRET_KEY=your_jwt_secret_key      # Ký JWT token
```

---

> 📌 **Tài liệu tham khảo:**
> - [Docker Documentation](https://docs.docker.com/)
> - [Docker Compose Docs](https://docs.docker.com/compose/)
> - [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)
