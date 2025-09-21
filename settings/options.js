
function saveOptions(e) {
  e.preventDefault();
  if (document.querySelector("#polrurl") && document.querySelector("#apikey")) {
    const polrurl = document.querySelector("#polrurl").value;
    const polrapikey = document.querySelector("#apikey").value;
    const polrdebug = document.querySelector("#polrdebug") ? document.querySelector("#polrdebug").checked : false;
    chrome.storage.sync.set({
      polrurl: polrurl,
      polrapikey: polrapikey,
      polrdebug: polrdebug
    });
  }
}

function restoreOptions() {
  function setCurrentSettings(result) {
    document.querySelector("#polrurl").value = result.polrurl || "";
    document.querySelector("#apikey").value = result.polrapikey || "";
    if (document.querySelector("#polrdebug")) {
      document.querySelector("#polrdebug").checked = !!result.polrdebug;
    }
  }

  function onError(error) {
    console.log(`Error: ${error}`);
  }

  chrome.storage.sync.get(["polrurl","polrapikey","polrdebug"], setCurrentSettings);
}

document.addEventListener("DOMContentLoaded", restoreOptions);
document.querySelector("form").addEventListener("submit", saveOptions); 
