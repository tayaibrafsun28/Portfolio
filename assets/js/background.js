        /* 1) Drifting dots background: every <canvas data-stars> fills its section
              and only animates while it is on screen. */
        (function () {
            var canvases = document.querySelectorAll('canvas[data-stars]');
            if (!canvases.length) return;
            var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            var COLORS = ['243,234,216', '251,146,60']; // cream and orange (R,G,B); most dots use the first
            var DENSITY = 1 / 9000;                      // dots per square pixel (smaller = fewer dots)
            var SPEED = 1;                               // 0 = still, 2 = twice as fast
            var MAX_DPR = 2;

            canvases.forEach(function (cv) {
                var ctx = cv.getContext('2d');
                if (!ctx) return;
                var w = 0, h = 0, dots = [], raf = 0, last = 0;

                function make() {
                    var n = Math.max(30, Math.min(220, Math.round(w * h * DENSITY)));
                    dots = [];
                    for (var i = 0; i < n; i++) {
                        dots.push({
                            x: Math.random() * w,
                            y: Math.random() * h,
                            r: 0.5 + Math.random() * 1.3,
                            vx: (Math.random() - 0.5) * 6,
                            vy: -(2 + Math.random() * 8),
                            c: COLORS[Math.random() < 0.8 ? 0 : 1],
                            p: Math.random() * Math.PI * 2,
                            s: 0.4 + Math.random() * 1.2
                        });
                    }
                }

                function draw(t) {
                    ctx.clearRect(0, 0, w, h);
                    for (var i = 0; i < dots.length; i++) {
                        var d = dots[i];
                        var a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * d.s + d.p));
                        ctx.fillStyle = 'rgba(' + d.c + ',' + a.toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.arc(d.x, d.y, d.r, 0, 6.2832);
                        ctx.fill();
                    }
                }

                function frame(now) {
                    raf = requestAnimationFrame(frame);
                    var dt = Math.min((now - last) / 1000, 0.05);
                    last = now;
                    for (var i = 0; i < dots.length; i++) {
                        var d = dots[i];
                        d.x += d.vx * dt * SPEED;
                        d.y += d.vy * dt * SPEED;
                        if (d.y < -3) d.y = h + 3;
                        if (d.x < -3) d.x = w + 3; else if (d.x > w + 3) d.x = -3;
                    }
                    draw(now / 1000);
                }

                function start() { if (raf || reduce) return; last = performance.now(); raf = requestAnimationFrame(frame); }
                function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

                function size() {
                    var dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
                    var r = cv.getBoundingClientRect();
                    var nw = Math.round(r.width), nh = Math.round(r.height);
                    if (!nw || !nh || (nw === w && nh === h)) return;
                    w = nw; h = nh;
                    cv.width = Math.round(w * dpr);
                    cv.height = Math.round(h * dpr);
                    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                    make();
                    draw(0);
                }

                if ('ResizeObserver' in window) new ResizeObserver(size).observe(cv);
                else window.addEventListener('resize', size);

                if ('IntersectionObserver' in window) {
                    new IntersectionObserver(function (es) {
                        if (es[0].isIntersecting) start(); else stop();
                    }).observe(cv);
                } else { start(); }

                size();
            });
        })();

        /* 2) Dot cursor: follows the mouse smoothly, grows over links and buttons. Mouse devices only. */
        (function () {
            var el = document.getElementById('cursor');
            var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
            if (!el || !fine) return;

            var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            var FOLLOW = 0.22; // 1 = instant, smaller = more lag
            var hoverSel = 'a, button, [role="button"], summary, label, input, textarea, select';
            var x = 0, y = 0, tx = 0, ty = 0, started = false, raf = 0;

            function place() { el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; }

            function loop() {
                x += (tx - x) * FOLLOW;
                y += (ty - y) * FOLLOW;
                place();
                if (Math.abs(tx - x) > 0.1 || Math.abs(ty - y) > 0.1) raf = requestAnimationFrame(loop);
                else raf = 0;
            }

            window.addEventListener('mousemove', function (e) {
                tx = e.clientX; ty = e.clientY;
                if (!started) {
                    started = true;
                    x = tx; y = ty; place();
                    document.documentElement.classList.add('has-cursor');
                    el.dataset.on = 'true';
                }
                if (reduce) { x = tx; y = ty; place(); }
                else if (!raf) raf = requestAnimationFrame(loop);
                var t = e.target && e.target.closest ? e.target.closest(hoverSel) : null;
                el.dataset.hover = String(!!t);
            }, { passive: true });

            document.addEventListener('mousedown', function () { el.dataset.down = 'true'; });
            document.addEventListener('mouseup', function () { el.dataset.down = 'false'; });
            document.documentElement.addEventListener('mouseleave', function () { el.dataset.on = 'false'; });
            document.documentElement.addEventListener('mouseenter', function () { if (started) el.dataset.on = 'true'; });
        })();
    