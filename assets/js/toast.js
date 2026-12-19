
        /* Shared pop-up message. Used by the project buttons, the theme button and the language menu.
           Call it with: window.showToast('your text') */
        (function () {
            var toast = document.getElementById('projToast');
            var timer = 0;

            window.showToast = function (msg) {
                if (!toast) return;
                toast.textContent = msg;
                toast.dataset.show = 'true';
                clearTimeout(timer);
                timer = setTimeout(function () { toast.dataset.show = 'false'; }, 2600);
            };
        })();
