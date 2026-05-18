// ── TOPOLOGY CANVAS ENGINE ──
const TOPOLOGIES = {
  star: {
    name: 'Star (Bintang)',
    description: 'Semua perangkat terhubung ke satu titik pusat (switch/hub). Jika pusat rusak, seluruh jaringan terputus.',
    props: { cost: 'Sedang', fault: 'Tergantung pusat', speed: 'Cepat', scalability: 'Mudah' },
    draw: drawStar,
  },
  bus: {
    name: 'Bus',
    description: 'Semua perangkat berbagi satu kabel backbone. Mudah dipasang namun rentan tabrakan data.',
    props: { cost: 'Murah', fault: 'Sulit dilacak', speed: 'Lambat (banyak)', scalability: 'Terbatas' },
    draw: drawBus,
  },
  ring: {
    name: 'Ring (Cincin)',
    description: 'Perangkat terhubung membentuk lingkaran. Data bergerak satu arah menggunakan token passing.',
    props: { cost: 'Sedang', fault: 'Satu titik gagal', speed: 'Konsisten', scalability: 'Sedang' },
    draw: drawRing,
  },
  mesh: {
    name: 'Mesh',
    description: 'Setiap perangkat terhubung ke semua perangkat lain. Sangat andal namun mahal.',
    props: { cost: 'Mahal', fault: 'Sangat andal', speed: 'Sangat cepat', scalability: 'Sulit' },
    draw: drawMesh,
  },
  tree: {
    name: 'Tree (Pohon)',
    description: 'Hirarki seperti pohon. Root → cabang → leaf. Digunakan di kampus/gedung besar.',
    props: { cost: 'Sedang', fault: 'Kegagalan root fatal', speed: 'Cepat', scalability: 'Baik' },
    draw: drawTree,
  },
  hybrid: {
    name: 'Hybrid',
    description: 'Kombinasi dua atau lebih topologi. Fleksibel dan banyak digunakan di jaringan nyata.',
    props: { cost: 'Bervariasi', fault: 'Tergantung desain', speed: 'Bervariasi', scalability: 'Sangat baik' },
    draw: drawHybrid,
  },
};

const NODE_INFO = {
  star: {
    center: { title: 'Switch Pusat', desc: 'Pusat dari topologi bintang. Semua lalu lintas data melewati perangkat ini. Jika rusak, seluruh jaringan tidak berfungsi.' },
    node: { title: 'End Device', desc: 'Komputer/perangkat yang terhubung langsung ke switch pusat melalui kabel UTP atau nirkabel.' },
  },
  bus: {
    backbone: { title: 'Kabel Backbone', desc: 'Kabel utama yang menjadi media transmisi bersama. Semua perangkat berbagi bandwidth yang sama.' },
    node: { title: 'Perangkat/Node', desc: 'Terhubung ke backbone via T-connector. Setiap node dapat mendengar semua transmisi.' },
    terminator: { title: 'Terminator', desc: 'Dipasang di ujung kabel untuk mencegah pantulan sinyal yang dapat menyebabkan tabrakan data.' },
  },
  ring: {
    node: { title: 'Node dalam Ring', desc: 'Setiap node menerima data dari node sebelumnya dan meneruskan ke node berikutnya hingga mencapai tujuan.' },
    token: { title: 'Token', desc: 'Sinyal kontrol yang beredar di ring. Hanya node yang memiliki token yang boleh mengirim data.' },
  },
  mesh: {
    node: { title: 'Node Mesh', desc: 'Setiap node memiliki jalur langsung ke semua node lain. Jika satu jalur putus, data dapat dialihkan melalui jalur lain.' },
    link: { title: 'Dedicated Link', desc: 'Koneksi point-to-point eksklusif antara dua node. n(n-1)/2 link dibutuhkan untuk full mesh.' },
  },
  tree: {
    root: { title: 'Root Switch', desc: 'Puncak hirarki jaringan. Menghubungkan semua segmen jaringan di bawahnya. Kegagalan root akan melumpuhkan seluruh jaringan.' },
    dist: { title: 'Distribution Layer', desc: 'Layer distribusi yang menghubungkan access layer ke core. Menerapkan kebijakan routing dan QoS.' },
    leaf: { title: 'Access/Leaf Node', desc: 'Perangkat end-user seperti komputer, printer, atau server yang terhubung ke jaringan.' },
  },
  hybrid: {
    star: { title: 'Cluster Star', desc: 'Sub-jaringan dengan topologi bintang yang terhubung ke backbone bus.' },
    bus: { title: 'Backbone Bus', desc: 'Media penghubung antar cluster. Menggabungkan keunggulan star dan bus.' },
    node: { title: 'End Device', desc: 'Perangkat akhir dalam cluster star yang memanfaatkan struktur hybrid.' },
  },
};

let canvas, ctx, currentTopo = 'star', animFrame, packets = [], isAnimating = false, nodes = [], hoveredNode = null;

function initCanvas() {
  canvas = document.getElementById('topo-canvas');
  if (!canvas) return;
  ctx = canvas.getContext('2d', { willReadFrequently: true });
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('click', onCanvasClick);
  setupCanvasSize();

  // Use ResizeObserver to re-render whenever the canvas gains a real layout size
  const ro = new ResizeObserver(() => {
    setupCanvasSize();
    renderTopology(currentTopo);
  });
  ro.observe(canvas);
}

function setupCanvasSize() {
  if (!canvas) return;
  // Use the CSS-rendered size; fall back to 900×520 if not yet laid out
  const w = canvas.offsetWidth || 900;
  const h = canvas.offsetHeight || Math.round(w * 520 / 900);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
}

function doResizeCanvas() { setupCanvasSize(); }
function resizeCanvas() { if (currentTopo) { setupCanvasSize(); renderTopology(currentTopo); } }


function onMouseMove(e) {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
  const my = (e.clientY - rect.top) * (canvas.height / rect.height);
  let found = null;
  nodes.forEach(n => { if (Math.hypot(mx - n.x, my - n.y) < (n.r || 22)) found = n; });
  hoveredNode = found;
  canvas.style.cursor = found ? 'pointer' : 'default';
  renderTopology(currentTopo, false);
}

function onCanvasClick(e) {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
  const my = (e.clientY - rect.top) * (canvas.height / rect.height);
  let clicked = null;
  nodes.forEach(n => { if (Math.hypot(mx - n.x, my - n.y) < (n.r || 22)) clicked = n; });
  if (clicked) showNodeInfo(clicked);
}

function showNodeInfo(node) {
  const box = document.getElementById('node-info');
  if (!box) return;
  const info = NODE_INFO[currentTopo]?.[node.type] || { title: node.label || 'Node', desc: 'Klik node lain untuk info lebih lanjut.' };
  box.innerHTML = `<div class="node-title">🔵 ${info.title}</div><div>${info.desc}</div>`;
}

function renderTopology(name, rebuildNodes = true) {
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (rebuildNodes) nodes = [];
  TOPOLOGIES[name]?.draw(ctx, canvas.width, canvas.height, rebuildNodes);
  drawPackets();
  updateInfoPanel(name);
}

function updateInfoPanel(name) {
  const topo = TOPOLOGIES[name];
  if (!topo) return;
  const d = document.getElementById('topo-name'); if (d) d.textContent = topo.name;
  const dd = document.getElementById('topo-desc'); if (dd) dd.textContent = topo.description;
  const p = topo.props;
  ['cost','fault','speed','scalability'].forEach(k => {
    const el = document.getElementById(`prop-${k}`);
    if (el) el.textContent = p[k];
  });
}

// ── COLORS ──
const C = { blue: '#00d4ff', purple: '#7c3aed', green: '#00ff88', node: '#1a2540', nodeBorder: '#2a3a5c', text: '#f0f4ff', dim: 'rgba(255,255,255,0.12)' };

function drawNode(x, y, label, type, color = C.blue, r = 22, isCenter = false, rebuild = true) {
  const isHovered = hoveredNode && Math.hypot(hoveredNode.x - x, hoveredNode.y - y) < r;
  // glow
  if (isHovered || isCenter) {
    ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = isCenter ? 24 : 16;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  // fill
  const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
  grad.addColorStop(0, isHovered ? 'rgba(0,212,255,0.3)' : 'rgba(26,37,64,0.95)');
  grad.addColorStop(1, 'rgba(6,11,24,0.95)');
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = isHovered ? color : C.nodeBorder; ctx.lineWidth = isHovered ? 2 : 1.5;
  ctx.stroke();
  // icon
  ctx.font = `${isCenter ? 16 : 13}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = C.text; ctx.fillText(isCenter ? '⚡' : '💻', x, y);
  // label
  if (label) {
    ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillStyle = isHovered ? color : 'rgba(240,244,255,0.7)'; ctx.fillText(label, x, y + r + 4);
  }
  if (rebuild) nodes.push({ x, y, r, label, type });
}

function drawLink(x1, y1, x2, y2, color = C.dim, width = 1.5) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

// ── DRAW STAR ──
function drawStar(ctx, W, H, rebuild) {
  const cx = W / 2, cy = H / 2 - 10;
  const count = 6, r = Math.min(W, H) * 0.32;
  const spokeNodes = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    spokeNodes.push({ x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r });
  }
  spokeNodes.forEach(n => {
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(n.x, n.y);
    ctx.strokeStyle = 'rgba(0,212,255,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
  });
  spokeNodes.forEach((n, i) => drawNode(n.x, n.y, `PC ${i+1}`, 'node', C.purple, 18, false, rebuild));
  drawNode(cx, cy, 'Switch', 'center', C.blue, 26, true, rebuild);
}

// ── DRAW BUS ──
function drawBus(ctx, W, H, rebuild) {
  const y = H / 2, x1 = W * 0.08, x2 = W * 0.92;
  ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y);
  ctx.strokeStyle = C.blue; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(x1, y, 7, 0, Math.PI * 2); ctx.fillStyle = C.blue; ctx.fill();
  ctx.beginPath(); ctx.arc(x2, y, 7, 0, Math.PI * 2); ctx.fillStyle = C.blue; ctx.fill();
  if (rebuild) { nodes.push({ x: x1, y, r: 10, label: 'Term.', type: 'terminator' }); nodes.push({ x: x2, y, r: 10, label: 'Term.', type: 'terminator' }); }
  const nodeCount = 5;
  Array.from({ length: nodeCount }, (_, i) => ({ above: i % 2 === 0, x: x1 + (x2 - x1) * (i + 1) / (nodeCount + 1) })).forEach((p, i) => {
    const ny = p.above ? y - 80 : y + 80;
    ctx.beginPath(); ctx.moveTo(p.x, y); ctx.lineTo(p.x, ny); ctx.strokeStyle = 'rgba(0,212,255,0.3)'; ctx.lineWidth = 1.5; ctx.stroke();
    drawNode(p.x, ny, `PC ${i+1}`, 'node', C.purple, 18, false, rebuild);
  });
}

// ── DRAW RING ──
function drawRing(ctx, W, H, rebuild) {
  const cx = W / 2, cy = H / 2, count = 6, r = Math.min(W, H) * 0.33;
  const pts = Array.from({ length: count }, (_, i) => { const a = (i / count) * Math.PI * 2 - Math.PI / 2; return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }; });
  pts.forEach((p, i) => { const next = pts[(i + 1) % count]; drawLink(p.x, p.y, next.x, next.y, 'rgba(0,212,255,0.3)', 1.5); });
  pts.forEach((p, i) => drawNode(p.x, p.y, `Node ${i+1}`, 'node', i === 0 ? C.green : C.purple, 20, false, rebuild));
}

// ── DRAW MESH ──
function drawMesh(ctx, W, H, rebuild) {
  const cx = W / 2, cy = H / 2, count = 5, r = Math.min(W, H) * 0.3;
  const pts = Array.from({ length: count }, (_, i) => { const a = (i / count) * Math.PI * 2 - Math.PI / 2; return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }; });
  pts.forEach((a, i) => pts.forEach((b, j) => { if (j > i) drawLink(a.x, a.y, b.x, b.y, 'rgba(124,58,237,0.2)', 1); }));
  pts.forEach((p, i) => drawNode(p.x, p.y, `R${i+1}`, 'node', C.purple, 20, false, rebuild));
  ctx.font = '11px Inter'; ctx.fillStyle = 'rgba(124,58,237,0.7)'; ctx.textAlign = 'center';
  ctx.fillText(`${count * (count - 1) / 2} koneksi`, cx, cy);
}

// ── DRAW TREE ──
function drawTree(ctx, W, H, rebuild) {
  const rootX = W / 2, rootY = H * 0.12;
  const L1 = [{ x: W * 0.28, y: H * 0.45 }, { x: W * 0.72, y: H * 0.45 }];
  const L2 = [{ x: W * 0.12, y: H * 0.8 }, { x: W * 0.44, y: H * 0.8 }, { x: W * 0.56, y: H * 0.8 }, { x: W * 0.88, y: H * 0.8 }];
  drawLink(rootX, rootY, L1[0].x, L1[0].y, 'rgba(0,212,255,0.35)', 2);
  drawLink(rootX, rootY, L1[1].x, L1[1].y, 'rgba(0,212,255,0.35)', 2);
  drawLink(L1[0].x, L1[0].y, L2[0].x, L2[0].y, 'rgba(124,58,237,0.3)', 1.5);
  drawLink(L1[0].x, L1[0].y, L2[1].x, L2[1].y, 'rgba(124,58,237,0.3)', 1.5);
  drawLink(L1[1].x, L1[1].y, L2[2].x, L2[2].y, 'rgba(124,58,237,0.3)', 1.5);
  drawLink(L1[1].x, L1[1].y, L2[3].x, L2[3].y, 'rgba(124,58,237,0.3)', 1.5);
  drawNode(rootX, rootY, 'Root', 'root', C.blue, 24, true, rebuild);
  L1.forEach((n, i) => drawNode(n.x, n.y, `Dist ${i+1}`, 'dist', C.green, 20, false, rebuild));
  L2.forEach((n, i) => drawNode(n.x, n.y, `PC ${i+1}`, 'leaf', C.purple, 16, false, rebuild));
}

// ── DRAW HYBRID ──
function drawHybrid(ctx, W, H, rebuild) {
  const busY = H / 2, x1 = W * 0.1, x2 = W * 0.9;
  drawLink(x1, busY, x2, busY, C.blue, 3);
  const hubs = [{ x: W * 0.28, y: busY }, { x: W * 0.72, y: busY }];
  hubs.forEach((hub, hi) => {
    drawLink(hub.x, busY, hub.x, busY - 20, 'rgba(0,212,255,0.4)', 2);
    for (let i = 0; i < 3; i++) {
      const a = ((i - 1) * 0.4) - Math.PI / 2;
      const nx = hub.x + Math.cos(a) * 90, ny = (busY - 20) + Math.sin(a) * 90;
      drawLink(hub.x, busY - 20, nx, ny, 'rgba(124,58,237,0.3)', 1.5);
      drawNode(nx, ny, `PC${hi*3+i+1}`, 'node', C.purple, 16, false, rebuild);
    }
    drawNode(hub.x, busY - 20, `Hub ${hi+1}`, 'star', C.green, 20, false, rebuild);
  });
}

// ── PACKET ANIMATION ──
const PATHS = {
  star: () => { const cx = canvas.width / 2, cy = canvas.height / 2 - 10, r = Math.min(canvas.width, canvas.height) * 0.32; const i = Math.floor(Math.random() * 6), a = (i / 6) * Math.PI * 2 - Math.PI / 2; const sx = cx + Math.cos(a) * r, sy = cy + Math.sin(a) * r; const j = (i + 1 + Math.floor(Math.random() * 5)) % 6, a2 = (j / 6) * Math.PI * 2 - Math.PI / 2; const ex = cx + Math.cos(a2) * r, ey = cy + Math.sin(a2) * r; return [[sx, sy, cx, cy], [cx, cy, ex, ey]]; },
  bus: () => { const W = canvas.width, H = canvas.height, y = H / 2, x1 = W * 0.08, x2 = W * 0.92; const sx = x1 + (x2 - x1) * (Math.random() * 0.8 + 0.1), ex = x1 + (x2 - x1) * (Math.random() * 0.8 + 0.1); return [[sx, y - 80, sx, y], [sx, y, ex, y], [ex, y, ex, y + 80]]; },
  ring: () => { const cx = canvas.width / 2, cy = canvas.height / 2, r = Math.min(canvas.width, canvas.height) * 0.33, count = 6, start = Math.floor(Math.random() * count); const pts = Array.from({ length: count }, (_, i) => { const a = (i / count) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }); const steps = 1 + Math.floor(Math.random() * 4); return Array.from({ length: steps }, (_, i) => [...pts[(start + i) % count], ...pts[(start + i + 1) % count]]); },
  mesh: () => { const cx = canvas.width / 2, cy = canvas.height / 2, r = Math.min(canvas.width, canvas.height) * 0.3, count = 5; const pts = Array.from({ length: count }, (_, i) => { const a = (i / count) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }); const a = Math.floor(Math.random() * count), b = (a + 1 + Math.floor(Math.random() * (count - 1))) % count; return [[...pts[a], ...pts[b]]]; },
  tree: () => { const W = canvas.width, H = canvas.height; const paths = [[[W/2,H*0.12],[W*0.28,H*0.45],[W*0.12,H*0.8]], [[W/2,H*0.12],[W*0.72,H*0.45],[W*0.88,H*0.8]]]; const p = paths[Math.floor(Math.random() * 2)]; return p.slice(0,-1).map((_,i) => [...p[i],...p[i+1]]); },
  hybrid: () => {
    const W = canvas.width, H = canvas.height;
    const busY = H / 2;
    const hub1x = W * 0.28, hub2x = W * 0.72;
    // Packet goes: branch node → hub1 → bus → hub2 → branch node
    return [
      [hub1x, busY - 90, hub1x, busY - 20],
      [hub1x, busY - 20, hub1x, busY],
      [hub1x, busY, hub2x, busY],
      [hub2x, busY, hub2x, busY - 20],
      [hub2x, busY - 20, hub2x, busY - 90],
    ];
  },
};

function spawnPacket() {
  const pathFn = PATHS[currentTopo];
  if (!pathFn) return;
  const segs = pathFn();
  if (!segs || !segs.length) return;
  packets.push({ segs, seg: 0, t: 0, color: Math.random() > 0.5 ? C.blue : C.green, speed: 0.015 + Math.random() * 0.01 });
}

function drawPackets() {
  packets.forEach(p => {
    if (p.seg >= p.segs.length) return;
    const [x1, y1, x2, y2] = p.segs[p.seg];
    const x = x1 + (x2 - x1) * p.t, y = y1 + (y2 - y1) * p.t;
    ctx.save(); ctx.shadowColor = p.color; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.fill();
    ctx.restore();
    // trail
    for (let i = 1; i <= 4; i++) {
      const bt = Math.max(0, p.t - i * 0.06);
      const bx = x1 + (x2 - x1) * bt, by = y1 + (y2 - y1) * bt;
      ctx.beginPath(); ctx.arc(bx, by, 5 - i, 0, Math.PI * 2);
      ctx.fillStyle = p.color + Math.floor((1 - i / 5) * 80).toString(16).padStart(2, '0'); ctx.fill();
    }
  });
}

function animLoop() {
  if (!isAnimating) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  TOPOLOGIES[currentTopo]?.draw(ctx, canvas.width, canvas.height, false);
  packets = packets.filter(p => p.seg < p.segs.length);
  packets.forEach(p => {
    p.t += p.speed;
    if (p.t >= 1) { p.t = 0; p.seg++; }
  });
  if (packets.length < 3 && Math.random() < 0.03) spawnPacket();
  drawPackets();
  animFrame = requestAnimationFrame(animLoop);
}

function startAnimation() {
  if (isAnimating) return;
  isAnimating = true;
  packets = [];
  spawnPacket();
  animLoop();
  const btn = document.getElementById('btn-play');
  if (btn) { btn.textContent = '⏸ Pause'; btn.classList.add('active'); }
}

function stopAnimation() {
  isAnimating = false;
  if (animFrame) cancelAnimationFrame(animFrame);
  renderTopology(currentTopo, false);
  const btn = document.getElementById('btn-play');
  if (btn) { btn.textContent = '▶ Animasi'; btn.classList.remove('active'); }
}

function toggleAnimation() {
  if (isAnimating) stopAnimation(); else startAnimation();
}

function switchTopology(name) {
  currentTopo = name;
  stopAnimation();
  packets = [];
  nodes = [];
  if (canvas) { setupCanvasSize(); }
  renderTopology(name, true);
  const ni = document.getElementById('node-info');
  if (ni) ni.innerHTML = '<em style="opacity:0.5">Klik node pada diagram untuk melihat keterangannya...</em>';
  document.querySelectorAll('.topo-tab').forEach(t => t.classList.toggle('active', t.dataset.topo === name));
}

window.addEventListener('DOMContentLoaded', () => {
  initCanvas();
  // Fallback: retry after a short delay in case the canvas was not yet visible
  setTimeout(() => {
    if (!canvas) initCanvas();
    if (canvas && (canvas.width === 0 || canvas.height === 0)) {
      setupCanvasSize();
    }
    renderTopology(currentTopo);
  }, 300);
});
window.switchTopology = switchTopology;
window.toggleAnimation = toggleAnimation;
