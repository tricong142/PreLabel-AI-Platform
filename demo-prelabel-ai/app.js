/* ============================================
   PRE-LABEL AI - DASHBOARD LOGIC
   ============================================ */

// ========== MOCK DATA ==========
const PROJECTS = [
  { id: 1, name: 'Biển Báo Giao Thông', desc: 'Phát hiện biển báo STOP, cấm, chỉ dẫn', icon: '🚦', color: '#6c63ff', total: 500, labeled: 360, aiLabeled: 250, reviewed: 180 },
  { id: 2, name: 'Y Tế - X-Ray', desc: 'Phân đoạn hình ảnh X-quang phổi', icon: '🏥', color: '#00d4aa', total: 300, labeled: 135, aiLabeled: 100, reviewed: 80 },
  { id: 3, name: 'Thú Cưng', desc: 'Phát hiện chó, mèo trong ảnh', icon: '🐕', color: '#ffd93d', total: 450, labeled: 405, aiLabeled: 350, reviewed: 390 },
  { id: 4, name: 'Xe Cộ Đường Phố', desc: 'Ô tô, xe máy, xe buýt, xe đạp', icon: '🚗', color: '#ff6b6b', total: 800, labeled: 200, aiLabeled: 150, reviewed: 50 },
];

const ACTIVITIES = [
  { user: 'Đỗ Công Trí', action: 'upload 50 ảnh vào', target: 'Biển Báo Giao Thông - Batch 3', time: '5 phút trước', color: '#6c63ff' },
  { user: 'AI YOLOv8', action: 'hoàn thành auto-label', target: '200 ảnh trong Xe Cộ Đường Phố', time: '12 phút trước', color: '#00d4aa' },
  { user: 'Nguyễn Đức Mạnh', action: 'sửa 12 annotations trong', target: 'Biển Báo Giao Thông', time: '30 phút trước', color: '#ffd93d' },
  { user: 'Nguyễn Lý Tiền', action: 'review & approve', target: '35 ảnh trong Thú Cưng', time: '1 giờ trước', color: '#ff6b6b' },
  { user: 'Hoàng Thị Hoạt', action: 'tạo project mới', target: 'Xe Cộ Đường Phố', time: '2 giờ trước', color: '#64b5f6' },
  { user: 'AI YOLOv8', action: 'bắt đầu auto-label', target: 'Batch 2 - Y Tế X-Ray', time: '3 giờ trước', color: '#00d4aa' },
];

// ========== RENDER FUNCTIONS ==========

function animateCounter(el, target, duration = 1200) {
  let start = 0;
  const step = target / (duration / 16);
  function update() {
    start += step;
    if (start >= target) {
      el.textContent = target.toLocaleString();
      return;
    }
    el.textContent = Math.floor(start).toLocaleString();
    requestAnimationFrame(update);
  }
  update();
}

function renderStats() {
  const totals = PROJECTS.reduce((acc, p) => ({
    total: acc.total + p.total,
    labeled: acc.labeled + p.labeled,
    ai: acc.ai + p.aiLabeled,
    review: acc.review + (p.labeled - p.reviewed),
  }), { total: 0, labeled: 0, ai: 0, review: 0 });

  animateCounter(document.getElementById('totalImages'), totals.total);
  animateCounter(document.getElementById('labeledImages'), totals.labeled);
  animateCounter(document.getElementById('aiLabeled'), totals.ai);
  animateCounter(document.getElementById('pendingReview'), totals.review);
}

function renderProjects() {
  const grid = document.getElementById('projectsGrid');
  grid.innerHTML = PROJECTS.map(p => {
    const pct = Math.round(p.reviewed / p.total * 100);
    return `
    <div class="project-card" onclick="location.href='workspace.html?project=${p.id}'">
      <div class="project-icon" style="background:${p.color}20;color:${p.color}">${p.icon}</div>
      <h4>${p.name}</h4>
      <p>${p.desc}</p>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${pct}%;background:linear-gradient(90deg,${p.color},${p.color}88)"></div>
      </div>
      <div class="progress-info">
        <span>${p.reviewed}/${p.total} reviewed</span>
        <span>${pct}%</span>
      </div>
      <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">
        <span class="status-badge reviewed">✅ ${p.reviewed}</span>
        <span class="status-badge auto-labeled">🤖 ${p.aiLabeled}</span>
        <span class="status-badge unlabeled">○ ${p.total - p.labeled}</span>
      </div>
    </div>`;
  }).join('');
}

function renderActivity() {
  const log = document.getElementById('activityLog');
  log.innerHTML = ACTIVITIES.map(a => `
    <div class="activity-item">
      <div class="activity-dot" style="background:${a.color}"></div>
      <div>
        <div class="activity-text"><strong>${a.user}</strong> ${a.action} <strong>${a.target}</strong></div>
        <div class="activity-time">${a.time}</div>
      </div>
    </div>
  `).join('');
}

function renderProgressChart() {
  const canvas = document.getElementById('progressChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const pad = { top: 30, right: 20, bottom: 40, left: 50 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top - pad.bottom;

  // Data: daily progress (mock)
  const days = ['01', '05', '10', '15', '20', '25', '30'];
  const reviewed = [50, 120, 200, 350, 480, 600, 650];
  const aiLabeled = [80, 200, 350, 500, 620, 750, 850];
  const total = [200, 400, 600, 800, 1000, 1200, 1250];

  const maxVal = Math.max(...total) * 1.1;

  function toX(i) { return pad.left + (i / (days.length - 1)) * chartW; }
  function toY(v) { return pad.top + chartH - (v / maxVal) * chartH; }

  // Background
  ctx.fillStyle = '#16213e';
  ctx.fillRect(0, 0, W, H);

  // Grid lines
  ctx.strokeStyle = '#2a2a4a';
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= 5; i++) {
    const y = pad.top + (i / 5) * chartH;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(W - pad.right, y); ctx.stroke();
    ctx.fillStyle = '#5a6380';
    ctx.font = '10px Inter';
    ctx.textAlign = 'right';
    ctx.fillText(Math.round(maxVal * (1 - i / 5)), pad.left - 8, y + 3);
  }

  // X labels
  ctx.textAlign = 'center';
  days.forEach((d, i) => {
    ctx.fillStyle = '#5a6380';
    ctx.fillText(`T5/${d}`, toX(i), H - 10);
  });

  // Draw area + line function
  function drawLine(data, color, fill) {
    // Area
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(0));
    data.forEach((v, i) => ctx.lineTo(toX(i), toY(v)));
    ctx.lineTo(toX(data.length - 1), toY(0));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();

    // Line
    ctx.beginPath();
    data.forEach((v, i) => {
      if (i === 0) ctx.moveTo(toX(i), toY(v));
      else ctx.lineTo(toX(i), toY(v));
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Dots
    data.forEach((v, i) => {
      ctx.beginPath();
      ctx.arc(toX(i), toY(v), 3.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#16213e';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }

  drawLine(total, '#5a6380', 'rgba(90,99,128,0.08)');
  drawLine(aiLabeled, '#ffd93d', 'rgba(255,217,61,0.08)');
  drawLine(reviewed, '#00d4aa', 'rgba(0,212,170,0.1)');

  // Legend
  const legends = [
    { label: 'Tổng ảnh', color: '#5a6380' },
    { label: 'AI gán nhãn', color: '#ffd93d' },
    { label: 'Đã review', color: '#00d4aa' },
  ];
  let lx = pad.left;
  ctx.font = '11px Inter';
  legends.forEach(l => {
    ctx.fillStyle = l.color;
    ctx.fillRect(lx, 8, 12, 12);
    ctx.fillStyle = '#8892b0';
    ctx.textAlign = 'left';
    ctx.fillText(l.label, lx + 16, 18);
    lx += ctx.measureText(l.label).width + 32;
  });
}

// ========== TOAST ==========
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  toast.innerHTML = `${icons[type] || ''} ${message}`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ========== INIT ==========
document.addEventListener('DOMContentLoaded', () => {
  renderStats();
  renderProjects();
  renderActivity();
  renderProgressChart();
  setTimeout(() => showToast('AI YOLOv8 đã hoàn thành auto-label 200 ảnh!', 'success'), 2000);
});
