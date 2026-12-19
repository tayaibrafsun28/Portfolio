        (function () {
            /* The message shown for features that are not ready yet. Change the text here. */
            var UNDER_DEV = 'This Section is Still Under Development process';

            var body = document.body;
            var topbar = document.getElementById('topbar');
            var pill = document.getElementById('pill');
            var langBtn = document.getElementById('langBtn');
            var langList = document.getElementById('langList');
            var themeBtn = document.getElementById('themeBtn');
            var menuBtn = document.getElementById('menuBtn');
            var menu = document.getElementById('menu');
            var langItems = Array.prototype.slice.call(langList.querySelectorAll('[data-lang]'));
            var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
            var menuLinks = Array.prototype.slice.call(document.querySelectorAll('[data-mnav]'));
            var allLinks = navLinks.concat(menuLinks);
            var sections = navLinks
                .map(function (a) { var h = a.getAttribute('href'); return { h: h, s: document.querySelector(h) }; })
                .filter(function (o) { return o.s; });
            var desk = window.matchMedia('(min-width: 768px)');
            var current = null;
            var swapped = null;

            /* Language menu and hamburger menu: only one open at a time */
            function setLangOpen(open) {
                langList.dataset.open = String(open);
                langBtn.setAttribute('aria-expanded', String(open));
                if (open) setMenuOpen(false);
            }
            function setMenuOpen(open) {
                menu.dataset.open = String(open);
                menuBtn.dataset.open = String(open);
                menuBtn.setAttribute('aria-expanded', String(open));
                menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
                if (open) setLangOpen(false);
            }

            langBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                setLangOpen(langList.dataset.open !== 'true');
            });
            menuBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                setMenuOpen(menu.dataset.open !== 'true');
            });

            /* Theme button: not ready yet */
            themeBtn.addEventListener('click', function () {
                window.showToast(UNDER_DEV);
            });

            /* Language items: only English is ready, so it stays selected.
               Any other language closes the menu and shows the message. */
            langItems.forEach(function (b) {
                b.addEventListener('click', function () {
                    setLangOpen(false);
                    langBtn.focus();
                    if (b.dataset.lang !== 'en') window.showToast(UNDER_DEV);
                });
            });

            menuLinks.forEach(function (a) {
                a.addEventListener('click', function () { setMenuOpen(false); });
            });
            document.addEventListener('click', function (e) {
                if (!langList.contains(e.target)) setLangOpen(false);
                if (!menu.contains(e.target) && !menuBtn.contains(e.target)) setMenuOpen(false);
            });
            document.addEventListener('keydown', function (e) {
                if (e.key !== 'Escape') return;
                if (menu.dataset.open === 'true') { setMenuOpen(false); menuBtn.focus(); }
                if (langList.dataset.open === 'true') { setLangOpen(false); langBtn.focus(); }
            });

            /* From 768px: swap the full navbar for the glass pill after scrolling.
               Under 768px the top bar (with the hamburger) always stays. */
            function setScrolled() {
                var scrolled = window.scrollY > 80;
                body.dataset.scrolled = String(scrolled);
                var swap = scrolled && desk.matches;
                if (swap === swapped) return;
                swapped = swap;
                if (swap) {
                    setLangOpen(false);
                    setMenuOpen(false);
                    topbar.setAttribute('inert', '');
                    pill.removeAttribute('inert');
                } else {
                    pill.setAttribute('inert', '');
                    topbar.removeAttribute('inert');
                }
            }

            /* Highlight the link for the section currently in view (pill and mobile menu) */
            function setActive() {
                var line = window.innerHeight * 0.35;
                var activeHref = sections[0].h;
                sections.forEach(function (o) {
                    if (o.s.getBoundingClientRect().top <= line) activeHref = o.h;
                });
                if (activeHref === current) return;
                current = activeHref;
                allLinks.forEach(function (a) {
                    a.dataset.active = String(a.getAttribute('href') === activeHref);
                });
            }

            function update() {
                setScrolled();
                setActive();
                if (desk.matches) setMenuOpen(false);
            }

            window.addEventListener('scroll', update, { passive: true });
            window.addEventListener('resize', update);
            update();
        })();