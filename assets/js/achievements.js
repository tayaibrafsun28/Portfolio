        /* Achievements book */
        (function () {
            /* ===== EDIT THIS LIST =====
               sem = semester, title = award name, date = date of issue,
               gpa = semester GPA out of 4.00, img = photo in /assets */
            var AWARDS = [
                { sem: 'Spring 2024', title: "Dean's Award", date: '16 April 2025', gpa: '3.79', img: 'assets/Spring2024.webp' },
                { sem: 'Fall 2024', title: "Dean's Award", date: '14 October 2025', gpa: '3.79', img: 'assets/Fall2024.webp' },
                { sem: 'Spring 2025', title: "Dean's Award", date: '3 May 2026', gpa: '3.85', img: 'assets/Spring2025.webp' }
            ];
            var DURATION = 950;                        /* flip time in ms */
            var EASE = 'cubic-bezier(.33, 0, .2, 1)';  /* how the page speeds up and settles */

            var book = document.getElementById('book');
            if (!book || !AWARDS.length) return;

            var $ = function (id) { return document.getElementById(id); };
            var stage = $('awardBook'), spread = $('spread'), img = $('bkImg'), blur = $('bkBlur'), dotsBox = $('bkDots');
            var leaf = $('leaf'), leafFront = $('leafFront'), leafBack = $('leafBack');
            var castL = $('castL'), castR = $('castR');
            var pages = { left: $('pageLeft'), right: $('pageRight') };
            var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            var small = window.matchMedia('(max-width: 899px)');
            var canAnimate = typeof leaf.animate === 'function';
            var i = 0, busy = false;

            /* Load and decode every photo once up front, so a flip never waits for an image */
            var ready = AWARDS.map(function (a) {
                var im = new Image();
                im.src = a.img;
                return (im.decode ? im.decode() : Promise.resolve()).catch(function () { });
            });

            function pad(n) { return n < 10 ? '0' + n : String(n); }

            /* Fill one page (left or right) with award number n */
            function fillSide(side, n) {
                var a = AWARDS[n];
                if (side === 'left') {
                    img.style.display = '';
                    if (img.getAttribute('src') !== a.img) img.src = a.img;
                    img.alt = 'Tayaib Rafsun receiving the ' + a.title + ' for ' + a.sem;
                    blur.style.backgroundImage = 'url("' + a.img + '")';
                    $('bkNoL').textContent = '\u2013 ' + (n * 2 + 1) + ' \u2013';
                } else {
                    $('bkTop').textContent = 'Award No. ' + pad(n + 1);
                    $('bkSem').textContent = a.sem;
                    $('bkTitle').textContent = a.title;
                    $('bkDate').textContent = 'Issued ' + a.date;
                    $('bkGpa').textContent = a.gpa;
                    $('bkCount').textContent = (n + 1) + ' of ' + AWARDS.length;
                    $('bkNoR').textContent = '\u2013 ' + (n * 2 + 2) + ' \u2013';
                }
            }

            function setDots(n) {
                Array.prototype.forEach.call(dotsBox.children, function (d, k) {
                    d.setAttribute('aria-current', String(k === n));
                });
            }

            /* Copy a page into a leaf face (ids removed so nothing is duplicated) */
            function cloneInto(face, page) {
                var c = page.cloneNode(true);
                c.removeAttribute('id');
                c.removeAttribute('aria-live');
                Array.prototype.forEach.call(c.querySelectorAll('[id]'), function (el) { el.removeAttribute('id'); });
                Array.prototype.forEach.call(c.querySelectorAll('img'), function (im) { im.loading = 'eager'; });
                var old = face.querySelector('.page');
                if (old) face.removeChild(old);
                face.insertBefore(c, face.firstChild);
            }

            /* Turn the page. dir = 'next' (leaf lifts from the right) or 'prev' (from the left) */
            function turn(n, old, dir) {
                var start = dir === 'next' ? 'right' : 'left';   /* side the leaf lifts from */
                var land = dir === 'next' ? 'left' : 'right';    /* side the leaf lands on */

                cloneInto(leafFront, pages[start]);   /* old page on the front of the leaf */
                fillSide(start, n);                   /* new page appears underneath */
                fillSide(land, n);
                cloneInto(leafBack, pages[land]);     /* new page on the back of the leaf */
                fillSide(land, old);                  /* landing side keeps the old page until the leaf covers it */
                setDots(n);

                leaf.dataset.dir = dir;
                leaf.style.display = 'block';

                var shadeF = leafFront.querySelector('.leaf__shade');
                var shadeB = leafBack.querySelector('.leaf__shade');
                var castStart = start === 'right' ? castR : castL;
                var castLand = land === 'left' ? castL : castR;
                var anims = [];
                var finished = false;

                function finish() {
                    if (finished) return;
                    finished = true;
                    fillSide(land, n);                /* the leaf covers this side now: swap for real */
                    leaf.style.display = 'none';
                    anims.forEach(function (a) { a.cancel(); });
                    busy = false;
                }

                /* Two frames of warm-up: the browser paints the leaf before it starts to move */
                requestAnimationFrame(function () {
                    requestAnimationFrame(function () {
                        function opts(easing) { return { duration: DURATION, easing: easing, fill: 'both' }; }

                        var move = leaf.animate(
                            [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(' + (dir === 'next' ? -180 : 180) + 'deg)' }],
                            opts(EASE));

                        anims.push(
                            move,
                            shadeF.animate([{ opacity: 0 }, { opacity: 0.5, offset: 0.5 }, { opacity: 0.5 }], opts('linear')),
                            shadeB.animate([{ opacity: 0.5 }, { opacity: 0.5, offset: 0.5 }, { opacity: 0 }], opts('linear')),
                            castStart.animate([{ opacity: 0.6 }, { opacity: 0 }], opts('ease-out')),
                            castLand.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 0.55, offset: 0.88 }, { opacity: 0 }], opts('linear'))
                        );

                        move.onfinish = finish;
                        move.oncancel = finish;
                    });
                });

                setTimeout(finish, DURATION + 600);   /* safety net */
            }

            function go(n, dir) {
                n = (n + AWARDS.length) % AWARDS.length;
                if (n === i || busy) return;
                busy = true;
                var old = i;
                i = n;

                /* No flip on phones or with reduced motion: swap the content, with a soft slide on phones */
                if (reduce || small.matches || !canAnimate) {
                    fillSide('left', n);
                    fillSide('right', n);
                    setDots(n);
                    if (!reduce && spread.animate) {
                        spread.animate(
                            [{ opacity: 0, transform: 'translateX(' + (dir === 'next' ? '28px' : '-28px') + ')' },
                            { opacity: 1, transform: 'translateX(0)' }],
                            { duration: 400, easing: 'cubic-bezier(.22, 1, .36, 1)' });
                    }
                    busy = false;
                    return;
                }

                /* Start once the next photo is decoded (or after 0.7 s at most) */
                Promise.race([ready[n], new Promise(function (r) { setTimeout(r, 700); })]).then(function () {
                    turn(n, old, dir);
                });
            }

            /* Dots */
            AWARDS.forEach(function (a, k) {
                var d = document.createElement('button');
                d.type = 'button';
                d.className = 'book-dot';
                d.setAttribute('role', 'tab');
                d.setAttribute('aria-label', a.sem + ' ' + a.title);
                d.addEventListener('click', function () { go(k, k > i ? 'next' : 'prev'); });
                dotsBox.appendChild(d);
            });

            $('bkPrev').addEventListener('click', function () { go(i - 1, 'prev'); });
            $('bkNext').addEventListener('click', function () { go(i + 1, 'next'); });

            /* Arrow keys while the book is focused or hovered */
            var hover = false;
            stage.addEventListener('mouseenter', function () { hover = true; });
            stage.addEventListener('mouseleave', function () { hover = false; });
            document.addEventListener('keydown', function (e) {
                if (!hover && !stage.contains(document.activeElement)) return;
                if (e.key === 'ArrowLeft') go(i - 1, 'prev');
                if (e.key === 'ArrowRight') go(i + 1, 'next');
            });

            /* Swipe on touch screens */
            var sx = null;
            stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
            stage.addEventListener('touchend', function (e) {
                if (sx === null) return;
                var dx = e.changedTouches[0].clientX - sx;
                if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1, dx < 0 ? 'next' : 'prev');
                sx = null;
            }, { passive: true });

            fillSide('left', 0);
            fillSide('right', 0);
            setDots(0);
        })();
    