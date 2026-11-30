(() => {
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const DEFAULTS = { top: 'TOP TEXT', bottom: 'BOTTOM TEXT', size: 48, outline: 6, fill: '#ffffff', stroke: '#000000' };

  // Presets: positions are fractions of canvas (x center, y center), size is a multiplier on the slider value.
  const PRESETS = {
    'Classic':       { top: [0.5, 0.1],  bottom: [0.5, 0.9],  scale: 1 },
    'Top only':      { top: [0.5, 0.12], bottom: [0.5, 2],    scale: 1.2 },
    'Bottom only':   { top: [0.5, -1],   bottom: [0.5, 0.88], scale: 1.2 },
    'Middle band':   { top: [0.5, 0.4],  bottom: [0.5, 0.6],  scale: 1 },
    'Big & bold':    { top: [0.5, 0.15], bottom: [0.5, 0.85], scale: 1.6 },
    'Small caption': { top: [0.5, 0.06], bottom: [0.5, 0.94], scale: 0.6 },
  };

  const state = { img: null, sample: 0, preset: 'Classic', top: [0.5, 0.1], bottom: [0.5, 0.9], scale: 1, drag: null };

  // Built-in sample images, drawn procedurally so no assets are needed.
  const SAMPLES = [
    (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f97316'); g.addColorStop(1, '#7c3aed'); c.fillStyle = g; c.fillRect(0, 0, w, h); face(c, w, h, '#fde047'); },
    (c, w, h) => { c.fillStyle = '#0ea5e9'; c.fillRect(0, 0, w, h); c.fillStyle = '#22c55e'; c.fillRect(0, h * 0.7, w, h * 0.3); face(c, w, h, '#fecaca'); },
    (c, w, h) => { c.fillStyle = '#18181b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.8 + ')'; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } face(c, w, h, '#a7f3d0'); },
    (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.7); g.addColorStop(0, '#fef08a'); g.addColorStop(1, '#ef4444'); c.fillStyle = g; c.fillRect(0, 0, w, h); face(c, w, h, '#ffffff'); },
  ];
  function face(c, w, h, color) {
    const r = w * 0.28, x = w / 2, y = h / 2;
    c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.2, r * 0.1, 0, 7); c.arc(x + r * 0.35, y - r * 0.2, r * 0.1, 0, 7); c.fill();
    c.lineWidth = r * 0.06; c.strokeStyle = '#111'; c.beginPath(); c.arc(x, y + r * 0.1, r * 0.5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  }
  function sampleCanvas(i, size) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    SAMPLES[i](c.getContext('2d'), size, size); return c;
  }

  function setBase(source, w, h) {
    state.img = source;
    const max = 1000, k = Math.min(1, max / Math.max(w, h));
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
    draw();
  }

  function fontPx() { return +$('size').value * state.scale * (canvas.width / 800); }
  function lineSpec(which) {
    const text = $(which + 'Text').value.toUpperCase();
    const [fx, fy] = state[which];
    return { text, x: fx * canvas.width, y: fy * canvas.height };
  }
  function drawText(spec) {
    if (!spec.text || spec.y < -canvas.height * 0.5 || spec.y > canvas.height * 1.5) return;
    const px = fontPx();
    ctx.font = `900 ${px}px Impact, "Arial Black", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    // shrink to fit width
    const maxW = canvas.width * 0.96, w = ctx.measureText(spec.text).width;
    let size = px;
    if (w > maxW) { size = px * maxW / w; ctx.font = `900 ${size}px Impact, "Arial Black", sans-serif`; }
    const ow = +$('outline').value * (canvas.width / 800);
    if (ow > 0) { ctx.lineWidth = ow * 2; ctx.strokeStyle = $('stroke').value; ctx.strokeText(spec.text, spec.x, spec.y); }
    ctx.fillStyle = $('fill').value; ctx.fillText(spec.text, spec.x, spec.y);
    spec.box = { x: spec.x - maxW / 2, y: spec.y - size, w: maxW, h: size * 2 };
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (state.img) ctx.drawImage(state.img, 0, 0, canvas.width, canvas.height);
    drawText(lineSpec('top')); drawText(lineSpec('bottom'));
  }

  // Dragging (pointer events cover mouse and touch)
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * canvas.width, (e.clientY - r.top) / r.height * canvas.height];
  }
  canvas.addEventListener('pointerdown', e => {
    const [px, py] = pos(e);
    const cand = ['top', 'bottom'].map(k => ({ k, s: lineSpec(k) }))
      .filter(o => o.s.text && Math.abs(py - o.s.y) < fontPx() * 1.1 && o.s.y > -100 && o.s.y < canvas.height + 100)
      .sort((a, b) => Math.abs(py - a.s.y) - Math.abs(py - b.s.y));
    if (!cand.length) return;
    const t = cand[0];
    state.drag = { k: t.k, dx: t.s.x - px, dy: t.s.y - py };
    canvas.setPointerCapture(e.pointerId); canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', e => {
    if (!state.drag) return;
    const [px, py] = pos(e);
    const x = Math.min(Math.max(px + state.drag.dx, 0), canvas.width);
    const y = Math.min(Math.max(py + state.drag.dy, 0), canvas.height);
    state[state.drag.k] = [x / canvas.width, y / canvas.height];
    setActivePreset(null); draw();
  });
  const endDrag = () => { state.drag = null; canvas.classList.remove('dragging'); };
  canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);

  // Presets
  function setActivePreset(name) {
    state.preset = name;
    document.querySelectorAll('#presets button').forEach(b => b.classList.toggle('active', b.textContent === name));
  }
  function applyPreset(name) {
    const p = PRESETS[name];
    state.top = p.top.slice(); state.bottom = p.bottom.slice(); state.scale = p.scale;
    setActivePreset(name); draw();
  }
  Object.keys(PRESETS).forEach(name => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = name;
    b.onclick = () => applyPreset(name); $('presets').appendChild(b);
  });

  // Samples
  function pickSample(i) {
    state.sample = i;
    document.querySelectorAll('#samples canvas').forEach((c, j) => c.classList.toggle('active', i === j));
    const c = sampleCanvas(i, 800); setBase(c, 800, 800);
  }
  SAMPLES.forEach((_, i) => {
    const c = sampleCanvas(i, 144); c.title = 'Sample ' + (i + 1); c.onclick = () => pickSample(i);
    $('samples').appendChild(c);
  });

  // Upload
  $('file').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => { setBase(img, img.naturalWidth, img.naturalHeight); document.querySelectorAll('#samples canvas').forEach(c => c.classList.remove('active')); };
    img.src = url;
  });

  // Inputs
  ['topText', 'bottomText', 'size', 'outline', 'fill', 'stroke'].forEach(id => $(id).addEventListener('input', () => {
    $('sizeOut').textContent = $('size').value; $('outlineOut').textContent = $('outline').value; draw();
  }));

  // Reset
  $('reset').onclick = () => {
    $('topText').value = DEFAULTS.top; $('bottomText').value = DEFAULTS.bottom;
    $('size').value = DEFAULTS.size; $('outline').value = DEFAULTS.outline;
    $('fill').value = DEFAULTS.fill; $('stroke').value = DEFAULTS.stroke;
    $('sizeOut').textContent = DEFAULTS.size; $('outlineOut').textContent = DEFAULTS.outline;
    $('file').value = ''; applyPreset('Classic'); pickSample(0);
  };

  // Download (browser, Electron) or share sheet (Android app via Capacitor)
  async function saveNative(blob) {
    const P = window.Capacitor.Plugins;
    const dataUrl = await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
    const written = await P.Filesystem.writeFile({ path: 'meme-' + Date.now() + '.png', data: dataUrl.split(',')[1], directory: 'CACHE' });
    await P.Share.share({ title: 'My meme', url: written.uri });
  }
  $('download').onclick = () => {
    canvas.toBlob(blob => {
      const cap = window.Capacitor;
      if (cap && cap.isNativePlatform && cap.isNativePlatform()) { saveNative(blob).catch(e => alert('Could not save: ' + e.message)); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'meme.png';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, 'image/png');
  };

  applyPreset('Classic'); pickSample(0);
})();
