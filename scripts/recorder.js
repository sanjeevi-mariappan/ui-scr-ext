let recordedChunks = [];
let tabRecord = false;
let windowRecord = false;
let stopFn;
let mediaRecorder;
let stream;
let player;
let objectUrl;


const clearRecordingStream = async () => {
  if (stream) {
    stream.getTracks().forEach((track) => {
      track.stop();
    });
    stream = null;
  }
};

const captureDisplayMedia = async () => {
  recordedChunks = [];
  windowRecord = true;
  stream = await navigator.mediaDevices.getDisplayMedia({
    video: true,
  });
  mediaRecorder = new MediaRecorder(stream, {
    mimeType: "video/webm",
  });
  mediaRecorder.start();
  mediaRecorder.onstart = (e) => {
    timerSetInterval = setInterval(updateTime, 1000);
  };
  mediaRecorder.ondataavailable = (e) => {
    recordedChunks.push(e.data);
  };
};

const stopCapturingDisplayMedia = async () => {
  return new Promise((resolve, reject) => {
    mediaRecorder.stop();
    clearRecordingStream();
    mediaRecorder.onstop = (e) => {
      let blob = new Blob(recordedChunks, {
        type: "video/webm",
      });
      const srcObjectUrl = URL.createObjectURL(blob);
      resolve(srcObjectUrl);
    };
  });
};

const captureTab = async () => {
  recordedChunks = [];
  tabRecord = true;
  stopFn = rrweb.record({
    emit(event) {
      recordedChunks.push(event);
    },
  });
  timerSetInterval = setInterval(updateTime, 1000);
};

const stopCapturing = async () => {
  if (tabRecord) {
    stopFn();
  } else if (windowRecord) {
    objectUrl = await stopCapturingDisplayMedia();
  }
};

const destroyPlayer = () => {};

const replayTab = async () => {
  player = new rrwebPlayer({
    target: document.getElementById("replay"),
    props: {
      events: recordedChunks,
      mouseTail: false,
    },
  });
};
