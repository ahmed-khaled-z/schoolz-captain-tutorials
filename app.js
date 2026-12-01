(() => {
  const eps = [...document.querySelectorAll('.ep')];
  const links = [...document.querySelectorAll('.route a')];
  const toast = document.getElementById('toast');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let toastTimer;

  const say = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  };

  const titleOf = (ep) => ep.querySelector('h2').textContent.replace(/^الحلقة \d+:\s*/, '');
  const numOf = (ep) => Number(ep.id.slice(3));

  /* current episode: the one nearest the top of the viewport */
  const setCurrent = (id) => {
    eps.forEach((ep) => ep.classList.toggle('is-current', ep.id === id));
    links.forEach((a) => {
      const on = a.dataset.ep === id;
      if (on) {
        a.setAttribute('aria-current', 'true');
        const box = a.closest('ol');
        if (box && box.scrollWidth > box.clientWidth && box.scrollHeight <= box.clientHeight + 1) {
          const left = a.offsetLeft - box.offsetLeft - box.clientWidth / 2 + a.offsetWidth / 2;
          box.scrollTo({ left, behavior: reduce.matches ? 'auto' : 'smooth' });
        }
      } else a.removeAttribute('aria-current');
    });
  };
  if ('IntersectionObserver' in window) {
    const seen = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target.id, e.intersectionRatio));
      let best = null, bestRatio = 0;
      seen.forEach((r, id) => { if (r > bestRatio) { best = id; bestRatio = r; } });
      if (best) setCurrent(best);
    }, { threshold: [0, .25, .5, .75, 1], rootMargin: '-15% 0px -35% 0px' });
    eps.forEach((ep) => io.observe(ep));
  }

  /* deep links: scroll to and focus the episode */
  const goHash = () => {
    const ep = location.hash && document.querySelector(location.hash);
    if (!ep || !ep.classList.contains('ep')) return;
    ep.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'auto' : 'smooth' });
    ep.focus({ preventScroll: true });
    setCurrent(ep.id);
  };
  addEventListener('hashchange', goHash);
  if (location.hash) addEventListener('load', goHash);

  /* picking from the by-name list closes it */
  document.querySelector('.all')?.addEventListener('click', (e) => {
    if (e.target.closest('a')) e.currentTarget.open = false;
  });

  /* one video at a time */
  document.addEventListener('play', (e) => {
    if (!(e.target instanceof HTMLVideoElement)) return;
    document.querySelectorAll('video').forEach((v) => { if (v !== e.target) v.pause(); });
    document.querySelectorAll('.next').forEach((n) => { n.textContent = ''; });
    setCurrent(e.target.closest('.ep').id);
  }, true);

  /* when an episode ends, offer the next one */
  document.addEventListener('ended', (e) => {
    const ep = e.target.closest('.ep');
    if (!ep) return;
    const box = ep.querySelector('.next');
    const nextEp = eps[eps.indexOf(ep) + 1];
    box.textContent = '';
    const p = document.createElement('p');
    if (!nextEp) {
      p.textContent = 'خلّصت كل الحلقات يا كابتن. بالتوفيق في رحلاتك.';
      box.append(p);
      return;
    }
    p.textContent = `الحلقة الجاية: ${titleOf(nextEp)}`;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn-next';
    b.textContent = `شغّل الحلقة ${numOf(nextEp)}`;
    b.addEventListener('click', () => {
      history.replaceState(null, '', `#${nextEp.id}`);
      goHash();
      const v = nextEp.querySelector('video');
      v.play().catch(() => {});
    });
    box.append(p, b);
  }, true);

  /* share / copy link */
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-share]');
    if (!btn) return;
    const ep = btn.closest('.ep');
    const url = new URL(`#${ep.id}`, location.href.split('#')[0]).href;
    const title = `الحلقة ${numOf(ep)}: ${titleOf(ep)}`;
    if (navigator.share) {
      try { await navigator.share({ title, text: `${title} — تعلّم تطبيق الكابتن`, url }); return; }
      catch (err) { if (err.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      say('تم نسخ الرابط');
    } catch {
      const t = document.createElement('textarea');
      t.value = url; t.setAttribute('readonly', '');
      t.style.cssText = 'position:fixed;opacity:0';
      document.body.append(t); t.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch {}
      t.remove();
      say(ok ? 'تم نسخ الرابط' : url);
    }
  });
})();
