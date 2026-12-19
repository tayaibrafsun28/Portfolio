        /* Projects:
           1) Wires each project's buttons from its data-live / data-repo attributes.
              No live link: clicking Live site or the mockup shows a short message instead.
              No repo link: the GitHub button is hidden.
           2) On desktop the heading stays pinned and the projects swap beneath it as you scroll. */
        (function () {
            var NO_PREVIEW = 'No preview available at this moment';

            function showToast(msg) {
                if (window.showToast) window.showToast(msg);
            }

            /* Adds https:// if you forget it, so the link never becomes a broken relative path */
            function clean(url) {
                url = (url || '').trim();
                if (!url) return '';
                return /^https?:\/\//i.test(url) ? url : 'https://' + url;
            }

            document.querySelectorAll('.proj-panel').forEach(function (panel) {
                var live = clean(panel.dataset.live);
                var repo = clean(panel.dataset.repo);

                /* Live site button + the View mockup link */
                panel.querySelectorAll('[data-live-link]').forEach(function (a) {
                    if (live) {
                        a.href = live;
                        a.target = '_blank';
                        a.rel = 'noopener';
                    } else {
                        a.removeAttribute('href');
                        a.setAttribute('role', 'button');
                        a.setAttribute('tabindex', '0');
                        a.addEventListener('click', function (e) { e.preventDefault(); showToast(NO_PREVIEW); });
                        a.addEventListener('keydown', function (e) {
                            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showToast(NO_PREVIEW); }
                        });
                    }
                });

                /* GitHub button */
                panel.querySelectorAll('[data-repo-link]').forEach(function (a) {
                    if (repo) {
                        a.href = repo;
                        a.target = '_blank';
                        a.rel = 'noopener';
                    } else {
                        a.style.display = 'none';
                    }
                });
            });

            /* Pinned stage on desktop */
            var track = document.getElementById('projects');
            if (!track) return;
            var panels = Array.prototype.slice.call(track.querySelectorAll('.proj-panel'));
            if (panels.length < 2) return;

            var mq = window.matchMedia('(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)');
            var ticking = false;

            function clamp(v) { return Math.min(1, Math.max(0, v)); }
            function ease(v) { return v * v * (3 - 2 * v); }

            function reset() {
                panels.forEach(function (p) {
                    p.style.transform = '';
                    p.style.opacity = '';
                    p.style.pointerEvents = '';
                });
            }

            function update() {
                ticking = false;
                if (!mq.matches) { reset(); return; }

                var vh = window.innerHeight;
                var t = Math.min(panels.length - 1, Math.max(0, -track.getBoundingClientRect().top / vh));

                panels.forEach(function (p, i) {
                    var enter = i === 0 ? 1 : ease(clamp(t - (i - 1)));
                    var leave = clamp(t - i);
                    p.style.transform = 'translate3d(0,' + ((1 - enter) * 100).toFixed(2) + '%,0) scale(' + (1 - leave * 0.06).toFixed(4) + ')';
                    p.style.opacity = (1 - clamp(leave * 1.6)).toFixed(3);
                    p.style.pointerEvents = (enter > 0.5 && leave < 0.5) ? 'auto' : 'none';
                });
            }

            function request() {
                if (!ticking) { ticking = true; requestAnimationFrame(update); }
            }

            window.addEventListener('scroll', request, { passive: true });
            window.addEventListener('resize', request);
            if (mq.addEventListener) mq.addEventListener('change', request);
            update();
        })();
    