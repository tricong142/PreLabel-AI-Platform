# PHẦN A: TRÍ TUỆ NHÂN TẠO & THỊ GIÁC MÁY TÍNH

## Mục lục
1. [Tổng quan Deep Learning](#1-tổng-quan-deep-learning)
2. [Mô hình YOLOv8](#2-mô-hình-yolov8)
3. [Xử lý hình ảnh](#3-xử-lý-hình-ảnh)
4. [Active Learning](#4-active-learning)

---

## 1. Tổng Quan Deep Learning

### 1.1. Neural Network (Mạng Nơ-ron)

Mạng nơ-ron nhân tạo mô phỏng cách não người xử lý thông tin, gồm các **neuron** kết nối thành các lớp:

```
  INPUT LAYER        HIDDEN LAYERS         OUTPUT LAYER
  (Dữ liệu vào)     (Xử lý đặc trưng)    (Kết quả)

  ┌───┐
  │ x₁├──────┐
  └───┘      │     ┌───┐
             ├────►│ h₁├──────┐
  ┌───┐      │     └───┘      │     ┌───┐
  │ x₂├──────┤                ├────►│ ŷ │ ← Dự đoán
  └───┘      │     ┌───┐      │     └───┘
             ├────►│ h₂├──────┘
  ┌───┐      │     └───┘
  │ x₃├──────┘
  └───┘

  Mỗi kết nối có trọng số (weight) w
  Mỗi neuron: output = activation(Σ(wᵢ × xᵢ) + bias)
```

**Các khái niệm cốt lõi:**

| Thuật ngữ | Tiếng Việt | Giải thích |
|-----------|-----------|------------|
| Weight (w) | Trọng số | Mức độ ảnh hưởng của mỗi đầu vào |
| Bias (b) | Độ lệch | Giá trị bù thêm cho neuron |
| Activation | Hàm kích hoạt | Quyết định neuron có "cháy" không (ReLU, Sigmoid...) |
| Loss Function | Hàm mất mát | Đo sai số giữa dự đoán và thực tế |
| Backpropagation | Lan truyền ngược | Thuật toán cập nhật trọng số để giảm sai số |
| Epoch | Vòng lặp | Một lượt duyệt qua toàn bộ dữ liệu huấn luyện |
| Learning Rate | Tốc độ học | Bước nhảy khi cập nhật trọng số (thường 0.001) |

### 1.2. Convolutional Neural Network (CNN)

CNN là kiến trúc chuyên biệt cho **xử lý ảnh**, tự động trích xuất đặc trưng:

```
  ẢNH ĐẦU VÀO         CONV LAYERS              FC LAYERS        OUTPUT
  (224×224×3)          (Trích đặc trưng)        (Phân loại)

  ┌──────────┐    ┌────────┐  ┌────────┐    ┌──────┐    ┌────────┐
  │          │    │ Conv   │  │ Conv   │    │      │    │ Chó:92%│
  │  🐕 Ảnh │───►│ + ReLU │─►│ + Pool │───►│ FC   │───►│ Mèo: 5%│
  │          │    │ Filter │  │ 2×2    │    │ Layer│    │ Xe:  3%│
  └──────────┘    └────────┘  └────────┘    └──────┘    └────────┘
                  Phát hiện    Giảm kích     Tổng hợp    Xác suất
                  cạnh, góc    thước         đặc trưng   từng lớp
```

**Các lớp trong CNN:**

| Lớp | Chức năng | Ví dụ |
|-----|----------|-------|
| **Convolution** | Quét bộ lọc (filter) trên ảnh để tìm đặc trưng | Filter 3×3 phát hiện cạnh ngang |
| **ReLU** | Kích hoạt: giữ giá trị dương, loại bỏ âm | f(x) = max(0, x) |
| **Pooling** | Giảm kích thước, giữ đặc trưng quan trọng | Max Pooling 2×2 |
| **Fully Connected** | Kết nối tất cả neuron để phân loại | 4096 → 1000 lớp |

---

## 2. Mô Hình YOLOv8

### 2.1. YOLO là gì?

**YOLO = You Only Look Once** (Bạn Chỉ Cần Nhìn Một Lần)

Khác với các phương pháp truyền thống quét ảnh nhiều lần, YOLO xử lý toàn bộ ảnh trong **MỘT lần duy nhất** → Tốc độ cực nhanh, phù hợp real-time.

```
  PHƯƠNG PHÁP TRUYỀN THỐNG (R-CNN):
  ┌─────────┐    ┌──────────────┐    ┌────────────┐    ┌──────────┐
  │  Ảnh    │───►│ Đề xuất ~2000│───►│ Phân loại  │───►│ Kết quả  │
  │         │    │ vùng (Region)│    │ từng vùng  │    │ CHẬM ❌  │
  └─────────┘    └──────────────┘    └────────────┘    └──────────┘

  PHƯƠNG PHÁP YOLO:
  ┌─────────┐    ┌──────────────┐    ┌──────────┐
  │  Ảnh    │───►│ Một mạng CNN │───►│ Kết quả  │
  │         │    │ duy nhất     │    │ NHANH ✅ │
  └─────────┘    └──────────────┘    └──────────┘
```

### 2.2. Kiến Trúc YOLOv8

YOLOv8 (Ultralytics, 2023) có 3 phần chính:

```
  ┌─────────────────────────────────────────────────────────────┐
  │                    KIẾN TRÚC YOLOv8                        │
  │                                                             │
  │  ┌──────────┐    ┌──────────────┐    ┌─────────────────┐   │
  │  │ BACKBONE │───►│    NECK      │───►│      HEAD       │   │
  │  │ CSPDark  │    │ FPN + PAN    │    │ Decoupled Head  │   │
  │  │          │    │              │    │                 │   │
  │  │ Trích    │    │ Gộp đặc      │    │ • Bbox (x,y,w,h)│  │
  │  │ xuất đặc │    │ trưng đa     │    │ • Confidence    │   │
  │  │ trưng    │    │ tỷ lệ        │    │ • Class Label   │   │
  │  └──────────┘    └──────────────┘    └─────────────────┘   │
  │                                                             │
  │  Ảnh 640×640 ──────────────────────► [class, x, y, w, h, conf]│
  └─────────────────────────────────────────────────────────────┘
```

**3 phần chính:**

| Phần | Tên | Chức năng |
|------|-----|----------|
| **Backbone** | CSPDarknet | Trích xuất đặc trưng từ ảnh (cạnh → hình dạng → vật thể) |
| **Neck** | FPN + PAN | Kết hợp đặc trưng ở nhiều tỷ lệ (vật nhỏ + vật lớn) |
| **Head** | Decoupled Head | Dự đoán riêng biệt: vị trí (bbox) và phân loại (class) |

### 2.3. Ba Khái Niệm Quan Trọng Nhất

#### a) Bounding Box (Khung bao)

```
  Ảnh gốc:                  Bounding Box:
  ┌────────────────────┐     ┌────────────────────┐
  │                    │     │    (x, y)           │
  │     🐕             │     │     ┌──── w ────┐   │
  │                    │     │     │           │   │
  │                    │ ──► │     │  🐕       │ h │
  │                    │     │     │           │   │
  │                    │     │     └───────────┘   │
  └────────────────────┘     └────────────────────┘

  Trong dự án, tọa độ lưu dạng (x1, y1, x2, y2):
  • (x1, y1) = góc trên-trái
  • (x2, y2) = góc dưới-phải
```

**Trong code `main.py` của dự án:**
```python
coords = box.xyxy[0].tolist()  # [x1, y1, x2, y2]
predictions.append({
    "label": class_name,
    "confidence": conf,
    "dataJson": {
        "x1": int(coords[0]), "y1": int(coords[1]),
        "x2": int(coords[2]), "y2": int(coords[3])
    }
})
```

#### b) Confidence Score (Độ tin cậy)

```
  Confidence = Objectness × Class Probability

  Ví dụ:
  ┌─────────────────────────────────────┐
  │  "person" conf=0.95  ← Rất chắc    │
  │  "car"    conf=0.72  ← Khá chắc    │
  │  "dog"    conf=0.31  ← Không chắc   │
  └─────────────────────────────────────┘

  Ngưỡng (Threshold) trong dự án: 0.5 (mặc định)
  → Chỉ giữ kết quả có conf >= 0.5
```

**Trong code:**
```python
class BatchAutoLabelRequest(BaseModel):
    confidenceThreshold: float = 0.5  # Ngưỡng mặc định

yolo_results = model(pil_image, conf=req.confidenceThreshold)
```

#### c) Class Label (Nhãn lớp)

YOLOv8n pre-trained trên COCO Dataset gồm **80 lớp** vật thể:

```
  ID │ Tên          │ ID │ Tên
  ───┼──────────────┼────┼──────────
  0  │ person       │ 2  │ car
  1  │ bicycle      │ 3  │ motorcycle
  5  │ bus          │ 7  │ truck
  14 │ bird         │ 15 │ cat
  16 │ dog          │ 17 │ horse
  ...│ ...          │ 79 │ toothbrush
```

**Lọc class trong code:**
```python
if req.targetClasses and class_name not in req.targetClasses:
    continue  # Bỏ qua class không cần
```

### 2.4. Các Biến Thể YOLOv8

| Model | Params | mAP50-95 | Tốc độ (ms) | Dùng cho |
|-------|--------|----------|-------------|----------|
| **YOLOv8n** ← Dự án dùng | 3.2M | 37.3 | 1.2 | Edge/Mobile |
| YOLOv8s | 11.2M | 44.9 | 1.4 | Cân bằng |
| YOLOv8m | 25.9M | 50.2 | 2.7 | Đa dụng |
| YOLOv8l | 43.7M | 52.9 | 4.0 | Độ chính xác cao |
| YOLOv8x | 68.2M | 53.9 | 6.2 | Chính xác nhất |

### 2.5. Metric Đánh Giá

```
                    Thực tế
                  Có    │  Không
              ┌─────────┼─────────┐
  Dự    Có    │   TP    │   FP    │  ← Precision = TP/(TP+FP)
  đoán        │ (Đúng)  │ (Báo   │     "Bao nhiêu % dự đoán là đúng?"
              │         │  nhầm)  │
              ├─────────┼─────────┤
       Không  │   FN    │   TN    │
              │ (Bỏ sót)│ (Đúng) │
              └─────────┼─────────┘
                        │
              Recall = TP/(TP+FN)
              "Bao nhiêu % vật thể được tìm thấy?"

  IoU (Intersection over Union):
  ┌───────────────────┐
  │  Bbox dự đoán     │
  │     ┌─────────┐   │     IoU = Diện tích giao / Diện tích hợp
  │     │ GIAO    │   │     IoU > 0.5 → Đúng (TP)
  └─────│─────────│───┘     IoU < 0.5 → Sai (FP)
        │  Bbox   │
        │  thực tế│
        └─────────┘
```

---

## 3. Xử Lý Hình Ảnh

### 3.1. Pillow (PIL) - Thư Viện Trong Dự Án

Dự án sử dụng **Pillow** để xử lý ảnh trước khi đưa vào YOLO:

```python
from PIL import Image
from io import BytesIO
import requests

# 1. Tải ảnh từ URL (AWS S3)
response = requests.get(img_item.url, timeout=10)

# 2. Chuyển bytes → PIL Image
pil_image = Image.open(BytesIO(response.content))

# 3. Đưa vào YOLO (tự resize về 640×640)
results = model(pil_image, conf=0.5)
```

### 3.2. Pipeline Xử Lý Ảnh

```
  ┌────────────┐    ┌────────────┐    ┌────────────┐    ┌────────────┐
  │ 1. TẢI ẢNH │───►│ 2. DECODE  │───►│ 3. RESIZE  │───►│ 4. CHUẨN   │
  │ từ URL/S3  │    │ Bytes→RGB  │    │ → 640×640  │    │ HÓA 0→1   │
  └────────────┘    └────────────┘    └────────────┘    └────────────┘
       │                  │                 │                  │
   requests.get()    Image.open()     Tự động bởi       /255.0
                                      YOLOv8
```

### 3.3. OpenCV vs Pillow

| Tính năng | OpenCV (cv2) | Pillow (PIL) |
|-----------|-------------|-------------|
| Đọc ảnh | `cv2.imread()` BGR | `Image.open()` RGB |
| Resize | `cv2.resize()` | `image.resize()` |
| Vẽ bbox | `cv2.rectangle()` | `ImageDraw.rectangle()` |
| Video | ✅ Hỗ trợ | ❌ Không |
| Tốc độ | Nhanh hơn (C++) | Chậm hơn |
| **Dự án dùng** | Frontend (nếu cần) | **Backend AI ✅** |

### 3.4. Các Kỹ Thuật Tiền Xử Lý Phổ Biến

```python
# --- Resize (Thay đổi kích thước) ---
img = img.resize((640, 640))  # YOLOv8 yêu cầu

# --- Normalize (Chuẩn hóa) ---
import numpy as np
img_array = np.array(img) / 255.0  # Pixel: 0-255 → 0.0-1.0

# --- Augmentation (Tăng cường dữ liệu) ---
# Lật ảnh, xoay, thay đổi độ sáng → Tăng lượng data huấn luyện
img_flipped = img.transpose(Image.FLIP_LEFT_RIGHT)
```

---

## 4. Active Learning

### 4.1. Khái Niệm

Active Learning là chiến lược **dùng nhãn con người đã sửa để huấn luyện lại** mô hình AI, tạo vòng lặp cải tiến liên tục:

```
  ┌──────────────────────────────────────────────────────────────┐
  │              VÒNG LẶP ACTIVE LEARNING                       │
  │                                                              │
  │   ┌─────────┐    ┌──────────┐    ┌──────────┐              │
  │   │ 1. AI   │───►│ 2. NGƯỜI │───►│ 3. HUẤN  │              │
  │   │ Dự đoán │    │ Sửa nhãn │    │ LUYỆN LẠI│              │
  │   │ (Auto)  │    │ (Review) │    │ (Retrain)│              │
  │   └────▲────┘    └──────────┘    └────┬─────┘              │
  │        │                              │                     │
  │        └──────────────────────────────┘                     │
  │              AI ngày càng thông minh hơn!                   │
  └──────────────────────────────────────────────────────────────┘
```

### 4.2. Áp Dụng Trong Dự Án

```
  Trong hệ thống Pre-Label AI:

  Bước 1: Upload 1000 ảnh lên hệ thống
           ↓
  Bước 2: AI (YOLOv8) tự gán nhãn → status = "AUTO_LABELED"
           ↓
  Bước 3: Annotator (con người) review từng ảnh trên Canvas
           • Sửa bbox sai vị trí (kéo-thả)
           • Xóa nhãn sai
           • Thêm nhãn bị thiếu
           → status = "REVIEWED"
           ↓
  Bước 4: Export dữ liệu đã review → COCO/YOLO format
           ↓
  Bước 5: Dùng dữ liệu sạch để Fine-tune lại YOLOv8
           → Model mới chính xác hơn cho domain cụ thể!
```

### 4.3. Trạng Thái Annotation Trong Dự Án

```java
// File: AnnotationStatus.java (Backend)
public enum AnnotationStatus {
    MANUAL,          // Người vẽ thủ công
    AI_PREDICTION,   // AI gợi ý (chưa review)
    REVIEWED         // Đã được con người duyệt
}

// File: ImageStatus.java
public enum ImageStatus {
    UNLABELED,       // Chưa gán nhãn
    LABELED,         // Đã gán nhãn thủ công
    AUTO_LABELED,    // AI đã gán nhãn
    REVIEWED         // Đã review xong
}
```

### 4.4. Chiến Lược Chọn Mẫu (Sampling Strategies)

| Chiến lược | Cách chọn | Ưu điểm |
|-----------|----------|---------|
| **Uncertainty Sampling** | Chọn ảnh AI ít chắc chắn nhất (conf thấp) | Cải thiện nhanh nhất |
| **Random Sampling** | Chọn ngẫu nhiên | Đơn giản, tránh bias |
| **Diversity Sampling** | Chọn ảnh đa dạng nhất | Phủ rộng nhiều trường hợp |
| **Trong dự án** | Tất cả ảnh AUTO_LABELED đều được review | Đảm bảo chất lượng |

---

## 5. Bài Tập Thực Hành (Tự Nghiên Cứu)

1. **Chạy thử YOLOv8**: Cài `ultralytics`, chạy detect trên 1 ảnh bất kỳ
2. **Đọc hiểu `main.py`**: Giải thích từng dòng code trong file AI service
3. **So sánh model**: Thử thay `yolov8n.pt` bằng `yolov8s.pt`, so sánh kết quả
4. **Tìm hiểu COCO format**: Cấu trúc JSON của COCO annotation là gì?

---

> 📌 **Tài liệu tham khảo:**
> - [Ultralytics YOLOv8 Docs](https://docs.ultralytics.com/)
> - [COCO Dataset](https://cocodataset.org/)
> - [Pillow Documentation](https://pillow.readthedocs.io/)
> - Paper: "You Only Look Once" (Redmon et al., 2016)
