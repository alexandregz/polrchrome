
try {
  var bgscript = chrome.runtime.connect();
  bgscript.onMessage.addListener(handle);
} catch (e) {}

function handle(m) {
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
      alert("URL xerada (fallou copiar automáticamente): " + m.shortURL);
    }
  })();
}

chrome.runtime.onMessage.addListener((m) => {
  if (m && m.shortURL) handle(m);
});
