
function sendShortenFromPopup(isPublic) {
  var customEl = document.getElementById('pff_custom_ending');
  var custom = customEl ? customEl.value : undefined;

  try {
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (!tabs || !tabs.length) { window.close(); return; }
      var tab = tabs[0];
      var url = tab.url;
      if (!url) { window.close(); return; }
      chrome.runtime.sendMessage({
        type: "shorten-from-popup",
        isPublic: isPublic,
        url: url,
        custom_ending: custom,
        tabId: tab.id
      }, function(resp) {
        window.close();
      });
    });
  } catch (e) { window.close(); }
}

document.addEventListener("click", function(e) {
  if (e.target.classList.contains("pff_gen_priv")) {
    sendShortenFromPopup(false);
  } else if (e.target.classList.contains("pff_gen_pub")) {
    sendShortenFromPopup(true);
  } else if (e.target.classList.contains("pff_settings")) {
    chrome.runtime.openOptionsPage();
    window.close();
  }
});
