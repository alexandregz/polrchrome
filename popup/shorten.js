
document.addEventListener("click", async function(e) {
  if (e.target.classList.contains("pff_gen_priv") || e.target.classList.contains("pff_gen_pub")) {
    const isPublic = e.target.classList.contains("pff_gen_pub");
    const custom = document.getElementById('pff_custom_ending')?.value || undefined;

    // Get active tab (needs "tabs" permission)
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs && tabs[0];
    const url = tab?.url;
    const tabId = tab?.id;

    if (!url) {
      console.warn("[polrchrome] no active tab url available");
      window.close();
      return;
    }

    // Ask SW to shorten
    await chrome.runtime.sendMessage({
      type: "shorten-from-popup",
      isPublic,
      url,
      custom_ending: custom,
      tabId
    });

    window.close();
  } else if (e.target.classList.contains("pff_settings")) {
    chrome.runtime.openOptionsPage();
    window.close();
  }
});
