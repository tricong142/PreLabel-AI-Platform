# 📋 PHÂN TÍCH YÊU CẦU BÀI TOÁN (Requirement Analysis)

## 1. Các Đối Tượng Sử Dụng & Quyền Hạn

### 1.1. Bảng Actor-Permission

Hệ thống mới mở rộng từ 3 role (anh Luận) thành 4 role rõ ràng hơn:

```
  ┌──────────────────────────────────────────────────────────────┐
  │                    PHÂN CẤP QUYỀN HẠN                      │
  │                                                              │
  │  ADMIN (Quản trị viên)                                      │
  │    │                                                         │
  │    ├── PM (Project Manager / Quản lý dự án)                 │
  │    │     │                                                   │
  │    │     ├── REVIEWER (Người kiểm duyệt)     ← MỚI         │
  │    │     │                                                   │
  │    │     └── ANNOTATOR (Người gán nhãn)                     │
  │    │                                                         │
  │    └── VIEWER (Người xem)                     ← MỚI         │
  └──────────────────────────────────────────────────────────────┘
```

| Chức năng | ADMIN | PM | REVIEWER | ANNOTATOR | VIEWER |
|-----------|:-----:|:--:|:--------:|:---------:|:------:|
| **Quản lý Team** | | | | | |
| Tạo/xóa Team | ✅ | ❌ | ❌ | ❌ | ❌ |
| Mời thành viên | ✅ | ✅ | ❌ | ❌ | ❌ |
| Phân quyền member | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Quản lý Project** | | | | | |
| Tạo/sửa/xóa Project | ✅ | ✅ | ❌ | ❌ | ❌ |
| Tạo/quản lý Labels | ✅ | ✅ | ❌ | ❌ | ❌ |
| Upload ảnh (Batch) | ✅ | ✅ | ❌ | ❌ | ❌ |
| Xóa ảnh | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Gán nhãn** | | | | | |
| Chạy Auto-Label (AI) | ✅ | ✅ | ❌ | ❌ | ❌ |
| Gán nhãn thủ công | ✅ | ✅ | ✅ | ✅ | ❌ |
| Sửa nhãn của mình | ✅ | ✅ | ✅ | ✅ | ❌ |
| Sửa nhãn người khác | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Kiểm duyệt** | | | | | |
| Review & Approve nhãn | ✅ | ✅ | ✅ | ❌ | ❌ |
| Reject & yêu cầu sửa | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Export & Dataset** | | | | | |
| Tạo Dataset | ✅ | ✅ | ❌ | ❌ | ❌ |
| Export (COCO/YOLO/VOC) | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Xem** | | | | | |
| Xem Dashboard/Thống kê | ✅ | ✅ | ✅ | ✅ | ✅ |
| Xem ảnh & nhãn | ✅ | ✅ | ✅ | ✅ | ✅ |

### 1.2. Mô Tả Chi Tiết Từng Actor

**ADMIN** – Toàn quyền hệ thống:
- Tạo Team, mời thành viên, phân quyền
- Quản lý toàn bộ Projects trong Team
- Cấu hình AI service, quản lý S3 storage

**PM (Project Manager)** – Quản lý dự án:
- Tạo Project, định nghĩa Labels, upload ảnh
- Phân công Annotator cho từng batch ảnh
- Chạy AI auto-label, theo dõi tiến độ
- Export dataset đã gán nhãn

**REVIEWER** ← **MỚI so với anh Luận**:
- Review nhãn do Annotator hoặc AI tạo
- Approve (chấp nhận) hoặc Reject (từ chối)
- Sửa nhãn sai trực tiếp trên Canvas
- Đảm bảo chất lượng dữ liệu

**ANNOTATOR** – Người gán nhãn:
- Xem ảnh được phân công
- Vẽ BBox/Polygon trên Canvas
- Sửa/xóa nhãn AI đã gợi ý
- Chỉ sửa được nhãn của chính mình

**VIEWER** ← **MỚI**:
- Chỉ xem, không chỉnh sửa
- Phù hợp cho khách mời, giảng viên muốn theo dõi

---

## 2. So Sánh Hệ Thống Cũ vs Mới

### 2.1. Bảng Gap Analysis

| Tiêu chí | Hệ thống Anh Luận (Cũ) | Hệ thống NCKH (Mới) |
|----------|------------------------|---------------------|
| **Kiến trúc** | Microservices cơ bản (3 service) | Microservices + Message Queue |
| **Roles** | 3 role: ADMIN, PM, ANNOTATOR | 5 role: +REVIEWER, +VIEWER |
| **Cộng tác** | Đơn luồng (1 người/1 ảnh) | Đa luồng (nhiều người/1 project) |
| **Image Locking** | Chưa có | WebSocket lock real-time |
| **Annotation Type** | Chỉ BBox | BBox + Polygon + Segmentation |
| **Canvas Library** | Canvas API thuần | Konva.js/Fabric.js (mượt hơn) |
| **AI Model** | YOLOv8n (pre-trained COCO) | YOLOv8 fine-tuned + custom domain |
| **Batch Processing** | Đồng bộ (chờ xong mới trả) | Bất đồng bộ (Message Queue) |
| **Conflict Resolution** | Chưa xử lý | Optimistic Locking + OT/CRDTs |
| **Upload** | Qua Backend (nút thắt) | Direct-to-Cloud (Pre-signed URL) |
| **Review Workflow** | Không có workflow | UNLABELED→AUTO_LABELED→REVIEWED |
| **Auto-save** | Không có | Optimistic UI + Auto-save |
| **Export Formats** | Chưa hoàn thiện | COCO, YOLO, Pascal VOC |
| **Đánh giá AI** | Không đo | mAP, Precision, Recall, IoU |

### 2.2. Sơ Đồ So Sánh Kiến Trúc

```
  HỆ THỐNG CŨ (Anh Luận):
  ┌──────┐    ┌──────────┐    ┌──────┐
  │  FE  │───►│ Spring   │───►│  AI  │
  │      │    │ Boot     │    │(sync)│
  └──────┘    └────┬─────┘    └──────┘
                   │
              ┌────▼────┐
              │PostgreSQL│
              └─────────┘
  → AI xử lý ĐỒNG BỘ: UI bị treo khi AI đang chạy
  → Không có cơ chế chống xung đột

  HỆ THỐNG MỚI (NCKH 2026):
  ┌──────┐    ┌──────────┐    ┌──────────┐    ┌──────┐
  │  FE  │◄──►│ Spring   │───►│ RabbitMQ │───►│  AI  │
  │ WS   │    │ Boot     │    │ (Queue)  │    │(async│
  └──────┘    └────┬─────┘    └──────────┘    └──────┘
                   │
              ┌────▼────┐
              │PostgreSQL│
              └─────────┘
  → AI xử lý BẤT ĐỒNG BỘ: UI không bị treo
  → WebSocket thông báo real-time khi AI xong
  → Optimistic Locking chống xung đột
```

---

## 3. Kịch Bản Xung Đột Dữ Liệu

### 3.1. Danh Sách Kịch Bản

```
  ┌──────────────────────────────────────────────────────────────┐
  │              CÁC KỊCH BẢN XUNG ĐỘT                        │
  │                                                              │
  │  KC-01: Hai người cùng sửa 1 annotation                    │
  │  KC-02: AI auto-label đè lên nhãn thủ công                 │
  │  KC-03: Reviewer sửa trong khi Annotator đang sửa          │
  │  KC-04: Hai người cùng upload ảnh trùng tên                │
  │  KC-05: Export dataset trong khi đang gán nhãn              │
  │  KC-06: Xóa Label đang được sử dụng bởi annotations        │
  │  KC-07: Mạng mất kết nối giữa chừng khi đang gán nhãn     │
  └──────────────────────────────────────────────────────────────┘
```

### 3.2. Phân Tích Chi Tiết & Giải Pháp

#### KC-01: Hai người cùng sửa 1 annotation

```
  Tình huống:
  User A (Annotator)            User B (Reviewer)
       │                              │
  t=0  │ Mở ảnh #42, sửa bbox "car"  │
  t=1  │                              │ Mở ảnh #42, sửa bbox "car"
  t=2  │ Save: x1=50,y1=30           │
  t=3  │                              │ Save: x1=80,y1=60
       │                              │
       └──── XUNG ĐỘT! Ai thắng? ────┘

  Giải pháp: IMAGE LOCKING + OPTIMISTIC LOCKING
  ┌────────────────────────────────────────────────────────────┐
  │ 1. WebSocket Image Lock:                                   │
  │    - User A mở ảnh → broadcast lock qua WebSocket          │
  │    - User B thấy icon 🔒 → không sửa được                │
  │    - User A đóng ảnh → unlock                             │
  │                                                            │
  │ 2. Optimistic Locking (backup):                            │
  │    - Mỗi annotation có field "version"                    │
  │    - UPDATE ... WHERE id=? AND version=?                  │
  │    - Nếu version không khớp → báo lỗi "đã bị sửa"       │
  └────────────────────────────────────────────────────────────┘
```

#### KC-02: AI auto-label đè lên nhãn thủ công

```
  Tình huống:
  PM chạy Auto-Label cho batch 500 ảnh
  Nhưng 50 ảnh trong đó đã có nhãn thủ công (MANUAL)

  Giải pháp: KHÔNG ĐÈ LÊN
  ┌────────────────────────────────────────────────────────────┐
  │ Rule: AI chỉ gán nhãn cho ảnh có status = UNLABELED      │
  │                                                            │
  │ IF image.status == UNLABELED:                             │
  │     → Tạo annotation mới, status = AI_PREDICTION          │
  │ ELSE IF image.status IN (LABELED, REVIEWED):              │
  │     → BỎ QUA, không đè lên nhãn con người                │
  └────────────────────────────────────────────────────────────┘
```

#### KC-03: Reviewer sửa trong khi Annotator đang sửa

```
  Giải pháp: PHÂN QUYỀN THEO TRẠNG THÁI
  ┌────────────────────────────────────────────────────────────┐
  │ Workflow trạng thái:                                       │
  │                                                            │
  │ UNLABELED ──(AI)──► AUTO_LABELED ──(Review)──► REVIEWED   │
  │     │                                    ▲                │
  │     └──(Manual)──► LABELED ──(Submit)────┘                │
  │                                                            │
  │ Rule:                                                      │
  │ • Annotator chỉ sửa ảnh: UNLABELED, AUTO_LABELED         │
  │ • Reviewer chỉ sửa ảnh: LABELED (đã submit)              │
  │ • Khi Reviewer reject → quay lại AUTO_LABELED             │
  └────────────────────────────────────────────────────────────┘
```

#### KC-07: Mạng mất kết nối giữa chừng

```
  Giải pháp: OPTIMISTIC UI + AUTO-SAVE + LOCAL QUEUE
  ┌────────────────────────────────────────────────────────────┐
  │ 1. Auto-save mỗi 30 giây vào localStorage                │
  │ 2. Khi mất mạng:                                          │
  │    - Lưu thay đổi vào IndexedDB (offline queue)           │
  │    - Hiển thị badge "Offline - Chưa đồng bộ"             │
  │ 3. Khi có mạng lại:                                       │
  │    - Replay tất cả thay đổi từ queue                      │
  │    - Kiểm tra version conflict                            │
  │    - Hiển thị "Đã đồng bộ ✅"                            │
  └────────────────────────────────────────────────────────────┘
```

---

## 4. Use Case Diagram

```
                         ┌───────────────────────────────────┐
                         │        HỆ THỐNG PRE-LABEL AI     │
                         │                                   │
  ┌──────┐               │  ┌─────────────────────────┐     │
  │ADMIN │──────────────────►│ UC-01: Quản lý Team     │     │
  │      │──────────────────►│ UC-02: Quản lý Member   │     │
  └──────┘               │  │ UC-03: Phân quyền       │     │
                         │  └─────────────────────────┘     │
  ┌──────┐               │                                   │
  │ PM   │──────────────────►┌─────────────────────────┐     │
  │      │──────────────────►│ UC-04: CRUD Project     │     │
  │      │──────────────────►│ UC-05: Upload ảnh       │     │
  │      │──────────────────►│ UC-06: Quản lý Labels   │     │
  │      │──────────────────►│ UC-07: Chạy Auto-Label  │     │
  │      │──────────────────►│ UC-08: Tạo Dataset      │     │
  └──────┘               │  └─────────────────────────┘     │
                         │                                   │
  ┌────────┐             │  ┌─────────────────────────┐     │
  │REVIEWER│────────────────►│ UC-09: Review nhãn      │     │
  │        │────────────────►│ UC-10: Approve/Reject   │     │
  │        │────────────────►│ UC-11: Export dataset    │     │
  └────────┘             │  └─────────────────────────┘     │
                         │                                   │
  ┌─────────┐            │  ┌─────────────────────────┐     │
  │ANNOTATOR│───────────────►│ UC-12: Gán nhãn (Canvas)│     │
  │         │───────────────►│ UC-13: Sửa nhãn AI      │     │
  │         │───────────────►│ UC-14: Submit để review  │     │
  └─────────┘            │  └─────────────────────────┘     │
                         │                                   │
  ┌──────┐               │  ┌─────────────────────────┐     │
  │VIEWER│──────────────────►│ UC-15: Xem Dashboard    │     │
  │      │──────────────────►│ UC-16: Xem ảnh & nhãn   │     │
  └──────┘               │  └─────────────────────────┘     │
                         └───────────────────────────────────┘
```

---

## 5. Yêu Cầu Phi Chức Năng

| STT | Yêu cầu | Chỉ tiêu cụ thể |
|:---:|---------|-----------------|
| NFR-01 | **Hiệu năng** | API response < 500ms (95th percentile) |
| NFR-02 | **Scalability** | Hỗ trợ ≥ 10 người dùng đồng thời |
| NFR-03 | **Storage** | Xử lý ≥ 10,000 ảnh / project |
| NFR-04 | **AI Speed** | Auto-label ≤ 5 giây / ảnh |
| NFR-05 | **Sync Delay** | WebSocket delay < 1 giây |
| NFR-06 | **Uptime** | Hệ thống hoạt động ≥ 99% |
| NFR-07 | **Security** | JWT + OAuth2 + HTTPS |
| NFR-08 | **Data Format** | Export COCO JSON, YOLO txt, Pascal VOC XML |
