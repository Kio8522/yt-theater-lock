(function () {
    let locked = true;

    // Listen for toggle from popup
    window.addEventListener('message', (e) => {
        if (e.data?.type === 'YT_THEATER_TOGGLE') {
            locked = e.data.locked;
            if (locked) enableTheater();
        }
    });

    function enableTheater() {
        const player = document.getElementById('movie_player');
        if (!player) return;

        if (typeof player.setTheaterMode === 'function') {
            player.setTheaterMode(true);
            return;
        }

        if (!document.querySelector('ytd-watch-flexy[theater]') &&
            !document.querySelector('ytd-watch-flexy[full-bleed-player]')) {
            document.dispatchEvent(new KeyboardEvent('keydown', {
                key: 't', keyCode: 84, bubbles: true
            }));
        }
    }

    function watchTheater() {
        const flexy = document.querySelector('ytd-watch-flexy');
        if (!flexy) return;

        new MutationObserver(() => {
            if (!locked) return;
            const inTheater = flexy.hasAttribute('theater') || flexy.hasAttribute('full-bleed-player');
            if (!inTheater && !flexy.hasAttribute('fullscreen')) {
                enableTheater();
            }
        }).observe(flexy, { attributes: true, attributeFilter: ['theater', 'full-bleed-player', 'fullscreen'] });
    }

    function waitFor(selector, cb, interval = 300) {
        const iv = setInterval(() => {
            const el = document.querySelector(selector);
            if (el) { clearInterval(iv); cb(el); }
        }, interval);
    }

    waitFor('ytd-watch-flexy', (flexy) => {
        setTimeout(() => {
            const inTheater = flexy.hasAttribute('theater') || flexy.hasAttribute('full-bleed-player');
            if (locked && !inTheater) enableTheater();
            watchTheater();
        }, 1500);
    });

    // SPA navigation
    let lastUrl = location.href;
    new MutationObserver(() => {
        if (location.href !== lastUrl) {
            lastUrl = location.href;
            setTimeout(() => {
                waitFor('ytd-watch-flexy', (flexy) => {
                    setTimeout(() => {
                        const inTheater = flexy.hasAttribute('theater') || flexy.hasAttribute('full-bleed-player');
                        if (locked && !inTheater) enableTheater();
                        watchTheater();
                    }, 1500);
                });
            }, 500);
        }
    }).observe(document.body, { childList: true, subtree: true });

    // Block 't' key and miniplayer button
    document.addEventListener('keydown', (e) => {
        if (!locked) return;
        if (e.key === 't' || e.key === 'T') e.stopImmediatePropagation();
    }, true);
})();
