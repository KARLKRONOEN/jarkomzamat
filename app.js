// ── APP.JS — Quiz, IP Calculator, Nav, Accordion, Particles, Scroll ──

// ── PARTICLES ──
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, pts;
  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  function makePoints(n) {
    return Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 1,
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,212,255,0.4)'; ctx.fill();
    });
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < 120) {
        ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y);
        ctx.strokeStyle = `rgba(0,212,255,${0.12 * (1 - d / 120)})`; ctx.lineWidth = 0.8; ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }
  resize(); pts = makePoints(50);
  window.addEventListener('resize', () => { resize(); pts = makePoints(50); });
  draw();
}

// ── NAV ──
function initNav() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  if (hamburger) hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });
  const sections = document.querySelectorAll('section[id]');
  const navAs = document.querySelectorAll('.nav-links a[href^="#"]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navAs.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => observer.observe(s));
}

// ── FADE IN ──
let fadeObserver;
function initFadeIn() {
  fadeObserver = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0 });
  document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));
}
function observeFadeIn(el) {
  if (fadeObserver) {
    // Use rAF to ensure the element is painted before observing
    requestAnimationFrame(() => fadeObserver.observe(el));
  } else {
    el.classList.add('visible'); // fallback
  }
}

// ── ACCORDION ──
function initAccordion() {
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.accordion-item');
      const body = item.querySelector('.accordion-body');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.accordion-item.open').forEach(i => {
        i.classList.remove('open'); i.querySelector('.accordion-body').classList.remove('open');
      });
      if (!isOpen) { item.classList.add('open'); body.classList.add('open'); }
    });
  });
}

// ── OSI LAYER ──
const OSI_DATA = [
  { num: 7, name: 'Application', color: '#ff6b6b', proto: 'HTTP, FTP, DNS, SMTP', pdu: 'Data', desc: 'Layer paling dekat dengan pengguna. Menyediakan antarmuka antara aplikasi dan jaringan. Contoh: browser web menggunakan HTTP, email menggunakan SMTP.' },
  { num: 6, name: 'Presentation', color: '#ffa06b', proto: 'SSL/TLS, JPEG, ASCII', pdu: 'Data', desc: 'Bertanggung jawab atas translasi, enkripsi, dan kompresi data. Memastikan data dari application layer dapat dibaca oleh sistem yang berbeda.' },
  { num: 5, name: 'Session', color: '#ffd06b', proto: 'NetBIOS, RPC, SQL', pdu: 'Data', desc: 'Mengelola sesi komunikasi antara dua perangkat. Bertanggung jawab membuka, menjaga, dan menutup sesi komunikasi.' },
  { num: 4, name: 'Transport', color: '#a8e86b', proto: 'TCP, UDP', pdu: 'Segment', desc: 'Menyediakan transfer data end-to-end yang andal. TCP menjamin pengiriman dengan acknowledgment; UDP lebih cepat namun tanpa jaminan.' },
  { num: 3, name: 'Network', color: '#6be8c8', proto: 'IP, ICMP, OSPF, BGP', pdu: 'Paket', desc: 'Bertanggung jawab atas routing paket data antar jaringan. IP address bekerja di layer ini. Router adalah perangkat layer 3.' },
  { num: 2, name: 'Data Link', color: '#6bb8e8', proto: 'Ethernet, Wi-Fi, PPP', pdu: 'Frame', desc: 'Mengatur transfer data antar node dalam jaringan yang sama. MAC address bekerja di sini. Switch adalah perangkat layer 2.' },
  { num: 1, name: 'Physical', color: '#a06be8', proto: 'UTP, Fiber, Radio', pdu: 'Bit', desc: 'Layer paling bawah. Menangani transmisi bit mentah melalui medium fisik (kabel, gelombang radio). Hub dan repeater bekerja di sini.' },
];

function initOSI() {
  const container = document.getElementById('osi-layers');
  const detail = document.getElementById('osi-detail');
  if (!container || !detail) return;
  container.innerHTML = OSI_DATA.map((l, i) => `
    <div class="osi-layer" data-idx="${i}">
      <div class="layer-num" style="background:${l.color}20;color:${l.color}">${l.num}</div>
      <div>
        <div class="layer-name">${l.name}</div>
        <div class="layer-proto">${l.proto}</div>
      </div>
    </div>`).join('');
  function showLayer(idx) {
    const l = OSI_DATA[idx];
    detail.innerHTML = `
      <h4>Layer ${l.num} — ${l.name}</h4>
      <span class="pdu-badge">PDU: ${l.pdu}</span>
      <p style="margin-top:0.8rem">${l.desc}</p>
      <div style="margin-top:1rem;font-size:0.82rem;color:#8892b0">
        <strong style="color:${l.color}">Protokol/Standar:</strong><br>${l.proto}
      </div>`;
    document.querySelectorAll('.osi-layer').forEach((el, i) => el.classList.toggle('active', i === idx));
  }
  document.querySelectorAll('.osi-layer').forEach(el => el.addEventListener('click', () => showLayer(+el.dataset.idx)));
  showLayer(4); // default: Network
}

// ── IP CALCULATOR ──
function initIPCalc() {
  const ipIn = document.getElementById('ip-input');
  const maskIn = document.getElementById('mask-input');
  const calcBtn = document.getElementById('calc-btn');
  if (!calcBtn) return;
  function calculate() {
    const ip = ipIn.value.trim();
    const mask = parseInt(maskIn.value);
    if (!ip || isNaN(mask) || mask < 0 || mask > 32) { showResults({ error: 'Input tidak valid. Masukkan IP dan prefix (0-32).' }); return; }
    const ipParts = ip.split('.').map(Number);
    if (ipParts.length !== 4 || ipParts.some(p => isNaN(p) || p < 0 || p > 255)) { showResults({ error: 'Format IP tidak valid.' }); return; }
    const ipInt = ipParts.reduce((acc, p) => (acc << 8) | p, 0) >>> 0;
    const maskInt = mask === 0 ? 0 : (0xFFFFFFFF << (32 - mask)) >>> 0;
    const networkInt = (ipInt & maskInt) >>> 0;
    const broadcastInt = (networkInt | ~maskInt) >>> 0;
    const firstHost = mask >= 31 ? networkInt : (networkInt + 1) >>> 0;
    const lastHost = mask >= 31 ? broadcastInt : (broadcastInt - 1) >>> 0;
    const hosts = mask >= 32 ? 1 : mask === 31 ? 2 : Math.pow(2, 32 - mask) - 2;
    const toIP = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
    const toBin = n => n.toString(2).padStart(8, '0');
    const ipBin = ipParts.map(toBin).join('.');
    showResults({ network: toIP(networkInt), broadcast: toIP(broadcastInt), first: toIP(firstHost), last: toIP(lastHost), mask: toIP(maskInt), hosts: hosts.toLocaleString('id'), prefix: '/' + mask, ipBin, class: getClass(ipParts[0]) });
  }
  function getClass(first) {
    if (first < 128) return 'Class A (1-126)';
    if (first < 192) return 'Class B (128-191)';
    if (first < 224) return 'Class C (192-223)';
    return 'Class D/E';
  }
  function showResults(r) {
    const el = document.getElementById('calc-results');
    if (!el) return;
    if (r.error) { el.innerHTML = `<div style="color:#ff6b35;padding:1rem;text-align:center">${r.error}</div>`; return; }
    const row = (k, v) => `<div class="result-row"><span class="result-key">${k}</span><span class="result-val">${v}</span></div>`;
    el.innerHTML = row('Network Address', r.network) + row('Broadcast', r.broadcast) + row('First Host', r.first) + row('Last Host', r.last) + row('Subnet Mask', r.mask) + row('Prefix', r.prefix) + row('Jumlah Host', r.hosts) + row('Kelas IP', r.class) + `<div class="result-row" style="flex-direction:column;align-items:flex-start;gap:0.3rem"><span class="result-key">IP (Binary)</span><span class="result-val" style="font-size:0.75rem;word-break:break-all">${r.ipBin}</span></div>`;
  }
  calcBtn.addEventListener('click', calculate);
  ipIn.addEventListener('keydown', e => e.key === 'Enter' && calculate());
  maskIn.addEventListener('keydown', e => e.key === 'Enter' && calculate());
  calculate(); // auto-calc with default
}

// ── QUIZ ──
const QUIZ = [
  { q: 'Perangkat jaringan yang bekerja pada Layer 2 (Data Link) OSI adalah...', opts: ['Router', 'Hub', 'Switch', 'Repeater'], ans: 2, exp: 'Switch bekerja pada Layer 2 dan menggunakan MAC address untuk meneruskan frame ke port yang tepat.' },
  { q: 'Protokol yang digunakan untuk mengirim email adalah...', opts: ['HTTP', 'FTP', 'SMTP', 'DNS'], ans: 2, exp: 'SMTP (Simple Mail Transfer Protocol) adalah protokol standar untuk pengiriman email antar server.' },
  { q: 'Berapa jumlah host yang dapat digunakan dalam subnet /24?', opts: ['254', '255', '256', '253'], ans: 0, exp: '2^8 - 2 = 254. Dikurangi 2 untuk network address dan broadcast address.' },
  { q: 'Topologi yang paling andal karena memiliki banyak jalur alternatif adalah...', opts: ['Star', 'Bus', 'Ring', 'Mesh'], ans: 3, exp: 'Topologi Mesh memiliki koneksi langsung antar semua node, sehingga jika satu jalur putus data masih bisa dikirim melalui jalur lain.' },
  { q: 'Alamat IP 192.168.1.1 termasuk dalam kelas...', opts: ['Class A', 'Class B', 'Class C', 'Class D'], ans: 2, exp: 'Class C mencakup range 192.0.0.0 – 223.255.255.255. IP 192.168.1.1 masuk dalam range ini.' },
  { q: 'PDU (Protocol Data Unit) pada Layer Transport adalah...', opts: ['Bit', 'Frame', 'Paket', 'Segment'], ans: 3, exp: 'Layer Transport menggunakan Segment sebagai PDU-nya. TCP membagi data menjadi segment sebelum dikirim.' },
  { q: 'DNS berfungsi untuk...', opts: ['Enkripsi data', 'Mengalokasikan IP otomatis', 'Menerjemahkan nama domain ke IP', 'Mengelola routing'], ans: 2, exp: 'DNS (Domain Name System) menerjemahkan nama domain seperti google.com menjadi alamat IP.' },
  { q: 'Protokol yang menjamin pengiriman data dengan acknowledgment adalah...', opts: ['UDP', 'TCP', 'IP', 'ICMP'], ans: 1, exp: 'TCP (Transmission Control Protocol) menggunakan mekanisme handshaking dan acknowledgment untuk menjamin data sampai tujuan.' },
  { q: 'Media transmisi yang paling cepat dan tidak terpengaruh interferensi elektromagnetik adalah...', opts: ['Kabel UTP', 'Kabel Coaxial', 'Fiber Optic', 'Wi-Fi 5GHz'], ans: 2, exp: 'Fiber Optic menggunakan cahaya sebagai media transmisi sehingga sangat cepat dan kebal terhadap interferensi elektromagnetik.' },
  { q: 'Perangkat yang menghubungkan dua jaringan berbeda dan menentukan jalur terbaik pengiriman data adalah...', opts: ['Switch', 'Hub', 'Router', 'Bridge'], ans: 2, exp: 'Router bekerja pada Layer 3 (Network) dan menggunakan IP address untuk menentukan jalur terbaik mengirim paket antar jaringan.' },
];

let qIdx = 0, score = 0, answered = false;

function initQuiz() {
  renderQuestion();
  const next = document.getElementById('quiz-next');
  if (next) next.addEventListener('click', nextQuestion);
}

function renderQuestion() {
  if (qIdx >= QUIZ.length) { showScore(); return; }
  answered = false;
  const q = QUIZ[qIdx];
  const qEl = document.getElementById('quiz-question'); if (qEl) qEl.textContent = `${qIdx + 1}. ${q.q}`;
  const opts = document.getElementById('quiz-options'); if (!opts) return;
  opts.innerHTML = q.opts.map((o, i) => `
    <button class="quiz-option" id="opt-${i}" onclick="selectOption(${i})">
      <span class="option-letter">${String.fromCharCode(65 + i)}</span> ${o}
    </button>`).join('');
  const fb = document.getElementById('quiz-feedback'); if (fb) { fb.className = 'quiz-feedback'; fb.textContent = ''; }
  const counter = document.getElementById('quiz-counter'); if (counter) counter.textContent = `${qIdx + 1} / ${QUIZ.length}`;
  const next = document.getElementById('quiz-next'); if (next) next.style.display = 'none';
  document.querySelectorAll('.progress-dot').forEach((d, i) => {
    d.className = 'progress-dot' + (i < qIdx ? ' done' : i === qIdx ? ' current' : '');
  });
}

function selectOption(i) {
  if (answered) return;
  answered = true;
  const q = QUIZ[qIdx];
  const correct = i === q.ans;
  if (correct) score++;
  document.querySelectorAll('.quiz-option').forEach((btn, j) => {
    btn.disabled = true;
    if (j === q.ans) btn.classList.add('correct');
    else if (j === i && !correct) btn.classList.add('wrong');
  });
  const fb = document.getElementById('quiz-feedback');
  if (fb) { fb.className = `quiz-feedback show ${correct ? 'correct-fb' : 'wrong-fb'}`; fb.innerHTML = `${correct ? '✅ Benar!' : '❌ Salah.'} ${q.exp}`; }
  const next = document.getElementById('quiz-next'); if (next) next.style.display = 'inline-flex';
}

function nextQuestion() { qIdx++; renderQuestion(); }

function showScore() {
  const container = document.getElementById('quiz-container'); if (!container) return;
  const pct = Math.round((score / QUIZ.length) * 100);
  const grade = pct >= 80 ? { label: 'Luar Biasa! 🎉', color: '#00ff88' } : pct >= 60 ? { label: 'Bagus! 👍', color: '#ffd60a' } : { label: 'Terus Belajar! 💪', color: '#ff6b35' };
  container.innerHTML = `
    <div class="quiz-score-card fade-in visible">
      <div class="score-circle" style="border-color:${grade.color}">
        <span class="score-num" style="color:${grade.color}">${score}</span>
        <span class="score-total">dari ${QUIZ.length}</span>
      </div>
      <h3 style="font-family:'Outfit',sans-serif;font-size:1.5rem;margin-bottom:0.5rem">${grade.label}</h3>
      <p style="color:#8892b0;margin-bottom:1.5rem">Skor kamu: <strong style="color:${grade.color}">${pct}%</strong></p>
      <button class="btn-primary" onclick="restartQuiz()">🔄 Ulangi Kuis</button>
    </div>`;
}

function restartQuiz() {
  qIdx = 0; score = 0;
  const container = document.getElementById('quiz-container');
  if (!container) return;
  // Rebuild full quiz HTML structure
  container.innerHTML = `
    <div class="quiz-progress" id="quiz-progress">
      ${Array.from({ length: QUIZ.length }, () => '<div class="progress-dot"></div>').join('')}
    </div>
    <div class="quiz-question" id="quiz-question"></div>
    <div class="quiz-options" id="quiz-options"></div>
    <div class="quiz-feedback" id="quiz-feedback"></div>
    <div class="quiz-meta">
      <span class="quiz-counter" id="quiz-counter">1 / ${QUIZ.length}</span>
      <button class="btn-primary" id="quiz-next" style="display:none;padding:0.6rem 1.5rem;font-size:0.9rem" onclick="nextQuestion()">Lanjut &rarr;</button>
    </div>`;
  renderQuestion();
}

// ── DEVICE MODAL ──
const DEVICES = [
  {
    emoji: '🔀', name: 'Router', layer: 'Layer 3 — Network',
    layerColor: '#6be8c8', image: 'images/router.png',
    shortDesc: 'Menghubungkan jaringan berbeda dan memilih jalur terbaik pengiriman data menggunakan IP address.',
    desc: 'Router menghubungkan dua atau lebih jaringan berbeda (misalnya jaringan rumah ke internet) dan menentukan jalur terbaik untuk pengiriman paket data. Router bekerja menggunakan routing table dan protokol seperti OSPF atau BGP untuk memilih rute optimal. Setiap router memiliki setidaknya satu interface WAN (ke internet) dan interface LAN (ke jaringan lokal).',
    specs: { 'Fungsi Utama': 'Routing antar jaringan', 'PDU': 'Paket (Packet)', 'Protokol Routing': 'IP, OSPF, BGP, RIP', 'Port Umum': 'WAN, LAN, Console, USB', 'Kecepatan': '100 Mbps – 10 Gbps', 'Layer OSI': 'Layer 3 — Network' }
  },
  {
    emoji: '🔌', name: 'Switch', layer: 'Layer 2 — Data Link',
    layerColor: '#6bb8e8', image: 'images/switch.png',
    shortDesc: 'Menghubungkan perangkat dalam LAN dan meneruskan frame hanya ke port tujuan berdasarkan MAC address.',
    desc: 'Switch adalah perangkat cerdas yang menghubungkan beberapa perangkat dalam satu jaringan lokal (LAN). Berbeda dengan hub, switch hanya meneruskan data ke port tujuan yang tepat berdasarkan MAC address, sehingga mengurangi tabrakan data dan meningkatkan efisiensi jaringan. Switch modern mendukung VLAN, QoS, dan manajemen terpusat.',
    specs: { 'Fungsi Utama': 'Switching frame', 'PDU': 'Frame', 'Alamat': 'MAC Address', 'Collision Domain': 'Per port (tidak ada collision)', 'Duplex': 'Full Duplex', 'Layer OSI': 'Layer 2 — Data Link' }
  },
  {
    emoji: '📡', name: 'Hub', layer: 'Layer 1 — Physical',
    layerColor: '#a06be8', image: 'images/hub.png',
    shortDesc: 'Perangkat multiport sederhana yang meneruskan sinyal ke semua port tanpa seleksi, menyebabkan banyak collision.',
    desc: 'Hub adalah perangkat jaringan paling sederhana yang berfungsi sebagai repeater multiport. Setiap data yang masuk ke satu port akan langsung disiarkan ke semua port lainnya tanpa seleksi. Hal ini menyebabkan sering terjadi collision (tabrakan data) dan menurunkan performa jaringan. Hub hanya mendukung half-duplex dan sudah banyak digantikan oleh switch.',
    specs: { 'Fungsi Utama': 'Broadcast ke semua port', 'PDU': 'Bit', 'Mode': 'Half Duplex', 'Collision': 'Sering terjadi (shared media)', 'Kecepatan': '10/100 Mbps', 'Layer OSI': 'Layer 1 — Physical' }
  },
  {
    emoji: '💾', name: 'NIC', layer: 'Layer 1-2',
    layerColor: '#a8e86b', image: 'images/nic.png',
    shortDesc: 'Kartu jaringan yang dipasang di komputer, memiliki MAC address unik sebagai identitas jaringan perangkat.',
    desc: 'Network Interface Card (NIC) adalah komponen hardware yang memungkinkan komputer terhubung ke jaringan. NIC memiliki MAC address unik 48-bit yang berfungsi sebagai identitas perangkat di layer Data Link. NIC bertanggung jawab mengubah data digital dari komputer menjadi sinyal listrik, optik, atau gelombang radio yang dapat ditransmisikan melalui media jaringan.',
    specs: { 'Fungsi Utama': 'Antarmuka jaringan komputer', 'Alamat': 'MAC Address (48-bit)', 'Kecepatan': '10/100/1000 Mbps (Gigabit)', 'Tipe Koneksi': 'Ethernet (RJ45), Wi-Fi, Fiber', 'Slot': 'PCIe, USB, Onboard', 'Layer OSI': 'Layer 1-2' }
  },
  {
    emoji: '🔁', name: 'Repeater', layer: 'Layer 1 — Physical',
    layerColor: '#a06be8', image: 'images/repeater.png',
    shortDesc: 'Memperkuat dan meregenerasi sinyal yang melemah agar jaringan bisa menjangkau jarak lebih jauh.',
    desc: 'Repeater adalah perangkat yang bertugas memperkuat dan meregenerasi sinyal jaringan yang melemah karena jarak atau hambatan fisik. Saat sinyal melemah (atenuasi), repeater menerima sinyal tersebut dan mengirimkannya kembali dengan kekuatan penuh. Repeater tidak melakukan filtering atau routing, hanya memperkuat sinyal bit. Satu segmen kabel dapat diperpanjang hingga 100 meter lebih.',
    specs: { 'Fungsi Utama': 'Amplifikasi & regenerasi sinyal', 'PDU': 'Bit', 'Port': '2 port (in/out)', 'Perpanjangan': '+100m per segmen', 'Filtering': 'Tidak ada', 'Layer OSI': 'Layer 1 — Physical' }
  },
  {
    emoji: '🌉', name: 'Bridge', layer: 'Layer 2 — Data Link',
    layerColor: '#6bb8e8', image: 'images/bridge.png',
    shortDesc: 'Menghubungkan dua segmen jaringan dan menyaring traffic berdasarkan MAC address untuk mengurangi collision domain.',
    desc: 'Bridge menghubungkan dua segmen jaringan yang terpisah dan membuat keduanya tampak sebagai satu jaringan logis. Bridge mempelajari MAC address setiap perangkat dan membangun tabel pemetaan, sehingga dapat menyaring traffic — hanya meneruskan frame ke segmen yang membutuhkannya. Ini mengurangi collision domain dan meningkatkan performa jaringan secara keseluruhan.',
    specs: { 'Fungsi Utama': 'Menghubungkan segmen LAN', 'PDU': 'Frame', 'Alamat': 'MAC Address', 'Port': '2-4 port', 'Filtering': 'Berdasarkan MAC table', 'Layer OSI': 'Layer 2 — Data Link' }
  },
  {
    emoji: '📶', name: 'Access Point', layer: 'Layer 2',
    layerColor: '#6bb8e8', image: 'images/access_point.png',
    shortDesc: 'Memancarkan sinyal Wi-Fi agar perangkat nirkabel dapat terhubung ke jaringan kabel dengan mudah.',
    desc: 'Access Point (AP) adalah perangkat yang menciptakan jaringan nirkabel (WLAN) dan menghubungkannya ke jaringan kabel. AP menerima koneksi dari perangkat Wi-Fi dan meneruskan data ke switch atau router. AP modern mendukung standar IEEE 802.11ax (Wi-Fi 6) dengan kecepatan hingga beberapa Gbps, dual-band (2.4 GHz dan 5 GHz), serta enkripsi WPA3 untuk keamanan.',
    specs: { 'Fungsi Utama': 'Wireless LAN (WLAN)', 'Standar': 'IEEE 802.11 a/b/g/n/ac/ax (Wi-Fi 6)', 'Frekuensi': '2.4 GHz / 5 GHz / 6 GHz', 'Enkripsi': 'WPA2 / WPA3', 'Kecepatan Max': 'Hingga 9.6 Gbps (Wi-Fi 6)', 'Layer OSI': 'Layer 2 — Data Link' }
  },
  {
    emoji: '🖥️', name: 'Server', layer: 'Layer 7 — Application',
    layerColor: '#ff6b6b', image: 'images/server.png',
    shortDesc: 'Komputer bertenaga tinggi yang menyediakan layanan kepada klien: web, database, email, DNS, dan file sharing.',
    desc: 'Server adalah komputer yang dirancang khusus untuk menyediakan layanan (services) kepada perangkat klien secara terus-menerus. Server web (Apache/Nginx) melayani halaman web, server database (MySQL/PostgreSQL) mengelola data, server DNS menerjemahkan domain ke IP, dan server DHCP mengalokasikan IP otomatis. Server biasanya memiliki hardware yang redundant untuk menjamin uptime tinggi.',
    specs: { 'Jenis': 'Web, DNS, DHCP, Database, File, Mail', 'OS Umum': 'Linux (Ubuntu/CentOS), Windows Server', 'Uptime Target': '99.9% (kurang dari 9 jam/tahun downtime)', 'Alamat IP': 'Statis (static IP)', 'Redundancy': 'RAID, dual PSU, ECC RAM', 'Layer OSI': 'Layer 7 — Application' }
  },
];

function initDeviceCards() {
  const grid = document.getElementById('device-grid');
  if (!grid) return;
  grid.innerHTML = DEVICES.map((d, i) => `
    <div class="device-card fade-in visible" onclick="showDeviceModal(${i})" id="dev-${i}">
      <div class="device-img-wrap">
        <img src="${d.image}" alt="${d.name}" class="device-img" loading="lazy" onerror="this.parentElement.innerHTML='<span class=\'device-emoji-fallback\'>${d.emoji}</span>'">
        <div class="device-layer-badge" style="background:${d.layerColor}22;color:${d.layerColor};border-color:${d.layerColor}44">${d.layer}</div>
      </div>
      <div class="device-body">
        <div class="device-name">${d.name}</div>
        <p class="device-short-desc">${d.shortDesc}</p>
        <div class="device-cta">Lihat Detail <span>→</span></div>
      </div>
    </div>`).join('');
}

function showDeviceModal(i) {
  const d = DEVICES[i];
  const m = document.getElementById('device-modal');
  if (!m) return;
  document.getElementById('modal-icon').textContent = '';
  document.getElementById('modal-icon').innerHTML = `<img src="${d.image}" alt="${d.name}" style="width:100%;height:180px;object-fit:contain;border-radius:12px;background:rgba(255,255,255,0.04);padding:1rem;" onerror="this.outerHTML='<span style=\'font-size:3rem\'>${d.emoji}</span>'">` ;
  document.getElementById('modal-title').textContent = d.name;
  document.getElementById('modal-layer').innerHTML = `<span style="background:${d.layerColor}22;color:${d.layerColor};padding:0.2rem 0.8rem;border-radius:20px;border:1px solid ${d.layerColor}44">${d.layer}</span>`;
  document.getElementById('modal-desc').textContent = d.desc;
  document.getElementById('modal-specs').innerHTML = Object.entries(d.specs).map(([k, v]) => `<div class="spec-row"><span class="spec-key">${k}</span><span class="spec-val">${v}</span></div>`).join('');
  m.classList.add('open');
}

function closeModal() { document.getElementById('device-modal').classList.remove('open'); }

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  // Fix scroll offset for fixed navbar (64px height)
  document.documentElement.style.scrollPaddingTop = '72px';
  initParticles();
  initNav();
  initFadeIn();
  initAccordion();
  initOSI();
  initIPCalc();
  initDeviceCards();
  initQuiz();
  document.getElementById('device-modal')?.addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });
});

window.selectOption = selectOption;
window.nextQuestion = nextQuestion;
window.restartQuiz = restartQuiz;
window.showDeviceModal = showDeviceModal;
window.closeModal = closeModal;
