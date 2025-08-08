document
  .getElementById("takeScreenshot")
  .addEventListener("click", async () => {
    chrome.runtime.sendMessage({ action: "takeScreenshot" });
  });

document
  .getElementById("startRecording")
  .addEventListener("click", async () => {
    await chrome.runtime.sendMessage({ action: "recordTab" });
  });

document
  .getElementById("startRecordingScreen")
  .addEventListener("click", async () => {
    await chrome.runtime.sendMessage({ action: "recordScreen" });
  });

document.getElementById("lastTwoMins").addEventListener("click", async () => {
  await chrome.runtime.sendMessage({ action: "instantReplay" });
});
