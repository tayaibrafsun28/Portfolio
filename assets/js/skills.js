/* Skills: tabs filter the cards, and the cards slide in row by row
           (row 1 from the left, row 2 from the right, row 3 from the left, ...).
           The animation plays when the grid first scrolls into view and again on every tab click. */
        (function () {
            var tabs = Array.prototype.slice.call(document.querySelectorAll('#skillTabs .skill-tab'));
            var cards = Array.prototype.slice.call(document.querySelectorAll('#skillGrid .skill-card'));
            var grid = document.getElementById('skillGrid');
            if (!tabs.length || !cards.length || !grid) return;

            var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            var canAnimate = !reduce && 'IntersectionObserver' in window;
            var io = null;

            /* Work out which cards share a row, then give each row a direction and a stagger */
            function play() {
                if (io) { io.disconnect(); io = null; }

                var visible = cards.filter(function (c) { return !c.hidden; });
                visible.forEach(function (c) {
                    c.classList.remove('fx-l', 'fx-r');
                    c.style.removeProperty('--fx-delay');
                });

                grid.dataset.fx = 'run';
                void grid.offsetWidth; /* restart the animations */

                var rows = [];
                var top = null;
                visible.forEach(function (c) {
                    var t = c.offsetTop;
                    if (top === null || Math.abs(t - top) > 4) { rows.push([]); top = t; }
                    rows[rows.length - 1].push(c);
                });

                rows.forEach(function (row, r) {
                    var fromLeft = r % 2 === 0;
                    row.forEach(function (c, i) {
                        /* In right-hand rows the card nearest the right edge goes first */
                        var order = fromLeft ? i : row.length - 1 - i;
                        c.style.setProperty('--fx-delay', (r * 120 + order * 70) + 'ms');
                        c.classList.add(fromLeft ? 'fx-l' : 'fx-r');
                    });
                });
            }

            function show(filter, replay) {
                tabs.forEach(function (t) {
                    t.setAttribute('aria-selected', String(t.dataset.filter === filter));
                });
                cards.forEach(function (c) {
                    c.hidden = c.dataset.cat.split(' ').indexOf(filter) === -1;
                });
                if (canAnimate && replay) play();
            }

            tabs.forEach(function (t) {
                t.addEventListener('click', function () { show(t.dataset.filter, true); });
            });

            show('core', false);

            if (canAnimate) {
                grid.dataset.fx = 'pre'; /* cards start hidden until the grid is on screen */
                io = new IntersectionObserver(function (entries) {
                    if (entries[0].isIntersecting) play();
                }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
                io.observe(grid);
            }
        })();