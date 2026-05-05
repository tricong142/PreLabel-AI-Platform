# PHẦN E: CÀI ĐẶT MÔI TRƯỜNG (SETUP REQUIREMENTS)

## Mục lục
1. [Tổng Quan Requirements](#1-tổng-quan-requirements)
2. [Python & AI Environment](#2-python--ai-environment)
3. [Java & Spring Boot](#3-java--spring-boot)
4. [Node.js & Frontend](#4-nodejs--frontend)
5. [Docker Desktop](#5-docker-desktop)
6. [Database Tools](#6-database-tools)
7. [Kiểm Thử API (Postman)](#7-kiểm-thử-api-postman)
8. [Trình Soạn Thảo](#8-trình-soạn-thảo)
9. [Checklist Cài Đặt](#9-checklist-cài-đặt)

---

## 1. Tổng Quan Requirements

```
  ┌─────────────────────────────────────────────────────────────┐
  │              YÊU CẦU HỆ THỐNG TỐI THIỂU                  │
  │                                                             │
  │  🖥️ RAM: 8GB (tối thiểu 4GB)                              │
  │  💾 Ổ cứng: 20GB trống                                    │
  │  🖥️ OS: Windows 10/11 (64-bit)                            │
  │  🌐 Internet: Cần thiết (tải Docker images, npm packages)  │
  └─────────────────────────────────────────────────────────────┘
```

| Công cụ | Phiên bản | Mục đích | Bắt buộc? |
|---------|----------|---------|-----------|
| **Python** | 3.10+ | Chạy AI Service (YOLOv8) | ✅ |
| **JDK** | 21 (dự án dùng) | Chạy Spring Boot Backend | ✅ |
| **Node.js** | 18+ | Chạy Nuxt.js Frontend | ✅ |
| **Docker Desktop** | Latest | Đóng gói & triển khai | ✅ |
| **Git** | Latest | Quản lý source code | ✅ |
| **pgAdmin/DBeaver** | Latest | Quản lý Database | Khuyên dùng |
| **Postman** | Latest | Test API | Khuyên dùng |
| **VS Code** | Latest | Soạn thảo code | Khuyên dùng |

---

## 2. Python & AI Environment

### 2.1. Cài Python 3.10+

```powershell
# Kiểm tra version
python --version
# Output: Python 3.10.x hoặc cao hơn

# Nếu chưa có: Tải từ https://www.python.org/downloads/
# ⚠️ QUAN TRỌNG: Tick "Add Python to PATH" khi cài đặt!
```

### 2.2. Virtual Environment (Môi Trường Ảo)

```
  TẠI SAO CẦN VENV?

  KHÔNG có venv:                     CÓ venv:
  ┌──────────────────┐              ┌──────────────────┐
  │ Python global    │              │ Dự án A (venv_A) │
  │                  │              │ torch==2.0        │
  │ torch==1.0 ❌    │              └──────────────────┘
  │ torch==2.0 ❌    │              ┌──────────────────┐
  │ → XUNG ĐỘT!     │              │ Dự án B (venv_B) │
  └──────────────────┘              │ torch==1.0        │
                                    └──────────────────┘
                                    → Cách ly hoàn toàn ✅
```

```powershell
# 1. Tạo virtual environment
cd the-final-ai
python -m venv venv

# 2. Kích hoạt venv
.\venv\Scripts\activate        # Windows PowerShell
# (venv) PS C:\...\the-final-ai>  ← Thấy (venv) = thành công

# 3. Cài đặt thư viện từ requirements.txt
pip install -r requirements.txt

# 4. Kiểm tra
pip list
# fastapi, uvicorn, ultralytics, pillow...

# 5. Chạy AI service
uvicorn main:app --reload --port 8000

# 6. Thoát venv khi xong
deactivate
```

### 2.3. File requirements.txt Của Dự Án

```
fastapi          # Web framework
uvicorn          # ASGI server
ultralytics      # YOLOv8
requests         # HTTP client (tải ảnh từ S3)
pydantic         # Data validation
pillow           # Xử lý ảnh
python-multipart # Upload file
```

---

## 3. Java & Spring Boot

### 3.1. Cài JDK 21

```powershell
# Kiểm tra
java -version
# Output: openjdk version "21.x.x"

# Tải: https://adoptium.net/ (Eclipse Temurin JDK 21)
# Hoặc: https://www.oracle.com/java/technologies/downloads/

# Kiểm tra JAVA_HOME
echo $env:JAVA_HOME
# C:\Program Files\Eclipse Adoptium\jdk-21...
```

### 3.2. Maven (Quản Lý Dependencies)

Dự án dùng **Maven Wrapper** (mvnw) - không cần cài Maven riêng:

```powershell
cd the-final-be

# Build project
.\mvnw.cmd clean package -DskipTests

# Chạy Spring Boot
.\mvnw.cmd spring-boot:run
# → Backend chạy tại http://localhost:5000
# → Swagger UI: http://localhost:5000/swagger-ui/index.html
```

### 3.3. File pom.xml - Dependencies Chính

```
  Spring Boot 3.5.5 + Java 21

  Dependencies quan trọng:
  ├── spring-boot-starter-web          ← REST API
  ├── spring-boot-starter-data-jpa     ← ORM (Hibernate)
  ├── spring-boot-starter-security     ← Bảo mật
  ├── spring-boot-starter-websocket    ← Real-time
  ├── spring-boot-starter-validation   ← Validate input
  ├── springdoc-openapi (Swagger)      ← API docs tự động
  ├── postgresql                       ← JDBC driver
  ├── aws-sdk-s3                       ← Upload ảnh lên S3
  ├── lombok                           ← Giảm boilerplate code
  ├── mapstruct                        ← DTO ↔ Entity mapping
  └── hibernate-types-60               ← JSONB support
```

---

## 4. Node.js & Frontend

### 4.1. Cài Node.js 18+

```powershell
# Kiểm tra
node --version
# v18.x.x hoặc v20.x.x

npm --version
# 9.x.x hoặc 10.x.x

# Tải: https://nodejs.org/ (LTS version)
```

### 4.2. Chạy Frontend

```powershell
cd the-final-fe

# Cài dependencies
npm install

# Chạy development server
npm run dev
# → Frontend chạy tại http://localhost:3000

# Build production
npm run build
```

### 4.3. Dependencies Frontend Chính

```
  Nuxt.js 3 + TypeScript

  ├── @unocss/nuxt        ← CSS utility (thay TailwindCSS)
  ├── shadcn-nuxt          ← UI components (Button, Dialog...)
  ├── @vueuse/nuxt         ← Vue utilities (useMouse, useStorage...)
  ├── @pinia/nuxt          ← State management
  ├── @nuxtjs/color-mode   ← Dark/Light mode
  └── vue-virtual-scroller ← Render danh sách ảnh lớn hiệu quả
```

---

## 5. Docker Desktop

### 5.1. Cài Đặt

```
  1. Tải: https://www.docker.com/products/docker-desktop/
  2. Cài đặt (cần restart máy)
  3. Bật WSL 2 (Windows Subsystem for Linux)
     → Settings → General → "Use WSL 2 based engine" ✅
  4. Cấp đủ RAM: Settings → Resources → Memory: ≥ 4GB
```

### 5.2. Kiểm Tra

```powershell
docker --version
# Docker version 24.x.x

docker-compose --version
# Docker Compose version v2.x.x

# Test chạy container
docker run hello-world
```

### 5.3. Chạy Toàn Bộ Dự Án Với Docker

```powershell
cd the-final

# 1. Tạo file .env (copy từ mẫu, điền thông tin thật)
# 2. Khởi động
docker-compose up -d --build

# 3. Kiểm tra
docker-compose ps
# NAME            STATUS    PORTS
# the_final_db    Up        0.0.0.0:5432->5432
# ai_service      Up        0.0.0.0:8000->8000
# core_backend    Up        0.0.0.0:8080->5000
# frontend_app    Up        0.0.0.0:3000->80

# 4. Truy cập
# Frontend:  http://localhost:3000
# Backend:   http://localhost:8080/swagger-ui/index.html
# AI:        http://localhost:8000
```

---

## 6. Database Tools

### 6.1. pgAdmin 4

```
  Tải: https://www.pgadmin.org/download/

  Kết nối:
  ┌──────────────────────────┐
  │ Host: localhost          │
  │ Port: 5432               │
  │ Database: the_final      │
  │ Username: postgres       │
  │ Password: (từ .env)      │
  └──────────────────────────┘
```

### 6.2. DBeaver (Thay thế)

```
  Tải: https://dbeaver.io/download/
  Hỗ trợ nhiều loại DB: PostgreSQL, MySQL, MongoDB...
  Giao diện thân thiện hơn pgAdmin.
```

---

## 7. Kiểm Thử API (Postman)

### 7.1. Cài Đặt

```
  Tải: https://www.postman.com/downloads/
```

### 7.2. Test API Ví Dụ

```
  Test AI Service:
  ┌────────────────────────────────────────┐
  │ Method: POST                           │
  │ URL: http://localhost:8000/predict-batch│
  │ Headers:                               │
  │   Content-Type: application/json       │
  │ Body (raw JSON):                       │
  │ {                                      │
  │   "images": [                          │
  │     {                                  │
  │       "imageId": 1,                    │
  │       "url": "https://example.com/img" │
  │     }                                  │
  │   ],                                   │
  │   "confidenceThreshold": 0.5           │
  │ }                                      │
  └────────────────────────────────────────┘

  Test Backend:
  ┌────────────────────────────────────────┐
  │ Method: GET                            │
  │ URL: http://localhost:8080/api/projects │
  │ Headers:                               │
  │   Authorization: Bearer <JWT_TOKEN>    │
  └────────────────────────────────────────┘
```

---

## 8. Trình Soạn Thảo

### 8.1. VS Code (Khuyên Dùng)

```
  Tải: https://code.visualstudio.com/

  Extensions nên cài:
  ┌──────────────────────────────────────────┐
  │ Python:                                  │
  │ • Python (Microsoft)                     │
  │ • Pylance                                │
  │                                          │
  │ Java:                                    │
  │ • Extension Pack for Java                │
  │ • Spring Boot Extension Pack             │
  │                                          │
  │ Frontend:                                │
  │ • Vue - Official (Volar)                 │
  │ • TypeScript Vue Plugin                  │
  │ • ESLint                                 │
  │                                          │
  │ DevOps:                                  │
  │ • Docker                                 │
  │ • Remote - Containers                    │
  │                                          │
  │ Tiện ích:                                │
  │ • GitLens                                │
  │ • Thunder Client (thay Postman)          │
  │ • Prettier                               │
  └──────────────────────────────────────────┘
```

### 8.2. IntelliJ IDEA (Cho Java)

```
  Tải: https://www.jetbrains.com/idea/
  • Community Edition: Miễn phí (đủ dùng)
  • Ultimate Edition: Có license sinh viên miễn phí
  → Tốt nhất cho Spring Boot development
```

---

## 9. Checklist Cài Đặt

```
  ☐ Python 3.10+           → python --version
  ☐ JDK 21                 → java -version
  ☐ Node.js 18+            → node --version
  ☐ Docker Desktop          → docker --version
  ☐ Git                     → git --version
  ☐ VS Code + Extensions
  ☐ Postman hoặc Thunder Client
  ☐ pgAdmin hoặc DBeaver
  ☐ Clone dự án + tạo .env
  ☐ docker-compose up -d --build → Kiểm tra 4 services chạy OK
```

---

> 📌 **Ghi chú quan trọng:**
> - Khi dùng Docker, bạn KHÔNG CẦN cài Python/Java/Node trên máy (Docker tự cài bên trong container)
> - Cài Python/Java/Node chỉ cần khi muốn **chạy trực tiếp không qua Docker** (dev mode)
> - File `.env` chứa thông tin BÍ MẬT → **KHÔNG BAO GIỜ** commit lên Git!
