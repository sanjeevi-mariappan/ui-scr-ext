chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tab) {
    if(request.action==='takeScreenshot'){
      chrome.tabs.captureVisibleTab(null, { format: "png" }, (dataUrl) => {
        request['screenshotUrl'] = dataUrl;
        chrome.tabs.sendMessage(tab[0].id, request);
      });
    }
    chrome.tabs.sendMessage(tab[0].id, request);
  });
  sendResponse({ success: true });
});
