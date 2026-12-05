// つあろぐ読み物 写真の置き方5案。各案ページは <html data-v="a..e"> で読み込む。
// 元ページの .phs（写真1枚ごとの全幅ブロック）を外し、シーン単位で組み直す。
// どの案も切り取り・回転なし（枠の縦横比=写真の縦横比）。
(function () {
  const V = document.documentElement.dataset.v;
  const fig = (p) => {
    const f = document.createElement('figure');
    f.className = 'xp ' + (p.ar < 1 ? 'is-p' : 'is-l');
    f.style.setProperty('--ar', p.ar);
    f.innerHTML = `<img src="${p.src}" alt="" loading="lazy" width="${p.w}" height="${p.h}">`;
    return f;
  };
  // 行の高さが揃う並び（justified）。maxH で行の高さに上限をかける。
  const row = (ps, maxH, cls) => {
    const r = document.createElement('div');
    r.className = 'xr ' + (cls || '');
    const sum = ps.reduce((a, p) => a + p.ar, 0);
    r.style.setProperty('--sum', sum);
    r.style.setProperty('--n', ps.length);
    r.style.setProperty('--h', maxH);
    ps.forEach((p) => { const f = fig(p); f.style.flex = `${p.ar} 1 0`; r.append(f); });
    return r;
  };
  const build = {
    // A 縦2枚で横長1枠：縦は2枚ずつ並べ、横は1枚で1枠。余った縦1枚は次の横と組む
    a(ps) {
      const out = document.createElement('div'); out.className = 'xa';
      const L = ps.filter((p) => p.ar >= 1), P = ps.filter((p) => p.ar < 1);
      while (P.length >= 2) out.append(row(P.splice(0, 2), 'var(--hA)'));
      if (P.length) out.append(row(L.length ? [P.shift(), L.shift()] : [P.shift()], 'var(--hA)'));
      L.forEach((l) => out.append(row([l], 'var(--hA)')));
      return out;
    },
    // B シーン1枚のコラージュ：最大2段・1段3枚まで。入りきらない分は「+N」で開く
    b(ps) {
      const out = document.createElement('div'); out.className = 'xb';
      // 段の枚数をそろえる（4枚=2+2、1枚だけの段を作らない）
      const rows = [];
      if (ps.length === 4) rows.push(ps.slice(0, 2), ps.slice(2));
      else { for (let i = 0; i < ps.length; i += 3) rows.push(ps.slice(i, i + 3)); }
      const last = rows[rows.length - 1];
      if (rows.length > 1 && last.length === 1) last.unshift(rows[rows.length - 2].pop());
      rows.forEach((r, i) => { const e = row(r, 'var(--hB)'); if (i >= 2) e.classList.add('more'); out.append(e); });
      if (rows.length > 2) {
        const n = rows.slice(2).flat().length;
        const b = document.createElement('button'); b.className = 'xmore'; b.textContent = `+${n}枚`;
        b.onclick = () => { out.classList.toggle('open'); b.textContent = out.classList.contains('open') ? '閉じる' : `+${n}枚`; };
        out.querySelectorAll('.xr')[1].append(b);
      }
      return out;
    },
    // C メイン1枚＋残りはカルーセル（スワイプ・矢印・サムネで送る）
    c(ps) {
      const out = document.createElement('div'); out.className = 'xc';
      let i = 0;
      const stage = document.createElement('div'); stage.className = 'stage';
      const track = document.createElement('div'); track.className = 'track';
      ps.forEach((p) => { const f = fig(p); track.append(f); });
      stage.append(track);
      out.append(stage);
      if (ps.length > 1) {
        const nav = document.createElement('div'); nav.className = 'cnav';
        nav.innerHTML = '<button class="prev" aria-label="前の写真">‹</button><span class="cnt"></span><button class="next" aria-label="次の写真">›</button>';
        const th = document.createElement('div'); th.className = 'thumbs';
        ps.forEach((p, k) => { const t = document.createElement('button'); t.style.setProperty('--ar', p.ar); t.innerHTML = `<img src="${p.src}" alt="">`; t.onclick = () => go(k); th.append(t); });
        const go = (k) => { i = Math.max(0, Math.min(ps.length - 1, k)); track.scrollTo({ left: track.children[i].offsetLeft - track.offsetLeft, behavior: 'smooth' }); mark(); };
        const mark = () => { nav.querySelector('.cnt').textContent = `${i + 1} / ${ps.length}`; [...th.children].forEach((t, k) => t.classList.toggle('on', k === i)); };
        track.addEventListener('scroll', () => { const k = Math.round(track.scrollLeft / track.clientWidth); if (k !== i) { i = k; mark(); } }, { passive: true });
        nav.querySelector('.prev').onclick = () => go(i - 1);
        nav.querySelector('.next').onclick = () => go(i + 1);
        out.append(nav, th); mark();
      }
      return out;
    },
    // D 小さく本文と並べる：写真は本文の横の細い列へ（縦は2列・横は列幅いっぱい）
    d(ps) {
      const out = document.createElement('div'); out.className = 'xd';
      const show = ps.slice(0, 4);
      show.forEach((p) => out.append(fig(p)));
      if (ps.length > 4) { const m = document.createElement('span'); m.className = 'xd-more'; m.textContent = `ほか${ps.length - 4}枚`; out.append(m); }
      return out;
    },
    // E 横×縦の組み合わせ：横1＋縦1を1段に。余りは縦3枚・横2枚で段にする
    e(ps) {
      const out = document.createElement('div'); out.className = 'xe';
      const L = ps.filter((p) => p.ar >= 1), P = ps.filter((p) => p.ar < 1);
      const gs = []; let k = 0;
      while (L.length && P.length) gs.push(k++ % 2 ? [P.shift(), L.shift()] : [L.shift(), P.shift()]);
      while (P.length) gs.push(P.splice(0, 3));
      while (L.length) gs.push(L.splice(0, 2));
      // 1枚だけ余った段は前の段に合流させる（ぽつんと1枚を出さない）
      if (gs.length > 1 && gs[gs.length - 1].length === 1) gs[gs.length - 2].push(gs.pop()[0]);
      gs.forEach((g) => out.append(row(g, 'var(--hE)', 'mix')));
      return out;
    },
  };
  document.querySelectorAll('article.scene').forEach((sc) => {
    const blocks = [...sc.querySelectorAll(':scope > .phs')];
    if (!blocks.length) return;
    const seen = new Set();
    const ps = [];
    blocks.forEach((b) => b.querySelectorAll('img').forEach((im) => {
      const src = im.getAttribute('src'); if (seen.has(src)) return; seen.add(src);
      const w = +im.getAttribute('width'), h = +im.getAttribute('height');
      ps.push({ src, w, h, ar: +(w / h).toFixed(4) });
    }));
    const el = build[V](ps);
    if (V === 'd') {
      const col = sc.querySelector('.pg .col');
      col.prepend(el); col.classList.add('has-xd');
    } else blocks[0].before(el);
    blocks.forEach((b) => b.remove());
    sc.classList.add('xs', 'n' + Math.min(ps.length, 5));
  });
})();
