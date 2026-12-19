        /* Contact form + copy-email button */
        (function () {
            /* Copy the email address */
            document.querySelectorAll('[data-copy]').forEach(function (b) {
                b.addEventListener('click', function () {
                    var text = b.dataset.copy;
                    var label = b.querySelector('span');
                    var old = label.textContent;

                    function done() {
                        label.textContent = 'Copied';
                        setTimeout(function () { label.textContent = old; }, 1800);
                    }
                    function fallback() {
                        var t = document.createElement('textarea');
                        t.value = text;
                        t.style.position = 'fixed';
                        t.style.opacity = '0';
                        document.body.appendChild(t);
                        t.select();
                        try { document.execCommand('copy'); done(); } catch (e) { }
                        document.body.removeChild(t);
                    }

                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(text).then(done, fallback);
                    } else {
                        fallback();
                    }
                });
            });

            /* The form */
            var form = document.getElementById('contactForm');
            if (!form) return;
            var statusEl = document.getElementById('cfStatus');
            var sendBtn = document.getElementById('cfSend');
            var TO = form.dataset.to;

            function say(msg, state) {
                statusEl.textContent = msg;
                statusEl.dataset.state = state || '';
            }

            form.addEventListener('submit', function (e) {
                e.preventDefault();

                var trap = form.querySelector('[name="_gotcha"]');
                if (trap && trap.value) return; /* a bot filled the hidden field */

                var name = document.getElementById('cfName').value.trim();
                var email = document.getElementById('cfEmail').value.trim();
                var subject = document.getElementById('cfSubject').value.trim() || 'Hello Tayaib';
                var message = document.getElementById('cfMessage').value.trim();
                var endpoint = (form.dataset.endpoint || '').trim();

                /* With a form service URL: send in the background */
                if (endpoint) {
                    sendBtn.disabled = true;
                    say('Sending...', '');
                    fetch(endpoint, {
                        method: 'POST',
                        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name: name, email: email, subject: subject, message: message })
                    }).then(function (r) {
                        if (!r.ok) throw new Error('bad response');
                        form.reset();
                        say('Thank you! Your message has been sent.', 'ok');
                    }).catch(function () {
                        say('Something went wrong. Please email me directly.', 'err');
                    }).then(function () {
                        sendBtn.disabled = false;
                    });
                    return;
                }

                /* Without one: open Gmail with the message ready to send */
                var body = message + '\n\n' + name + (email ? ' (' + email + ')' : '');
                var url = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(TO) +
                    '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
                window.open(url, '_blank', 'noopener');
                say('Gmail is opening with your message ready to send.', 'ok');
            });
        })();
    