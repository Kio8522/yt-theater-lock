const toggle = document.getElementById('toggle');
const miniToggle = document.getElementById('miniToggle');

// Restore saved state
chrome.storage.local.get(['locked', 'miniHidden'], (data) => {
    toggle.checked = data.locked !== false;
    miniToggle.checked = data.miniHidden !== false;
});

function sendToTab(msg) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) chrome.tabs.sendMessage(tabs[0].id, msg);
    });
}

toggle.addEventListener('change', () => {
    const locked = toggle.checked;
    chrome.storage.local.set({ locked });
    sendToTab({ type: 'YT_THEATER_TOGGLE', locked });
});

miniToggle.addEventListener('change', () => {
    const miniHidden = miniToggle.checked;
    chrome.storage.local.set({ miniHidden });
    sendToTab({ type: 'YT_MINI_TOGGLE', miniHidden });
});
