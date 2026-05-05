/* ============================================
   PRE-LABEL AI - ANNOTATION WORKSPACE
   Canvas-based bounding box annotation tool
   ============================================ */

// ========== DATA ==========
const LABELS = [
  { id: 1, name: 'person', color: '#6c63ff' },
  { id: 2, name: 'car', color: '#00d4aa' },
  { id: 3, name: 'truck', color: '#ffd93d' },
  { id: 4, name: 'bus', color: '#ff6b6b' },
  { id: 5, name: 'bicycle', color: '#64b5f6' },
  { id: 6, name: 'stop_sign', color: '#e040fb' },
];

const DEMO_IMAGES = [
  { id: 1, name: 'street_001.jpg', status: 'auto_labeled', url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800' },
  { id: 2, name: 'street_002.jpg', status: 'unlabeled', url: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800' },
  { id: 3, name: 'traffic_003.jpg', status: 'labeled', url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800' },
  { id: 4, name: 'road_004.jpg', status: 'reviewed', url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800' },
  { id: 5, name: 'city_005.jpg', status: 'unlabeled', url: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800' },
  { id: 6, name: 'highway_006.jpg', status: 'auto_labeled', url: 'https://images.unsplash.com/photo-1494783367193-149034c05e8f?w=800' },
];

// Mock annotations (AI-generated for demo)
const MOCK_ANNOTATIONS = {
  1: [
    { id: 1, labelId: 1, x1: 120, y1: 80, x2: 220, y2: 350, conf: 0.92, status: 'AI_PREDICTION' },
    { id: 2, labelId: 2, x1: 350, y1: 200, x2: 550, y2: 380, conf: 0.87, status: 'AI_PREDICTION' },
    { id: 3, labelId: 4, x1: 580, y1: 150, x2: 750, y2: 350, conf: 0.78, status: 'AI_PREDICTION' },
  ],
  6: [
    { id: 4, labelId: 2, x1: 100, y1: 250, x2: 300, y2: 420, conf: 0.95, status: 'AI_PREDICTION' },
    { id: 5, labelId: 3, x1: 400, y1: 180, x2: 650, y2: 400, conf: 0.81, status: 'AI_PREDICTION' },
  ]
};

// ========== STATE ==========
let currentImageIndex = 0;
let currentTool = 'select'; // select | bbox | polygon
let selectedLabelId = 1;
let selectedAnnotationId = null;
let annotations = {}; // imageId → annotations[]
let zoomLevel = 1;
let panX = 0, panY = 0;
let isDragging = false;
let isDrawing = false;
let drawStart = { x: 0, y: 0 };
let dragTarget = null; // 'move' | 'resize-tl' | 'resize-br' etc.
let dragOffset = { x: 0, y: 0 };
let undoStack = [];
let loadedImage = null;
let nextAnnId = 100;

const canvas = document.getElementById('annotCanvas');
const ctx = canvas.getContext('2d');

// ========== INIT ==========
function init() {
  // Deep copy mock annotations
  Object.keys(MOCK_ANNOTATIONS).forEach(k => {
    annotations[k] = MOCK_ANNOTATIONS[k].map(a => ({ ...a }));
  });

  renderLabels();
  renderImageList();
  loadImage(0);
  setupCanvasEvents();
  setupKeyboardShortcuts();
}

// ========== RENDER LABELS ==========
function renderLabels() {
  const container = document.getElementById('labelChips');
  container.innerHTML = LABELS.map(l => `
    <button class="label-chip ${l.id === selectedLabelId ? 'selected' : ''}" 
            onclick="selectLabel(${l.id})" data-label="${l.id}">
      <span class="dot" style="background:${l.color}"></span>
      ${l.name}
    </button>
  `).join('');
}

function selectLabel(id) {
  selectedLabelId = id;
  renderLabels();
}

// ========== RENDER IMAGE LIST ==========
function renderImageList() {
  const body = document.getElementById('imageListBody');
  const statusColors = { unlabeled: '#5a6380', auto_labeled: '#ffd93d', labeled: '#64b5f6', reviewed: '#00d4aa' };

  body.innerHTML = DEMO_IMAGES.map((img, i) => `
    <div class="ws-thumb ${i === currentImageIndex ? 'active' : ''}" onclick="loadImage(${i})">
      <img src="${img.url}" alt="${img.name}" loading="lazy">
      <div class="status-dot" style="background:${statusColors[img.status]}"></div>
    </div>
  `).join('');

  document.getElementById('imgCount').textContent = DEMO_IMAGES.length;
}

// ========== LOAD IMAGE ==========
function loadImage(index) {
  currentImageIndex = index;
  const img = DEMO_IMAGES[index];
  selectedAnnotationId = null;

  // Update status badge
  const statusMap = { unlabeled: 'UNLABELED', auto_labeled: 'AUTO_LABELED', labeled: 'LABELED', reviewed: 'REVIEWED' };
  const statusEl = document.getElementById('imageStatus');
  statusEl.textContent = statusMap[img.status];
  statusEl.className = `status-badge ${img.status.replace('_', '-')}`;

  // Update info
  document.getElementById('imgIndex').textContent = `${index + 1} / ${DEMO_IMAGES.length}`;
  document.getElementById('imageInfo').innerHTML = `
    <div>📄 ${img.name}</div>
    <div>📐 800 × 600 px</div>
    <div>🆔 ID: ${img.id}</div>
    <div>📊 Status: ${statusMap[img.status]}</div>
  `;

  // Load image to canvas
  const imgEl = new Image();
  imgEl.crossOrigin = 'anonymous';
  imgEl.onload = () => {
    loadedImage = imgEl;
    zoomFit();
    renderCanvas();
    renderAnnotationList();
  };
  imgEl.onerror = () => {
    // Fallback: draw placeholder
    loadedImage = null;
    renderCanvas();
    renderAnnotationList();
  };
  imgEl.src = img.url;

  renderImageList();
}

// ========== CANVAS RENDERING ==========
function renderCanvas() {
  const container = document.getElementById('canvasContainer');
  canvas.width = container.clientWidth;
  canvas.height = container.clientHeight;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#0a0a14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(canvas.width / 2 + panX, canvas.height / 2 + panY);
  ctx.scale(zoomLevel, zoomLevel);

  const imgW = 800, imgH = 600;

  if (loadedImage) {
    ctx.drawImage(loadedImage, -imgW / 2, -imgH / 2, imgW, imgH);
  } else {
    // Placeholder
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(-imgW / 2, -imgH / 2, imgW, imgH);
    ctx.fillStyle = '#5a6380';
    ctx.font = '20px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('📸 Loading image...', 0, 0);
  }

  // Draw annotations
  const imgAnns = getAnnotations();
  imgAnns.forEach(ann => {
    const label = LABELS.find(l => l.id === ann.labelId);
    const color = label ? label.color : '#ffffff';
    const isSelected = ann.id === selectedAnnotationId;

    // Draw bbox
    ctx.strokeStyle = color;
    ctx.lineWidth = isSelected ? 3 : 2;
    const x = ann.x1 - imgW / 2;
    const y = ann.y1 - imgH / 2;
    const w = ann.x2 - ann.x1;
    const h = ann.y2 - ann.y1;

    if (isSelected) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
    }
    ctx.strokeRect(x, y, w, h);
    ctx.shadowBlur = 0;

    // Label background
    const labelText = `${label ? label.name : '?'} ${(ann.conf * 100).toFixed(0)}%`;
    ctx.font = '12px Inter';
    const tw = ctx.measureText(labelText).width;
    ctx.fillStyle = color;
    ctx.fillRect(x, y - 20, tw + 12, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(labelText, x + 6, y - 6);

    // Status indicator
    if (ann.status === 'AI_PREDICTION') {
      ctx.fillStyle = '#ffd93d';
      ctx.font = '10px Inter';
      ctx.fillText('🤖', x + w - 16, y + 14);
    }

    // Resize handles (if selected)
    if (isSelected) {
      const handles = [
        [x, y], [x + w, y], [x, y + h], [x + w, y + h]
      ];
      handles.forEach(([hx, hy]) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(hx - 4, hy - 4, 8, 8);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(hx - 4, hy - 4, 8, 8);
      });
    }
  });

  // Drawing bbox preview
  if (isDrawing && currentTool === 'bbox') {
    const label = LABELS.find(l => l.id === selectedLabelId);
    ctx.strokeStyle = label ? label.color : '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    const sx = drawStart.x - imgW / 2;
    const sy = drawStart.y - imgH / 2;
    const ex = drawEnd.x - imgW / 2;
    const ey = drawEnd.y - imgH / 2;
    ctx.strokeRect(sx, sy, ex - sx, ey - sy);
    ctx.setLineDash([]);
  }

  ctx.restore();
}

var drawEnd = { x: 0, y: 0 };

// ========== ANNOTATIONS CRUD ==========
function getAnnotations() {
  const imgId = DEMO_IMAGES[currentImageIndex].id;
  return annotations[imgId] || [];
}

function setAnnotations(anns) {
  const imgId = DEMO_IMAGES[currentImageIndex].id;
  annotations[imgId] = anns;
}

function addAnnotation(x1, y1, x2, y2) {
  const imgId = DEMO_IMAGES[currentImageIndex].id;
  if (!annotations[imgId]) annotations[imgId] = [];
  const ann = {
    id: nextAnnId++,
    labelId: selectedLabelId,
    x1: Math.min(x1, x2), y1: Math.min(y1, y2),
    x2: Math.max(x1, x2), y2: Math.max(y1, y2),
    conf: 1.0,
    status: 'MANUAL'
  };
  // Only add if reasonable size
  if (Math.abs(ann.x2 - ann.x1) > 10 && Math.abs(ann.y2 - ann.y1) > 10) {
    undoStack.push({ action: 'add', imgId, annId: ann.id });
    annotations[imgId].push(ann);
    DEMO_IMAGES[currentImageIndex].status = 'labeled';
    showToast(`Đã thêm annotation: ${LABELS.find(l => l.id === selectedLabelId).name}`, 'success');
  }
}

function deleteAnnotation(annId) {
  const imgId = DEMO_IMAGES[currentImageIndex].id;
  const anns = annotations[imgId] || [];
  const idx = anns.findIndex(a => a.id === annId);
  if (idx !== -1) {
    undoStack.push({ action: 'delete', imgId, ann: { ...anns[idx] } });
    anns.splice(idx, 1);
    if (selectedAnnotationId === annId) selectedAnnotationId = null;
    renderCanvas();
    renderAnnotationList();
    showToast('Đã xóa annotation', 'info');
  }
}

function deleteSelected() {
  if (selectedAnnotationId) deleteAnnotation(selectedAnnotationId);
}

function undoAction() {
  if (undoStack.length === 0) return;
  const action = undoStack.pop();
  if (action.action === 'add') {
    const anns = annotations[action.imgId] || [];
    const idx = anns.findIndex(a => a.id === action.annId);
    if (idx !== -1) anns.splice(idx, 1);
  } else if (action.action === 'delete') {
    if (!annotations[action.imgId]) annotations[action.imgId] = [];
    annotations[action.imgId].push(action.ann);
  }
  renderCanvas();
  renderAnnotationList();
  showToast('↩️ Undo', 'info');
}

// ========== ANNOTATION LIST ==========
function renderAnnotationList() {
  const list = document.getElementById('annotationList');
  const anns = getAnnotations();
  document.getElementById('annCount').textContent = `${anns.length} items`;

  if (anns.length === 0) {
    list.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:20px;font-size:12px">Chưa có annotation.<br>Chọn tool BBox và vẽ trên ảnh.</div>';
    return;
  }

  list.innerHTML = anns.map(ann => {
    const label = LABELS.find(l => l.id === ann.labelId);
    const isSelected = ann.id === selectedAnnotationId;
    return `
    <div class="annotation-item" style="${isSelected ? 'border-color:var(--accent);background:var(--bg-hover)' : ''}"
         onclick="selectAnnotation(${ann.id})">
      <div class="ann-color" style="background:${label ? label.color : '#888'}"></div>
      <div class="ann-info">
        <div class="ann-name">${label ? label.name : '?'} ${ann.status === 'AI_PREDICTION' ? '🤖' : ''}</div>
        <div class="ann-coords">(${ann.x1},${ann.y1}) → (${ann.x2},${ann.y2})</div>
      </div>
      <div class="ann-conf">${(ann.conf * 100).toFixed(0)}%</div>
      <button class="ann-delete" onclick="event.stopPropagation();deleteAnnotation(${ann.id})">✕</button>
    </div>`;
  }).join('');
}

function selectAnnotation(id) {
  selectedAnnotationId = (selectedAnnotationId === id) ? null : id;
  renderCanvas();
  renderAnnotationList();
}

// ========== CANVAS EVENTS ==========
function setupCanvasEvents() {
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('wheel', onWheel);

  window.addEventListener('resize', () => renderCanvas());
}

function canvasToImage(cx, cy) {
  const imgW = 800, imgH = 600;
  const ix = (cx - canvas.width / 2 - panX) / zoomLevel + imgW / 2;
  const iy = (cy - canvas.height / 2 - panY) / zoomLevel + imgH / 2;
  return { x: Math.round(ix), y: Math.round(iy) };
}

function onMouseDown(e) {
  const rect = canvas.getBoundingClientRect();
  const cx = e.clientX - rect.left;
  const cy = e.clientY - rect.top;
  const pt = canvasToImage(cx, cy);

  if (currentTool === 'bbox') {
    isDrawing = true;
    drawStart = { x: pt.x, y: pt.y };
    drawEnd = { x: pt.x, y: pt.y };
  } else if (currentTool === 'select') {
    // Check if clicked on annotation
    const anns = getAnnotations();
    let found = null;
    for (let i = anns.length - 1; i >= 0; i--) {
      const a = anns[i];
      if (pt.x >= a.x1 && pt.x <= a.x2 && pt.y >= a.y1 && pt.y <= a.y2) {
        found = a;
        break;
      }
    }
    if (found) {
      selectedAnnotationId = found.id;
      isDragging = true;
      dragTarget = 'move';
      dragOffset = { x: pt.x - found.x1, y: pt.y - found.y1 };
    } else {
      selectedAnnotationId = null;
      // Pan mode
      isDragging = true;
      dragTarget = 'pan';
      dragOffset = { x: e.clientX - panX, y: e.clientY - panY };
    }
    renderCanvas();
    renderAnnotationList();
  }
}

function onMouseMove(e) {
  const rect = canvas.getBoundingClientRect();
  const cx = e.clientX - rect.left;
  const cy = e.clientY - rect.top;
  const pt = canvasToImage(cx, cy);

  document.getElementById('cursorPos').textContent = `x:${pt.x} y:${pt.y}`;

  if (isDrawing && currentTool === 'bbox') {
    drawEnd = { x: pt.x, y: pt.y };
    renderCanvas();
  } else if (isDragging && dragTarget === 'move' && selectedAnnotationId) {
    const anns = getAnnotations();
    const ann = anns.find(a => a.id === selectedAnnotationId);
    if (ann) {
      const w = ann.x2 - ann.x1;
      const h = ann.y2 - ann.y1;
      ann.x1 = pt.x - dragOffset.x;
      ann.y1 = pt.y - dragOffset.y;
      ann.x2 = ann.x1 + w;
      ann.y2 = ann.y1 + h;
      renderCanvas();
    }
  } else if (isDragging && dragTarget === 'pan') {
    panX = e.clientX - dragOffset.x;
    panY = e.clientY - dragOffset.y;
    renderCanvas();
  }
}

function onMouseUp(e) {
  if (isDrawing && currentTool === 'bbox') {
    const rect = canvas.getBoundingClientRect();
    const pt = canvasToImage(e.clientX - rect.left, e.clientY - rect.top);
    drawEnd = { x: pt.x, y: pt.y };
    addAnnotation(drawStart.x, drawStart.y, drawEnd.x, drawEnd.y);
    isDrawing = false;
    renderCanvas();
    renderAnnotationList();
  }
  if (isDragging && dragTarget === 'move') {
    renderAnnotationList();
  }
  isDragging = false;
  dragTarget = null;
}

function onWheel(e) {
  e.preventDefault();
  const delta = e.deltaY > 0 ? -0.1 : 0.1;
  zoomLevel = Math.max(0.2, Math.min(5, zoomLevel + delta));
  document.getElementById('zoomLevel').textContent = `${Math.round(zoomLevel * 100)}%`;
  renderCanvas();
}

// ========== TOOLS ==========
function setTool(tool) {
  currentTool = tool;
  document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tool' + tool.charAt(0).toUpperCase() + tool.slice(1)).classList.add('active');

  canvas.style.cursor = tool === 'bbox' ? 'crosshair' : tool === 'select' ? 'default' : 'crosshair';
}

function zoomIn() { zoomLevel = Math.min(5, zoomLevel + 0.2); document.getElementById('zoomLevel').textContent = `${Math.round(zoomLevel * 100)}%`; renderCanvas(); }
function zoomOut() { zoomLevel = Math.max(0.2, zoomLevel - 0.2); document.getElementById('zoomLevel').textContent = `${Math.round(zoomLevel * 100)}%`; renderCanvas(); }
function zoomFit() { zoomLevel = 0.85; panX = 0; panY = 0; document.getElementById('zoomLevel').textContent = `${Math.round(zoomLevel * 100)}%`; renderCanvas(); }

// ========== KEYBOARD SHORTCUTS ==========
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'b' || e.key === 'B') setTool('bbox');
    if (e.key === 'v' || e.key === 'V') setTool('select');
    if (e.key === 'p' || e.key === 'P') setTool('polygon');
    if (e.key === 'Delete') deleteSelected();
    if (e.key === 'z' && e.ctrlKey) undoAction();
    if (e.key === 'ArrowRight') { if (currentImageIndex < DEMO_IMAGES.length - 1) loadImage(currentImageIndex + 1); }
    if (e.key === 'ArrowLeft') { if (currentImageIndex > 0) loadImage(currentImageIndex - 1); }
    if (e.key === '=' || e.key === '+') zoomIn();
    if (e.key === '-') zoomOut();
  });
}

// ========== AUTO LABEL (MOCK) ==========
function runAutoLabel() {
  showToast('🤖 Đang chạy AI YOLOv8...', 'info');

  const imgId = DEMO_IMAGES[currentImageIndex].id;
  if (!annotations[imgId]) annotations[imgId] = [];

  // Simulate AI detection with delay
  setTimeout(() => {
    const mockDetections = [
      { labelId: 1, x1: 50 + Math.random() * 100, y1: 50 + Math.random() * 80, w: 80 + Math.random() * 60, h: 200 + Math.random() * 100, conf: 0.7 + Math.random() * 0.25 },
      { labelId: 2, x1: 300 + Math.random() * 150, y1: 150 + Math.random() * 100, w: 120 + Math.random() * 80, h: 100 + Math.random() * 80, conf: 0.6 + Math.random() * 0.3 },
      { labelId: Math.random() > 0.5 ? 3 : 5, x1: 500 + Math.random() * 100, y1: 100 + Math.random() * 150, w: 100 + Math.random() * 100, h: 80 + Math.random() * 120, conf: 0.5 + Math.random() * 0.4 },
    ];

    mockDetections.forEach(d => {
      annotations[imgId].push({
        id: nextAnnId++,
        labelId: d.labelId,
        x1: Math.round(d.x1), y1: Math.round(d.y1),
        x2: Math.round(d.x1 + d.w), y2: Math.round(d.y1 + d.h),
        conf: parseFloat(d.conf.toFixed(2)),
        status: 'AI_PREDICTION'
      });
    });

    DEMO_IMAGES[currentImageIndex].status = 'auto_labeled';
    renderCanvas();
    renderAnnotationList();
    renderImageList();

    const statusEl = document.getElementById('imageStatus');
    statusEl.textContent = 'AUTO_LABELED';
    statusEl.className = 'status-badge auto-labeled';

    showToast(`✅ AI phát hiện ${mockDetections.length} vật thể!`, 'success');
  }, 1500);
}

// ========== SAVE ==========
function saveAll() {
  showToast('💾 Đã lưu tất cả annotations!', 'success');
  // In real app: POST /api/annotations
  console.log('Saved annotations:', JSON.stringify(annotations, null, 2));
}

// ========== TOAST ==========
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ========== START ==========
document.addEventListener('DOMContentLoaded', init);
