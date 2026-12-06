/* ==========================================================
   Nguyễn Thiện Thanh — Portfolio interactions
   ========================================================== */

(function () {
    'use strict';

    const root = document.documentElement;
    root.classList.add('js');

    const store = {
        get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
        set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ } }
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Theme ---------- */
    const themeBtn = document.getElementById('theme-toggle');
    // dark is the default; light is opt-in
    themeBtn.addEventListener('click', () => {
        const toLight = root.getAttribute('data-theme') !== 'light';
        if (toLight) root.setAttribute('data-theme', 'light');
        else root.removeAttribute('data-theme');
        store.set('ntt-theme', toLight ? 'light' : 'dark');
    });

    /* ---------- Language ---------- */
    const langBtn = document.getElementById('lang-toggle');

    function setLang(lang) {
        root.setAttribute('data-lang', lang);
        root.lang = lang;
        store.set('ntt-lang', lang);
    }

    langBtn.addEventListener('click', () => {
        setLang(root.getAttribute('data-lang') === 'vi' ? 'en' : 'vi');
    });

    /* ---------- Header: scrolled state ---------- */
    const header = document.querySelector('.site-header');
    const onScroll = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
        // back at the hero: no section is "current"
        if (window.scrollY < 300) {
            document.querySelectorAll('.nav-link.is-active').forEach(l => l.classList.remove('is-active'));
        }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Back to top (logo + footer link) ---------- */
    document.querySelectorAll('a[href="#top"]').forEach(a => {
        a.addEventListener('click', e => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
            history.replaceState(null, '', location.pathname + location.search);
        });
    });

    /* ---------- Mobile menu ---------- */
    const menuBtn = document.getElementById('menu-toggle');
    const nav = document.getElementById('nav');

    function setMenu(open) {
        nav.classList.toggle('is-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
    }

    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

    /* ---------- Active nav link ---------- */
    const links = Array.from(document.querySelectorAll('.nav-link'));
    const sections = links
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const id = '#' + entry.target.id;
                links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === id));
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(s => sectionObserver.observe(s));
    }

    /* ---------- Reveal on scroll ---------- */
    const revealEls = document.querySelectorAll('.reveal');

    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach(el => el.classList.add('is-visible'));
    } else {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        // hero content must never wait on the observer
        requestAnimationFrame(() => {
            document.querySelectorAll('.hero .reveal').forEach(el => el.classList.add('is-visible'));
        });

        revealEls.forEach((el, i) => {
            // light stagger for siblings in the same row
            el.style.transitionDelay = `${(i % 4) * 60}ms`;
            revealObserver.observe(el);
        });
    }

    /* ---------- Count-up for key results ---------- */
    const counters = document.querySelectorAll('.count');

    function animateCount(el) {
        const to = parseFloat(el.dataset.to);
        const dec = parseInt(el.dataset.dec || '0', 10);
        const duration = 1400;
        const start = performance.now();

        function frame(now) {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = (to * eased).toFixed(dec);
            if (t < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
    }

    if (!reduceMotion && 'IntersectionObserver' in window) {
        const countObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                animateCount(entry.target);
                countObserver.unobserve(entry.target);
            });
        }, { threshold: 0.6 });
        counters.forEach(c => countObserver.observe(c));
    }
})();
