
let __POLR_DEBUG__ = false;
try {
  chrome.storage.sync.get({ polrdebug: false }, ({ polrdebug }) => { __POLR_DEBUG__ = !!polrdebug; });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.polrdebug) __POLR_DEBUG__ = !!changes.polrdebug.newValue;
  });
} catch {}
function clog(){ if (__POLR_DEBUG__) try { console.log.apply(console, ["[polrchrome]"].concat(Array.from(arguments))); } catch(e){} }
clog("content script loaded");


/* gated logs */
try {
  var bgscript = chrome.runtime.connect();
  bgscript.onMessage.addListener(handleShortURL);
} catch (e) {
  clog("connect failed", e);
}

function handleShortURL(m) {
  clog("received shortURL:", m);
  (async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(m.shortURL);
      } else {
        var copyFrom = document.createElement("textarea");
        copyFrom.textContent = m.shortURL;
        var body = document.getElementsByTagName('body')[0];
        body.appendChild(copyFrom);
        copyFrom.select();
        document.execCommand('copy');
        body.removeChild(copyFrom);
      }
      alert("URL xerada: " + m.shortURL);
    } catch (e) {
      clog("clipboard error", e);
      alert("URL xerada (fallou copiar automáticamente): " + m.shortURL);
    }
  })();
}

// Also listen to direct messages
chrome.runtime.onMessage.addListener((m, sender, sendResponse) => {
  if (m && m.shortURL) {
    handleShortURL(m);
  }
});
