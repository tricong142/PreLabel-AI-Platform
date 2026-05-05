# PHẦN C: GIAO DIỆN & CÔNG CỤ TƯƠNG TÁC (FRONTEND)

## Mục lục
1. [Nuxt.js & Vue.js](#1-nuxtjs--vuejs)
2. [HTML5 Canvas API](#2-html5-canvas-api)
3. [WebSocket Real-time](#3-websocket-real-time)
4. [State Management (Pinia)](#4-state-management-pinia)

---

## 1. Nuxt.js & Vue.js

### 1.1. Vue.js Cơ Bản

Vue.js là framework JavaScript **reactive** (phản ứng) - khi dữ liệu thay đổi, giao diện tự động cập nhật:

```
  ┌──────────────────────────────────────────────┐
  │              VUE.JS REACTIVITY               │
  │                                              │
  │   Data (ref/reactive)                        │
  │        │                                     │
  │        ▼ thay đổi                            │
  │   ┌──────────┐    tự động    ┌────────────┐  │
  │   │ State    │──────────────►│    DOM     │  │
  │   │ count: 5 │    render     │ <p>5</p>   │  │
  │   └──────────┘               └────────────┘  │
  │                                              │
  │   Không cần document.getElementById()!       │
  └──────────────────────────────────────────────┘
```

**3 khái niệm chính:**

```vue
<template>
  <!-- TEMPLATE: HTML + Vue directives -->
  <div>
    <p>{{ count }}</p>            <!-- Hiển thị data -->
    <button @click="increment">  <!-- Lắng nghe sự kiện -->
      Tăng
    </button>
    <ul>
      <li v-for="img in images" :key="img.id">  <!-- Lặp -->
        {{ img.fileName }}
      </li>
    </ul>
  </div>
</template>

<script setup>
// SCRIPT: Logic (Composition API)
import { ref } from 'vue'

const count = ref(0)  // Reactive state
const increment = () => { count.value++ }
</script>

<style scoped>
/* STYLE: CSS riêng cho component này */
p { color: blue; }
</style>
```

### 1.2. Nuxt.js = Vue.js + Tính Năng Mở Rộng

```
  Vue.js (Library)              Nuxt.js (Framework)
  ┌──────────────┐             ┌──────────────────────┐
  │ • Component  │             │ Tất cả Vue.js +      │
  │ • Reactivity │    ────►    │ • File-based Routing  │
  │ • Template   │             │ • Auto-imports        │
  │              │             │ • SSR/SSG support     │
  │              │             │ • Middleware           │
  │              │             │ • Layouts              │
  └──────────────┘             └──────────────────────┘
```

### 1.3. Cấu Trúc Frontend Dự Án

```
  the-final-fe/
  ├── pages/                    ← File = Route (tự động)
  │   ├── index.vue             → /          (Trang chủ)
  │   ├── dashboard.vue         → /dashboard
  │   ├── annotate.vue          → /annotate  (Gán nhãn)
  │   ├── teams.vue             → /teams
  │   ├── projects/             → /projects/*
  │   └── settings/             → /settings/*
  │
  ├── components/               ← UI components tái sử dụng
  │   ├── ui/                   ← shadcn-vue (Button, Dialog...)
  │   ├── projects/             ← Project cards, lists
  │   └── dashboard/            ← Charts, statistics
  │
  ├── composables/              ← Logic tái sử dụng (hooks)
  │   ├── useAuth.ts            ← Xác thực
  │   ├── useAnnotation.ts      ← Gán nhãn
  │   ├── useImageUpload.ts     ← Upload ảnh
  │   └── useProjects.ts        ← Quản lý dự án
  │
  ├── stores/                   ← Pinia state management
  └── middleware/               ← Route guards (kiểm tra auth)
```

### 1.4. Composables Pattern

```typescript
// composables/useAnnotation.ts - Logic gán nhãn tách riêng
export const useAnnotation = () => {
  const { get, post } = useApi()      // Gọi API
  const { getAuthHeader } = useAuth() // Lấy JWT token

  const fetchAnnotationImages = async (projectId, status, page) => {
    const response = await get(`/images?projectId=${projectId}&status=${status}`)
    return response.data
  }

  const submitAnnotation = async (imageId, annotationData) => {
    return await post(`/annotations/images/${imageId}`, annotationData)
  }

  return { fetchAnnotationImages, submitAnnotation }
  // → Bất kỳ component nào cũng có thể dùng!
}
```

---

## 2. HTML5 Canvas API

### 2.1. Canvas Là Gì?

Canvas là phần tử HTML cho phép **vẽ đồ họa 2D bằng JavaScript**. Đây là kỹ thuật cốt lõi để vẽ bounding box đè lên ảnh:

```
  ┌────────────────────────────────────────────────────┐
  │  <canvas> Element                                  │
  │                                                    │
  │  ┌──────────────────────────────────────────────┐  │
  │  │  Background: Ảnh gốc (từ S3)                │  │
  │  │                                              │  │
  │  │     ┌─────────────────┐ ← Bbox 1: "person"  │  │
  │  │     │                 │    (vẽ bằng Canvas)  │  │
  │  │     │   🧑 Person     │                      │  │
  │  │     │                 │                      │  │
  │  │     └─────────────────┘                      │  │
  │  │                  ┌──────────┐ ← Bbox 2: "car"│  │
  │  │                  │  🚗 Car  │                │  │
  │  │                  └──────────┘                │  │
  │  └──────────────────────────────────────────────┘  │
  │                                                    │
  │  User có thể: Kéo, thả, resize các bbox           │
  └────────────────────────────────────────────────────┘
```

### 2.2. Các Thao Tác Canvas Cơ Bản

```javascript
// 1. Lấy canvas context
const canvas = document.getElementById('annotationCanvas')
const ctx = canvas.getContext('2d')

// 2. Vẽ ảnh nền
const img = new Image()
img.src = 'https://s3.../image.jpg'
img.onload = () => {
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
}

// 3. Vẽ bounding box
function drawBbox(x1, y1, x2, y2, label, color) {
  // Vẽ khung
  ctx.strokeStyle = color       // Màu viền
  ctx.lineWidth = 2             // Độ dày
  ctx.strokeRect(x1, y1, x2-x1, y2-y1)

  // Vẽ nhãn
  ctx.fillStyle = color
  ctx.font = '14px Arial'
  ctx.fillText(label, x1, y1 - 5)
}

// 4. Vẽ tất cả annotations
annotations.forEach(ann => {
  const { x1, y1, x2, y2 } = ann.dataJson
  drawBbox(x1, y1, x2, y2, ann.label, '#00FF00')
})
```

### 2.3. Xử Lý Tương Tác Chuột (Kéo-Thả Bbox)

```
  Luồng tương tác:

  mousedown ──► Kiểm tra click vào bbox nào?
       │         ├── Click vào góc → MODE: RESIZE
       │         ├── Click vào giữa → MODE: MOVE
       │         └── Click vào vùng trống → MODE: CREATE
       ▼
  mousemove ──► Cập nhật tọa độ bbox theo chuột
       │         render lại canvas mỗi frame
       ▼
  mouseup ────► Lưu tọa độ mới vào state
                Gửi API cập nhật annotation
```

```javascript
// Pseudo-code xử lý kéo-thả
let selectedBox = null
let dragMode = null // 'move' | 'resize' | 'create'

canvas.addEventListener('mousedown', (e) => {
  const { x, y } = getMousePos(e)

  // Kiểm tra click vào handle resize (4 góc)
  for (const box of boxes) {
    if (isNearCorner(x, y, box)) {
      selectedBox = box
      dragMode = 'resize'
      return
    }
    if (isInsideBox(x, y, box)) {
      selectedBox = box
      dragMode = 'move'
      return
    }
  }
  // Không click vào bbox nào → tạo bbox mới
  dragMode = 'create'
  newBox = { x1: x, y1: y, x2: x, y2: y }
})

canvas.addEventListener('mousemove', (e) => {
  if (!dragMode) return
  const { x, y } = getMousePos(e)

  if (dragMode === 'move') {
    // Di chuyển bbox
    const dx = x - lastX, dy = y - lastY
    selectedBox.x1 += dx; selectedBox.y1 += dy
    selectedBox.x2 += dx; selectedBox.y2 += dy
  } else if (dragMode === 'resize') {
    // Thay đổi kích thước
    selectedBox.x2 = x; selectedBox.y2 = y
  }
  redrawCanvas() // Vẽ lại toàn bộ
})

canvas.addEventListener('mouseup', () => {
  dragMode = null
  saveAnnotation(selectedBox) // Lưu vào server
})
```

### 2.4. Tọa Độ Ảnh vs Tọa Độ Canvas

```
  QUAN TRỌNG: Ảnh gốc và Canvas có thể khác kích thước!

  Ảnh gốc: 4000×3000 pixels       Canvas hiển thị: 800×600 pixels
  ┌────────────────────┐           ┌──────────────┐
  │                    │           │              │
  │    Scale ratio:    │    ──►    │   Hiển thị   │
  │    scaleX = 800/4000 = 0.2    │   thu nhỏ    │
  │    scaleY = 600/3000 = 0.2    │              │
  └────────────────────┘           └──────────────┘

  Khi lưu annotation, cần CHUYỂN ĐỔI tọa độ:
  • Canvas → Ảnh gốc: x_original = x_canvas / scaleX
  • Ảnh gốc → Canvas: x_canvas = x_original * scaleX
```

---

## 3. WebSocket Real-time

### 3.1. HTTP vs WebSocket

```
  HTTP (Truyền thống):
  Client ──Request──► Server    (1 chiều, xong rồi đóng)
  Client ◄──Response── Server

  WebSocket (Real-time):
  Client ◄──────────► Server    (2 chiều, luôn mở)
         Kết nối liên tục
         Server có thể chủ động gửi tin
```

### 3.2. Ứng Dụng Trong Dự Án

```
  ┌──────────────────────────────────────────────────────────┐
  │              WEBSOCKET USE CASES                         │
  │                                                          │
  │  1. KHÓA ẢNH (Image Locking):                          │
  │     User A đang sửa ảnh #42                             │
  │     → Server broadcast: "Ảnh #42 đang bị khóa bởi A"   │
  │     → User B, C thấy ảnh #42 có icon 🔒                │
  │                                                          │
  │  2. THÔNG BÁO REAL-TIME:                                │
  │     AI hoàn thành auto-label 500 ảnh                    │
  │     → Server push notification tới tất cả team members  │
  │                                                          │
  │  3. TIẾN TRÌNH AUTO-LABEL:                              │
  │     → Server gửi progress: "Đã xử lý 150/500 ảnh..."   │
  └──────────────────────────────────────────────────────────┘
```

### 3.3. Spring Boot WebSocket Config

```java
// Backend: WebSocket Configuration
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")      // Endpoint kết nối
                .setAllowedOrigins("*")
                .withSockJS();           // Fallback cho browser cũ
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic");  // Kênh broadcast
        registry.setApplicationDestinationPrefixes("/app");
    }
}
```

### 3.4. Frontend WebSocket Client

```javascript
// Frontend: Kết nối WebSocket
import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'

const client = new Client({
  webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
  onConnect: () => {
    // Subscribe kênh thông báo
    client.subscribe('/topic/notifications', (message) => {
      const notification = JSON.parse(message.body)
      showToast(notification.content)
    })

    // Subscribe kênh khóa ảnh
    client.subscribe('/topic/image-locks', (message) => {
      const lock = JSON.parse(message.body)
      // Hiển thị icon 🔒 trên ảnh đang bị khóa
      markImageAsLocked(lock.imageId, lock.lockedBy)
    })
  }
})
client.activate()
```

---

## 4. State Management (Pinia)

### 4.1. Tại Sao Cần State Management?

```
  VẤN ĐỀ: Nhiều component cần dùng chung dữ liệu

  ┌──────────┐    ┌──────────┐    ┌──────────┐
  │ Sidebar  │    │ Canvas   │    │ Toolbar  │
  │ (danh    │    │ (hiển thị│    │ (nút Save│
  │  sách    │    │  ảnh +   │    │  Export) │
  │  ảnh)    │    │  bbox)   │    │          │
  └─────┬────┘    └─────┬────┘    └─────┬────┘
        │               │              │
        └───────────────┼──────────────┘
                        ▼
              ┌─────────────────┐
              │   PINIA STORE   │
              │ (Nguồn dữ liệu │
              │  duy nhất)      │
              │                 │
              │ • currentImage  │
              │ • annotations[] │
              │ • selectedLabel │
              └─────────────────┘
```

### 4.2. Ví Dụ Pinia Store

```typescript
// stores/useAnnotationStore.ts
import { defineStore } from 'pinia'

export const useAnnotationStore = defineStore('annotation', {
  state: () => ({
    images: [],           // Danh sách ảnh
    currentImageIndex: 0, // Ảnh đang xem
    annotations: [],      // Annotations của ảnh hiện tại
    selectedLabel: null,  // Label đang chọn
    isDirty: false,       // Có thay đổi chưa lưu?
  }),

  getters: {
    currentImage: (state) => state.images[state.currentImageIndex],
    annotationCount: (state) => state.annotations.length,
  },

  actions: {
    async loadImages(projectId) {
      const { fetchAnnotationImages } = useAnnotation()
      const result = await fetchAnnotationImages(projectId)
      if (result.success) this.images = result.data
    },

    addAnnotation(bbox) {
      this.annotations.push(bbox)
      this.isDirty = true
    },
  }
})
```

---

> 📌 **Tài liệu tham khảo:**
> - [Vue.js 3 Documentation](https://vuejs.org/)
> - [Nuxt.js 3 Documentation](https://nuxt.com/)
> - [MDN Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
> - [Pinia Documentation](https://pinia.vuejs.org/)
