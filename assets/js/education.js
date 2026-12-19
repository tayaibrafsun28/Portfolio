/* Education: each card slides in from its own side (right column from the right,
           left column from the left) once it scrolls into view. The slide itself is CSS (.edu-fx);
           this script only adds "edu-ready" to <html> and "is-in" to each card. */
        (function () {
            var items = document.querySelectorAll('.edu-fx');
            var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!items.length || reduce || !('IntersectionObserver' in window)) return;

            document.documentElement.classList.add('edu-ready');

            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) {
                    if (!e.isIntersecting) return;
                    e.target.classList.add('is-in');
                    io.unobserve(e.target);
                });
            }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });

            items.forEach(function (el) { io.observe(el); });
        })();