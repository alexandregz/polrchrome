
var bgscript = chrome.runtime.connect();

bgscript.onMessage.addListener(async function(m) {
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
    console.error(e);
    alert("URL xerada (fallou copiar automáticamente): " + m.shortURL);
  }
});
