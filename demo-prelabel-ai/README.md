# 🏷️ Pre-Label AI — Demo Prototype

> Bản demo giao diện cho dự án NCKH "Nền tảng Cộng tác Gán nhãn Dữ liệu Hình ảnh tích hợp AI"

## 🚀 Chạy Demo

```powershell
cd demo-prelabel-ai
python -m http.server 8888
# Mở browser: http://localhost:8888
```

## 📁 Cấu trúc

| File | Mô tả |
|------|--------|
| `index.html` | **Dashboard** — Thống kê, biểu đồ tiến độ, danh sách dự án |
| `workspace.html` | **Annotation Workspace** — Công cụ gán nhãn trên Canvas |
| `style.css` | Design system — Dark theme, glassmorphism |
| `app.js` | Logic Dashboard — Charts, counters, activity log |
| `workspace.js` | Logic Workspace — Canvas drawing, bbox CRUD, mock AI |

## ✨ Tính năng Demo

### Dashboard
- 4 stat cards với animated counters
- Biểu đồ tiến độ Canvas (Tổng/AI/Reviewed)
- Activity log real-time
- Project cards với progress bar

### Annotation Workspace
- **Canvas annotation**: Vẽ, kéo, di chuyển bounding box
- **Toolbar**: Select (V), BBox (B), Polygon (P), Undo, Delete, Zoom
- **Label panel**: 6 labels với color coding
- **Mock Auto-Label**: Nút "🤖 Auto Label" mô phỏng YOLOv8
- **Keyboard shortcuts**: B/V/P, Delete, Ctrl+Z, Arrow keys, +/-
- **Status tracking**: UNLABELED → AUTO_LABELED → LABELED → REVIEWED

## 🎓 Mục đích học tập

Demo này minh họa các kỹ thuật:
1. **HTML5 Canvas API** — Vẽ bbox, xử lý mouse events
2. **State management** — Quản lý annotations bằng JavaScript
3. **UI/UX Design** — Dark theme, micro-animations
4. **Data flow** — Mô phỏng luồng AI → Backend → Frontend
