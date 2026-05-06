// Hide theater + miniplayer buttons
const style = document.createElement('style');
style.textContent = `
    .ytp-button.ytp-size-button,
    .ytp-button.ytp-miniplayer-button { display: none !important; }
`;
(document.head || document.documentElement).appendChild(style);

// Inject into page context
const script = document.createElement('script');
script.src = chrome.runtime.getURL('inject.js');
script.onload = () => script.remove();
(document.head || document.documentElement).appendChild(script);

function updateStyles(locked, miniHidden) {
    const hide = [];
    if (locked) hide.push('.ytp-button.ytp-size-button');
    if (miniHidden) hide.push('.ytp-button.ytp-miniplayer-button');
    style.textContent = hide.length ? `${hide.join(', ')} { display: none !important; }` : '';
}

let state = { locked: true, miniHidden: true };

// Relay messages from popup → page context
chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'YT_THEATER_TOGGLE') {
        state.locked = msg.locked;
        window.postMessage(msg, '*');
        updateStyles(state.locked, state.miniHidden);
    }
    if (msg.type === 'YT_MINI_TOGGLE') {
        state.miniHidden = msg.miniHidden;
        updateStyles(state.locked, state.miniHidden);
    }
});
