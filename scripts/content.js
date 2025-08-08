let timerSetInterval = null;
let seconds = 0;

const recordRequests = () => {
  polly = new Polly("Simple Example", {
    adapters: ["fetch"], // Hook into `fetch`
    persister: "local-storage", //    Read/write to/from local-storage
    logLevel: "info", // Log requests to console
  });
};

const clearCanvas = () => {
  let overlayContainer = document.getElementById("overlay");
  if (overlayContainer) overlayContainer.remove();
  recordedChunks = [];
};

const stopReplay = () => {
  clearCanvas();
  destroyPlayer();
};

const removeRecordingAnimation = () => {
  seconds = 0;
  const recordingSpan = document.getElementById("recorder");
  if (recordingSpan) recordingSpan.remove();
};

chrome.runtime.onMessage.addListener(async function (
  request,
  sender,
  sendResponse
) {
  if (request.action === "takeScreenshot") {
    clearCanvas();
    createCanvas(request.screenshotUrl);
  } else if (request.action === "recordTab") {
    clearCanvas();
    createRecordingAnimation();
    captureTab();
  } else if (request.action === "recordScreen") {
    clearCanvas();
    createRecordingAnimation();
    await captureDisplayMedia();
  } else if (request.action === "instantReplay") {
    clearInterval(timerSetInterval);
    stopRecording();
  }
  return true;
});

const createDiv = () => {
  const overlay = document.createElement("div");
  const replay = document.createElement("div");
  const close = document.createElement("button");
  overlay.className = "overlay";
  overlay.id = "overlay";
  replay.id = "replay";
  close.id = "close";
  overlay.appendChild(replay);
  overlay.appendChild(close);
  close.addEventListener("click", stopReplay);
  document.body.appendChild(overlay);
};

const createCanvas = (dataUrl) => {
  const overlay = document.createElement("div");
  const canvas = document.createElement("canvas");
  const close = document.createElement("button");
  overlay.className = "overlay";
  overlay.id = "overlay";
  canvas.id = "replay";
  close.id = "close";
  const ctx = canvas.getContext("2d");
  let img = new Image();
  img.src = dataUrl;
  img.onload = function () {
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.drawImage(img, 0, 0);
  };
  overlay.appendChild(canvas);
  overlay.appendChild(close);
  close.addEventListener("click", stopReplay);
  document.body.appendChild(overlay);
};

const createVideo = () => {
  const overlay = document.createElement("div");
  const replay = document.createElement("video");
  const close = document.createElement("button");
  replay.controls = true;
  overlay.className = "overlay";
  overlay.id = "overlay";
  replay.id = "replay";
  close.id = "close";
  overlay.appendChild(replay);
  overlay.appendChild(close);
  close.addEventListener("click", stopReplay);
  document.body.appendChild(overlay);
};

const createRecordingAnimation = () => {
  const recorder = document.createElement("div");
  const timer = document.createElement("div");
  const stop = document.createElement("div");
  const container = document.createElement("div");
  container.id = "timer-container";
  timer.textContent = "00:00";
  recorder.id = "recorder";
  timer.id = "timer";
  stop.id = "stop";
  stop.addEventListener("click", stopRecording);
  container.appendChild(stop);
  container.appendChild(timer);
  recorder.appendChild(container);
  document.body.appendChild(recorder);
};

function updateTime() {
  function pad(val) {
    return val.toString().padStart(2, "0");
  }
  seconds++;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  document.getElementById("timer").innerHTML = `${pad(mins)}:${pad(secs)}`;
}

const stopRecording = async () => {
  clearInterval(timerSetInterval);
  await stopCapturing();
  //await polly.stop();
  removeRecordingAnimation();
  if (tabRecord) {
    createDiv();
    replayTab();
  } else if (windowRecord) {
    createVideo();
    document.getElementById("replay").src = objectUrl;
  }
  tabRecord = false;
  windowRecord = false;
};
