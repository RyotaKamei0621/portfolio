'use strict';
const by = (id) => document.getElementById(id);

const detail = by('detail'),
  zoom = by('zoom'),
  stage = by('dbody'),
  bubble = by('questions'),
  widget = by('avatarWidget'),
  faceWrap = by('avatarFaceWrap'),
  faceImg = by('avatarFace');
// 研究の比較動画。手動で止めた場合は、画面外から戻っても停止状態を保つ。
const experiment = by('experiment'),
  run = by('runfilm');
let requestedPause = false,
  shown = true;
experiment.defaultMuted = true;
experiment.muted = true;
function filmUI() {
  const stop = !experiment.paused;
  run.innerHTML = stop ? '<span aria-hidden="true">Ⅱ</span>一時停止' : '<span aria-hidden="true">▶</span>再生';
  run.setAttribute('aria-label', '実験動画を' + (stop ? '一時停止' : '再生'));
}
function adjustFilm() {
  if (requestedPause || document.hidden || detail.open || zoom.open || !shown) {
    experiment.pause();
    filmUI();
    return;
  }
  const promise = experiment.play();
  if (promise) promise.catch(filmUI);
}
run.addEventListener('click', () => {
  if (experiment.paused) {
    requestedPause = false;
    shown = true;
  } else requestedPause = true;
  adjustFilm();
});
for (const type of ['play', 'pause', 'playing', 'loadedmetadata']) experiment.addEventListener(type, filmUI);
if ('IntersectionObserver' in window)
  new IntersectionObserver(
    ([e]) => {
      shown = e.isIntersecting;
      adjustFilm();
    },
    { rootMargin: '70px 0px' },
  ).observe(experiment);
document.addEventListener('visibilitychange', () => {
  adjustFilm();
  if (document.hidden) stopDemos();
});
adjustFilm();
// 表情4種類 × 視線5行5列。表示する画像だけを読み込む。
let curRow = 2,
  curCol = 2,
  eyeOpen = true,
  smiling = false;
function faceUrl(state, row, col) {
  return 'assets/avatar/' + state + 'r' + row + 'c' + col + '.webp';
}
function refreshFace() {
  const state = smiling ? (eyeOpen ? 'C' : 'D') : eyeOpen ? 'A' : 'B';
  const key = 'expression-' + state + 'r' + curRow + 'c' + curCol;
  if (faceImg.dataset.src !== key) {
    faceImg.dataset.src = key;
    faceImg.src = faceUrl(state, curRow, curCol);
  }
}
document.addEventListener(
  'mousemove',
  (e) => {
    const b = faceWrap.getBoundingClientRect(),
      dx = e.clientX - b.left - b.width / 2,
      dy = e.clientY - b.top - b.height / 2;
    const dir = (d) => Math.round((Math.max(-1, Math.min(1, d / 700)) + 1) * 2);
    curCol = dir(dx);
    curRow = dir(dy);
    let before = smiling;
    smiling = Math.hypot(dx, dy) < 150;
    if (eyeOpen || before !== smiling) refreshFace();
  },
  { passive: true },
);
function scheduleBlink() {
  setTimeout(
    () => {
      eyeOpen = false;
      refreshFace();
      setTimeout(() => {
        eyeOpen = true;
        refreshFace();
        scheduleBlink();
      }, 140);
    },
    3000 + Math.random() * 3000,
  );
}
scheduleBlink();
function showQuestions(open) {
  if (open) {
    const all = [...by('prompt-options').content.querySelectorAll('button')];
    const options = by('options');
    options.replaceChildren();
    for (let k = 0; k < 3; k++) {
      const idx = Math.floor(Math.random() * all.length);
      options.append(all.splice(idx, 1)[0].cloneNode(true));
    }
  }
  bubble.hidden = !open;
  faceWrap.setAttribute('aria-expanded', String(open));
  faceWrap.setAttribute('aria-label', open ? '質問を閉じる' : '質問を開く');
}
faceWrap.onclick = (ev) => {
  showQuestions(bubble.hidden);
  if (!bubble.hidden && ev.detail === 0) by('options').querySelector('button').focus({ preventScroll: true });
};
by('q-close').onclick = () => {
  showQuestions(false);
  faceWrap.focus({ preventScroll: true });
};
function stopDemos(except) {
  stage.querySelectorAll('video').forEach((v) => {
    if (v !== except) v.pause();
  });
}
// 開いた作品だけに再生操作と字幕を用意する。
function attachMedia() {
  for (const v of stage.querySelectorAll('video.demo')) {
    const first = v.parentNode.querySelector('.launch');
    v.controls = false;
    const ready = () => {
      v.controls = true;
      first.hidden = true;
    };
    first.onclick = () => {
      ready();
      stopDemos(v);
      v.play()
        .then(() => v.focus({ preventScroll: true }))
        .catch(() => {
          v.controls = true;
        });
    };
    v.addEventListener('play', () => {
      ready();
      stopDemos(v);
      experiment.pause();
    });
    v.addEventListener('ended', () => {
      first.hidden = false;
      v.controls = false;
    });
    v.addEventListener('error', () => {
      if (v.getAttribute('src')) {
        first.hidden = true;
        v.controls = true;
      }
    });
    const scene = v.dataset.scene;
    if (!scene) continue;
    if (window.VTTCue && v.addTextTrack) {
      const captions = v.addTextTrack('captions', '日本語', 'ja');
      for (const [begin, end, line] of utterances[scene]) {
        const cue = new VTTCue(begin, end, line);
        captions.addCue(cue);
      }
      captions.mode = 'hidden';
    }
    const jumps = [...v.closest('figure').querySelectorAll('.at')];
    function progress() {
      if (!v.isConnected || !detail.open) return;
      const i = jumps.findLastIndex((btn) => v.currentTime >= Number(btn.dataset.at) - 0.08);
      jumps.forEach((b, j) => {
        if (!v.paused && i === j) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
      if (scene === 'bridge') {
        const base = v.currentTime - 6.32;
        const within = base >= 0 && base <= 12.5;
        const fig = by('bridge-chart');
        if (!fig) return;
        fig.classList.toggle('now-playing', within);
        fig.style.setProperty('--head', base * 8 + '%');
        fig
          .querySelectorAll('.talk li')
          .forEach((li, j) =>
            li.classList.toggle(
              'heard',
              within && base >= [0.209, 5.091, 8.913][j] && base < [3.849, 7.635, 12.429][j],
            ),
          );
      }
    }
    for (const ev of ['playing', 'timeupdate', 'pause', 'seeked', 'ended']) v.addEventListener(ev, progress);
    for (const btn of jumps)
      btn.onclick = () => {
        ready();
        const to = Number(btn.dataset.at);
        stopDemos(v);
        if (v.readyState >= 1) v.currentTime = to;
        else {
          v.addEventListener(
            'loadedmetadata',
            () => {
              v.currentTime = to;
            },
            { once: true },
          );
          if (v.networkState === 0) v.load();
        }
        v.play().catch(() => {
          v.controls = true;
        });
        progress();
      };
  }
}
function view(k) {
  const t = by('t-' + k);
  if (!t) return;
  showQuestions(false);
  if (zoom.open) zoom.close();
  stopDemos();
  experiment.pause();
  stage.replaceChildren(t.content.cloneNode(true));
  attachMedia();
  detail.querySelector('.dbar p').textContent = t.dataset.label;
  detail.dataset.project = k;
  if (!detail.open) detail.showModal();
  detail.append(widget);
  detail.scrollTop = 0;
  by('x').focus({ preventScroll: true });
}
// 動画の拡大時も再生位置と一時停止の状態を引き継ぐ。
function enlargeFilm() {
  const fig = zoom.querySelector('figure');
  const movie = document.createElement('video'),
    frame = document.createElement('div');
  const title = document.createElement('figcaption');
  title.innerHTML =
    '<b>左からスイッチ押し・玉投げ・机拭き</b><br>上段は一人称視点、中段は三人称視点。下段は実験参加者の映像です。各組の左が運動実行（ME）、右が運動想起（MI）です。';
  movie.muted = true;
  movie.defaultMuted = true;
  movie.controls = false;
  movie.loop = true;
  movie.playsInline = true;
  movie.preload = 'auto';
  movie.setAttribute('aria-label', experiment.getAttribute('aria-label'));
  const start = experiment.currentTime;
  experiment.pause();
  movie.addEventListener(
    'loadedmetadata',
    () => {
      movie.currentTime = start;
      if (!requestedPause && zoom.open) movie.play().catch(() => {});
    },
    { once: true },
  );
  movie.poster = experiment.poster;
  movie.src = experiment.currentSrc || experiment.src;
  movie.id = 'largeExperiment';
  const controls = document.createElement('div'),
    toggle = document.createElement('button'),
    bar = document.createElement('input');
  controls.className = 'filmbar';
  toggle.type = 'button';
  toggle.id = 'largeControl';
  bar.type = 'range';
  bar.min = '0';
  bar.max = String(experiment.duration || 7.5);
  bar.step = '.01';
  bar.value = String(start);
  bar.setAttribute('aria-label', '実験動画の再生位置');
  function refresh() {
    toggle.textContent = movie.paused ? '▶ 再生' : 'Ⅱ 一時停止';
    toggle.setAttribute('aria-label', movie.paused ? '拡大した実験動画を再生' : '拡大した実験動画を一時停止');
  }
  function togglePlayback() {
    if (movie.paused) movie.play().catch(refresh);
    else movie.pause();
  }
  toggle.onclick = movie.onclick = togglePlayback;
  movie.addEventListener('pause', refresh);
  movie.addEventListener('play', refresh);
  refresh();
  movie.ontimeupdate = () => {
    if (!bar.matches(':active')) bar.value = String(movie.currentTime);
  };
  bar.oninput = () => {
    movie.currentTime = Number(bar.value);
  };
  controls.append(toggle, bar);
  frame.append(movie);
  fig.replaceChildren(controls, frame, title);
  zoom.setAttribute('aria-label', '実験動画を拡大');
  zoom.showModal();
  zoom.scrollTop = 0;
}
by('bigfilm').addEventListener('click', enlargeFilm);
function expand(btn) {
  zoom.setAttribute('aria-label', '図を拡大');
  const src = btn.closest('figure');
  const fig = zoom.querySelector('figure');
  const strip = document.createElement('div');
  for (const i of btn.querySelectorAll('img')) {
    const im = new Image();
    im.src = i.src;
    im.alt = i.alt;
    strip.append(im);
  }
  const cap = document.createElement('figcaption');
  cap.textContent = src.querySelector('figcaption').textContent;
  if (btn.matches('[data-zoom="1"]')) {
    const wide = document.createElement('span'),
      narrow = document.createElement('span');
    wide.className = 'pair-wide';
    narrow.className = 'pair-stacked';
    wide.textContent = cap.textContent;
    narrow.textContent = '上は電極の位置、下は解析対象の脳領域';
    cap.replaceChildren(wide, narrow);
  }
  fig.replaceChildren(strip, cap);
  stopDemos();
  experiment.pause();
  zoom.showModal();
  zoom.scrollTop = 0;
}
function gotoArea(id) {
  if (zoom.open) zoom.close();
  if (detail.open) detail.close();
  const el = document.querySelector(id);
  if (el)
    el.scrollIntoView({
      block: 'start',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
}
document.addEventListener('click', (e) => {
  const jump = e.target.closest('[data-jump]');
  if (!widget.contains(e.target)) showQuestions(false);
  if (jump) {
    e.preventDefault();
    const dst = by(jump.dataset.jump),
      head = detail.querySelector('.dbar');
    detail.scrollTop += dst.getBoundingClientRect().top - head.getBoundingClientRect().bottom - 18;
    dst.focus({ preventScroll: true });
    return;
  }
  const q = e.target.closest('[data-q]');
  if (q) {
    const id = q.dataset.q;
    showQuestions(false);
    if (id.startsWith('#')) gotoArea(id);
    else view(id);
    return;
  }
  const btn = e.target.closest('button[data-open]');
  if (btn) {
    view(btn.dataset.open);
    return;
  }
  const fig = e.target.closest('[data-zoom],[data-photo]');
  if (fig) expand(fig);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !bubble.hidden) {
    e.preventDefault();
    showQuestions(false);
    faceWrap.focus({ preventScroll: true });
  }
});
for (const d of [detail, zoom]) {
  d.onclick = (e) => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  };
}
by('x').onclick = by('endbutton').onclick = () => detail.close();
by('z-close').onclick = () => zoom.close();
detail.onclose = () => {
  if (detail.open) return;
  showQuestions(false);
  stopDemos();
  document.body.append(widget);
  for (const v of stage.querySelectorAll('video')) {
    v.removeAttribute('src');
    v.load();
  }
  stage.replaceChildren();
  delete detail.dataset.project;
  adjustFilm();
};
zoom.onclose = () => {
  if (zoom.open) return;
  const large = by('largeExperiment');
  if (large) {
    if (large.readyState >= 1) {
      requestedPause = large.paused;
      experiment.currentTime = large.currentTime;
    }
    large.pause();
  }
  zoom.querySelector('figure').replaceChildren();
  adjustFilm();
};
const items = [...document.querySelectorAll('.top nav a')];
function highlight() {
  const threshold = document.querySelector('.top').offsetHeight + 45;
  let active = 0;
  items.forEach((a, i) => {
    if (document.querySelector(a.hash).getBoundingClientRect().top <= threshold) active = i;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) active = items.length - 1;
  items.forEach((a, i) =>
    i === active ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'),
  );
}
addEventListener('scroll', highlight, { passive: true });
addEventListener('resize', highlight);
// 作品の詳細、および個々の場面への直接リンク。
function openFragment() {
  const match = location.hash.replace(/^#m-/, '#work-').match(/^#work-([a-z]+)(?:-(\d+))?$/);
  if (match && by('t-' + match[1])) {
    const card = document.querySelector('[data-card="' + match[1] + '"] .action');
    card.scrollIntoView({ block: 'center', behavior: 'instant' });
    card.focus({ preventScroll: true });
    view(match[1]);
    if (match[2])
      requestAnimationFrame(() => {
        const dst = by(match[1] + match[2]);
        if (dst)
          detail.scrollTop +=
            dst.getBoundingClientRect().top - detail.querySelector('.dbar').getBoundingClientRect().bottom - 18;
      });
  } else if (detail.open) {
    detail.close();
  }
}
addEventListener('hashchange', openFragment);
highlight();
document.fonts.ready.then(() => {
  if (/^#(?:work|m)-/.test(location.hash)) openFragment();
  highlight();
});
