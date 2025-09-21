// Service worker (MV3) for polrchrome with robust Polr API autodetect
function log(){ try { console.log.apply(console, ["[polrchrome]"].concat(Array.from(arguments))); } catch(e){} }

function registerMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: "shortenpriv", title: "Generate private short URL", contexts: ["link"] });
    chrome.contextMenus.create({ id: "shortenpub", title: "Generate public short URL", contexts: ["link"] });
    chrome.contextMenus.create({ id: "customEndingPriv", title: "Generate private short URL with custom ending", contexts: ["link"] });
    chrome.contextMenus.create({ id: "customEndingPub", title: "Generate public short URL with custom ending", contexts: ["link"] });
  });
}
chrome.runtime.onInstalled.addListener(registerMenus);
chrome.runtime.onStartup.addListener(registerMenus);
registerMenus();

async function deliverShortURL(shortURL, tabId) {
  log("deliverShortURL", shortURL, tabId);
  if (tabId) {
    try {
      await chrome.tabs.sendMessage(tabId, { shortURL });
      return;
    } catch (e) {
      log("tabs.sendMessage failed; falling back to notification", e);
    }
  }
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon-32.png",
    title: "Polr",
    message: shortURL
  });
}

function computeApiBase(polrurl) {
  let base = (polrurl || "").replace(/\/+$/,"");
  if (/\/api(\/|$)/i.test(base)) {
    return base;
  }
  return base + "/api";
}

async function callPolr(apiBase, params) {
  const qs = params.toString();
  const attempts = [
    { url: apiBase + "?" + qs, opts: { method: "GET" }, label: "GET /api?..." },
    { url: apiBase.replace(/\/$/,"") + "/v2/action/shorten", opts: { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: qs }, label: "POST /api/v2/action/shorten" },
    { url: apiBase.replace(/\/$/,"") + "/v2/action/shorten?" + qs, opts: { method: "GET" }, label: "GET /api/v2/action/shorten?..." }
  ];

  for (let i=0; i<attempts.length; i++) {
    const a = attempts[i];
    try {
      log("attempt", i+1, a.label, a.url);
      const resp = await fetch(a.url, a.opts);
      const text = await resp.text();
      log("attempt", i+1, "status", resp.status, "body preview:", text.slice(0, 200));
      if (!resp.ok) continue;
      let json = null; try { json = JSON.parse(text); } catch {}
      const shortURL = (json && (json.shortlink || json.result || json.short_url)) ?
                        (json.shortlink || json.result || json.short_url) :
                        (/^https?:\/\//i.test(text.trim()) ? text.trim() : null);
      if (shortURL) return shortURL;
    } catch (e) {
      log("attempt", i+1, "error", e);
    }
  }
  throw new Error("All Polr API attempts failed (check URL/API path & version).");
}

function shortenURL({ isPublic, urlToShorten, custom_ending, tabId }) {
  log("shortenURL", { isPublic, urlToShorten, custom_ending, tabId });
  function setCurrentSettings(result) {
    const polrurl = (result.polrurl || "").replace(/\/+$/,"");
    const apikey = result.polrapikey || "";
    if (!polrurl || !apikey) {
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icons/icon-32.png",
        title: "Polr",
        message: "Polr URL or API key missing in options."
      });
      log("missing polrurl/apikey");
      return;
    }

    const params = new URLSearchParams();
    params.set("action", "shorten");
    params.set("key", apikey);
    params.set("url", urlToShorten);
    params.set("response_type", "json");
    if (custom_ending) params.set("custom_ending", custom_ending);
    params.set("is_secret", (!isPublic).toString());

    const apiBase = computeApiBase(polrurl);
    callPolr(apiBase, params)
      .then((shortURL) => deliverShortURL(shortURL, tabId))
      .catch((err) => {
        console.error("[polrchrome] fetch error", err);
        chrome.notifications.create({
          type: "basic",
          iconUrl: "icons/icon-32.png",
          title: "Polr",
          message: "Error creating short URL: " + err.message
        });
      });
  }
  chrome.storage.sync.get(["polrurl","polrapikey"], setCurrentSettings);
}

// Context menu flow
async function promptInPage(tabId, message) {
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId },
    func: (msg) => prompt(msg),
    args: [message]
  });
  return result;
}
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.linkUrl) return;
  switch (info.menuItemId) {
    case "shortenpriv":
      shortenURL({ isPublic: false, urlToShorten: info.linkUrl, tabId: tab?.id });
      break;
    case "shortenpub":
      shortenURL({ isPublic: true, urlToShorten: info.linkUrl, tabId: tab?.id });
      break;
    case "customEndingPriv": {
      const ending = tab?.id ? await promptInPage(tab.id, "Custom ending for private link (optional):") : null;
      shortenURL({ isPublic: false, urlToShorten: info.linkUrl, custom_ending: ending || undefined, tabId: tab?.id });
      break;
    }
    case "customEndingPub": {
      const ending = tab?.id ? await promptInPage(tab.id, "Custom ending for public link (optional):") : null;
      shortenURL({ isPublic: true, urlToShorten: info.linkUrl, custom_ending: ending || undefined, tabId: tab?.id });
      break;
    }
  }
});

// Popup flow
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === "shorten-from-popup") {
    shortenURL({ isPublic: msg.isPublic, urlToShorten: msg.url, custom_ending: msg.custom_ending, tabId: msg.tabId });
    sendResponse({ ok: true });
    return true;
  }
});
