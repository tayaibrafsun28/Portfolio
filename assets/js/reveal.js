 /* Scroll reveal: fade elements in once as they enter the screen */
        (function () {
            var items = document.querySelectorAll('.reveal');
            var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!items.length || reduce || !('IntersectionObserver' in window)) return;

            document.documentElement.classList.add('reveal-ready');

            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) {
                    if (!e.isIntersecting) return;
                    e.target.classList.add('is-visible');
                    io.unobserve(e.target);
                });
            }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

            items.forEach(function (el) { io.observe(el); });
        })();