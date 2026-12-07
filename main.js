// ===== 게임 본체: 지도, 이동, 충돌, 채팅 UI =====
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const T = GAME.TILE, MW = 48, MH = 28;

// ---- 지도 만들기 (0 잔디, 1 길, 2 벽, 3 바닥) ----
const map = Array.from({ length: MH }, () => Array(MW).fill(0));
const fill = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) map[j][i] = v; };
fill(0, 13, MW, 3, 1); fill(22, 0, 4, MH, 1);            // 큰 길
fill(18, 10, 12, 8, 1);                                  // 중앙 광장
function building(x, y, w, h, doorX) {
  fill(x, y, w, h, 2); fill(x + 1, y + 1, w - 2, h - 2, 3);
  map[y + h - 1][doorX] = 3; map[y + h - 1][doorX + 1] = 3;
}
building(3, 2, 14, 8, 9);   building(30, 2, 14, 8, 36);   // 위쪽 건물 (A·B동)
building(3, 18, 14, 8, 9);  building(30, 18, 14, 8, 36);  // 아래쪽 건물 (C동·라운지)
const solid = (tx, ty) => tx < 0 || ty < 0 || tx >= MW || ty >= MH || map[ty][tx] === 2;

const COL = ['#8fc874', '#ecd9b0', '#8a6a4f', '#d9a86c'];
function drawMap(cx, cy) {
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
    const v = map[j][i], x = Math.round(i * T - cx), y = Math.round(j * T - cy);
    if (x < -T || y < -T || x > GAME.W || y > GAME.H) continue;
    ctx.fillStyle = COL[v]; ctx.fillRect(x, y, T, T);
    if (v === 0 && (i * 7 + j * 3) % 5 === 0) { ctx.fillStyle = '#7bb862'; ctx.fillRect(x + 4, y + 6, 1, 2); ctx.fillRect(x + 5, y + 7, 2, 1); }
    if (v === 0 && (i * 5 + j * 11) % 17 === 0) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 8, y + 5, 2, 2); ctx.fillStyle = '#f2c230'; ctx.fillRect(x + 8, y + 5, 1, 1); }
    if (v === 1 && (i * 3 + j * 5) % 7 === 0) { ctx.fillStyle = '#dcc592'; ctx.fillRect(x + 5, y + 8, 2, 1); }
    if (v === 3) { ctx.fillStyle = '#c4915a'; ctx.fillRect(x, y + 7, T, 1); if ((i + (j >> 1)) % 2) ctx.fillRect(x + 8, y, 1, 7); }
    if (v === 2) { ctx.fillStyle = '#a07a58'; ctx.fillRect(x, y, T, 2); ctx.fillStyle = '#6e5039'; ctx.fillRect(x, y + T - 3, T, 3); }
  }
}

// ---- 플레이어와 임시 이웃(NPC) ----
const me = { spec: RESIDENTS.find(r => r.id === '10'), x: 24 * T, y: 14.5 * T, dir: 'down', moving: false, say: '', sayUntil: 0 };
const npcs = RESIDENTS.filter(r => r.id !== '10').slice(0, 7).map((s, i) => ({
  spec: s, x: (20 + (i % 4) * 3) * T, y: (11 + Math.floor(i / 4) * 3) * T, dir: 'down',
  moving: false, tx: 0, ty: 0, wait: Math.random() * 2, say: '', sayUntil: 0,
}));

// ---- 입력 (키보드 + 모바일 버튼) ----
const keys = {};
const KMAP = { ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right' };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; const k = KMAP[e.key]; if (k) { keys[k] = true; e.preventDefault(); } });
addEventListener('keyup', e => { const k = KMAP[e.key]; if (k) keys[k] = false; });
document.querySelectorAll('#pad button').forEach(b => {
  const d = b.dataset.d, on = e => { keys[d] = true; e.preventDefault(); }, off = e => { keys[d] = false; e.preventDefault(); };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off);
  b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
});

// ---- 이동 + 충돌 (발 위치 기준) ----
function tryMove(p, dx, dy) {
  const nx = p.x + dx, ny = p.y + dy;
  const hit = (x, y) => solid(Math.floor((x - 4) / T), Math.floor((y - 3) / T)) || solid(Math.floor((x + 4) / T), Math.floor((y - 3) / T)) ||
                        solid(Math.floor((x - 4) / T), Math.floor(y / T)) || solid(Math.floor((x + 4) / T), Math.floor(y / T));
  if (!hit(nx, p.y)) p.x = nx;
  if (!hit(p.x, ny)) p.y = ny;
}

let last = performance.now(), time = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
  let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  me.moving = !!(dx || dy);
  if (me.moving) {
    const n = Math.hypot(dx, dy);
    tryMove(me, dx / n * GAME.SPEED * dt, dy / n * GAME.SPEED * dt);
    me.dir = dy > 0 ? 'down' : dy < 0 ? 'up' : dx > 0 ? 'right' : 'left';
  }
  npcs.forEach(n => { // 이웃들이 천천히 돌아다니는 임시 동작
    n.wait -= dt;
    if (n.wait <= 0 && !n.moving) { n.tx = n.x + (Math.random() - .5) * 60; n.ty = n.y + (Math.random() - .5) * 40; n.moving = true; }
    if (n.moving) {
      const vx = n.tx - n.x, vy = n.ty - n.y, d = Math.hypot(vx, vy);
      if (d < 2) { n.moving = false; n.wait = 1 + Math.random() * 3; }
      else { tryMove(n, vx / d * 16 * dt, vy / d * 16 * dt); n.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : (vy > 0 ? 'down' : 'up'); }
    }
  });
  render();
  requestAnimationFrame(frame);
}

// 이름표·말풍선은 캔버스 위에 HTML로 올려서 글자가 또렷하게 보여요
const overlay = document.getElementById('overlay');
let S = 3;
function label(p) {
  if (!p.nameEl) {
    p.nameEl = Object.assign(document.createElement('div'), { className: 'lb name', textContent: p.spec.name });
    p.sayEl = Object.assign(document.createElement('div'), { className: 'lb say' });
    overlay.append(p.nameEl, p.sayEl);
  }
  return p;
}
function placeLabels(p, sx, sy) {
  label(p);
  p.nameEl.style.left = sx * S + 'px'; p.nameEl.style.top = (sy + 1) * S + 'px';
  const on = p.say && performance.now() < p.sayUntil;
  p.sayEl.style.display = on ? 'block' : 'none';
  if (on) { p.sayEl.textContent = p.say; p.sayEl.style.left = sx * S + 'px'; p.sayEl.style.top = (sy - 24) * S + 'px'; }
}

function render() {
  const cx = Math.max(0, Math.min(MW * T - GAME.W, me.x - GAME.W / 2));
  const cy = Math.max(0, Math.min(MH * T - GAME.H, me.y - GAME.H / 2));
  drawMap(cx, cy);
  const all = [me, ...npcs].sort((a, b) => a.y - b.y);   // 아래쪽 캐릭터가 앞에 보이게
  all.forEach(p => {
    const sx = p.x - cx, sy = p.y - cy;
    drawChar(ctx, p.spec, sx, sy, p.dir, p.moving, time);
    placeLabels(p, sx, sy);
  });
}

// ---- 친구 목록 (지금은 임시: 앞 8명만 온라인으로 표시) ----
const fl = document.getElementById('friendList');
RESIDENTS.forEach((r, i) => {
  const li = document.createElement('li');
  li.innerHTML = `<span class="dot ${i < 8 ? 'on' : ''}"></span>`;
  li.append(`${r.id}번 ${r.name}`);
  fl.append(li);
});

// ---- 채팅 (지금은 내 화면에서만 보임. 8단계에서 서버 연결) ----
const log = document.getElementById('log');
function addMsg(text, cls, who) {
  const d = document.createElement('div'); d.className = 'm ' + cls;
  if (who) { const s = document.createElement('small'); s.textContent = who; d.append(s); }
  d.append(document.createTextNode(text));   // textContent 방식이라 HTML 삽입이 막혀요
  log.append(d); log.scrollTop = log.scrollHeight;
}
addMsg('월드에 입장했어요.', 'sys');
document.getElementById('chatForm').addEventListener('submit', e => {
  e.preventDefault();
  const inp = document.getElementById('msg'), t = inp.value.trim();
  if (!t) return;
  addMsg(t, 'me'); me.say = t; me.sayUntil = performance.now() + 4000; inp.value = '';
});

// ---- 모바일 탭 전환 ----
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelector('.layout').dataset.show = b.dataset.tab;
});

// ---- 화면 크기: 정수 배율로 키워서 도트가 선명하게 ----
function fit() {
  const st = document.querySelector('.stage');
  const aw = st.clientWidth - 12, ah = st.clientHeight - 12;
  const k = Math.min(aw / GAME.W, ah / GAME.H);
  S = k >= 2 ? Math.floor(k) : Math.max(1, Math.floor(k * 10) / 10);
  cv.style.width = GAME.W * S + 'px'; cv.style.height = GAME.H * S + 'px';
}
addEventListener('resize', fit);
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => setTimeout(fit, 0)));
fit();
requestAnimationFrame(frame);
