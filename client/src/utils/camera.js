function getFaceDetector() {
  if (typeof window === 'undefined' || !('FaceDetector' in window)) {
    return null;
  }

  return new window.FaceDetector({ maxDetectedFaces: 1, fastMode: true });
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function analyzeFace(videoElement, face) {
  const { width: videoWidth, height: videoHeight } = videoElement;
  const { x, y, width, height } = face.boundingBox;

  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const distanceX = Math.abs(centerX - videoWidth / 2) / (videoWidth / 2 || 1);
  const distanceY = Math.abs(centerY - videoHeight / 2) / (videoHeight / 2 || 1);
  const centeredScore = 1 - clamp((distanceX + distanceY) / 2, 0, 1);
  const faceSize = width / (videoWidth || 1);

  const eyeContact = centeredScore > 0.72 ? 'yes' : centeredScore > 0.45 ? 'partial' : 'no';

  let visualMood = 'present';
  if (eyeContact === 'yes' && faceSize > 0.35) {
    visualMood = 'engaged';
  } else if (eyeContact !== 'no') {
    visualMood = 'attentive';
  } else if (faceSize < 0.2) {
    visualMood = 'quiet';
  } else {
    visualMood = 'shy';
  }

  return {
    faceVisible: true,
    eyeContact,
    visualMood,
    centeredScore: Number(centeredScore.toFixed(2))
  };
}

export function isCameraSupported() {
  return Boolean(
    typeof navigator !== 'undefined' &&
    navigator.mediaDevices &&
    navigator.mediaDevices.getUserMedia
  );
}

export function createCameraSession({ videoElement, onUpdate, onError }) {
  let stream = null;
  let active = false;
  let timer = null;
  let detector = null;

  async function detectFrame() {
    if (!active || !videoElement) return;

    if (!detector || videoElement.readyState < 2) {
      onUpdate?.({
        cameraActive: true,
        analysisSupported: false,
        faceVisible: null,
        eyeContact: 'unknown',
        visualMood: 'camera-on'
      });
      return;
    }

    try {
      const faces = await detector.detect(videoElement);

      if (!faces.length) {
        onUpdate?.({
          cameraActive: true,
          analysisSupported: true,
          faceVisible: false,
          eyeContact: 'no',
          visualMood: 'not-visible'
        });
        return;
      }

      onUpdate?.({
        cameraActive: true,
        analysisSupported: true,
        ...analyzeFace(videoElement, faces[0])
      });
    } catch (error) {
      onError?.(error);
    }
  }

  function clearTimer() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  return {
    async start() {
      if (active || !videoElement) return;

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 }
          },
          audio: false
        });

        active = true;
        detector = getFaceDetector();
        videoElement.srcObject = stream;
        videoElement.muted = true;
        videoElement.playsInline = true;
        await videoElement.play();

        onUpdate?.({
          cameraActive: true,
          analysisSupported: Boolean(detector),
          faceVisible: null,
          eyeContact: detector ? 'detecting' : 'unknown',
          visualMood: detector ? 'detecting' : 'camera-on'
        });

        timer = window.setInterval(detectFrame, 1800);
        detectFrame();
      } catch (error) {
        active = false;
        onError?.(error);
      }
    },
    stop() {
      active = false;
      clearTimer();

      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
        stream = null;
      }

      if (videoElement) {
        videoElement.pause();
        videoElement.srcObject = null;
      }

      onUpdate?.({
        cameraActive: false,
        analysisSupported: Boolean(detector),
        faceVisible: null,
        eyeContact: 'off',
        visualMood: 'camera-off'
      });
    },
    isRunning() {
      return active;
    }
  };
}
