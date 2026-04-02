let speaking = false;
let currentUtterance = null;

function getRecognitionConstructor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function normalizeSpeechText(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function speak(text, onStart, onEnd) {
  if (!('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported');
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  currentUtterance = utterance;

  const voices = window.speechSynthesis.getVoices();
  const preferredVoices = voices.filter(
    (v) => v.lang.includes('hi') || v.lang.includes('en-IN') || v.name.includes('Google')
  );

  if (preferredVoices.length > 0) {
    utterance.voice = preferredVoices[0];
  }

  utterance.rate = 0.95;
  utterance.pitch = 1.15;
  utterance.volume = 1;

  utterance.onstart = () => {
    speaking = true;
    if (onStart) onStart();
  };

  utterance.onend = () => {
    speaking = false;
    currentUtterance = null;
    if (onEnd) onEnd();
  };

  utterance.onerror = () => {
    speaking = false;
    currentUtterance = null;
    if (onEnd) onEnd();
  };

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  speaking = false;
  currentUtterance = null;
}

export function isSpeaking() {
  return speaking;
}

export function isWakeWordSupported() {
  return Boolean(getRecognitionConstructor());
}

export function createWakeWordListener({
  wakeWord = 'hey my baby',
  onWakeWord,
  onCommand,
  onStateChange,
  onError
} = {}) {
  const RecognitionConstructor = getRecognitionConstructor();

  if (!RecognitionConstructor) {
    return {
      start() {
        if (onError) onError(new Error('Speech recognition is not supported in this browser.'));
      },
      stop() {},
      isRunning() {
        return false;
      }
    };
  }

  const recognition = new RecognitionConstructor();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-IN';

  let active = false;
  let waitingForCommand = false;
  let restartTimer = null;
  let commandTimer = null;

  const normalizedWakeWord = normalizeSpeechText(wakeWord);

  function clearTimers() {
    if (restartTimer) {
      window.clearTimeout(restartTimer);
      restartTimer = null;
    }

    if (commandTimer) {
      window.clearTimeout(commandTimer);
      commandTimer = null;
    }
  }

  function setState(state) {
    if (onStateChange) onStateChange(state);
  }

  function armForCommand() {
    waitingForCommand = true;
    setState('awake');

    if (commandTimer) {
      window.clearTimeout(commandTimer);
    }

    commandTimer = window.setTimeout(() => {
      waitingForCommand = false;
      if (active) {
        setState('listening');
      }
    }, 8000);
  }

  function handleCommand(transcript) {
    const cleanCommand = transcript.trim();
    if (!cleanCommand) return;

    waitingForCommand = false;
    if (commandTimer) {
      window.clearTimeout(commandTimer);
      commandTimer = null;
    }

    if (onCommand) onCommand(cleanCommand);
    if (active) {
      setState('listening');
    }
  }

  recognition.onstart = () => {
    setState(waitingForCommand ? 'awake' : 'listening');
  };

  recognition.onresult = (event) => {
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      if (!result.isFinal) continue;

      const transcript = result[0]?.transcript?.trim();
      if (!transcript) continue;

      const normalizedTranscript = normalizeSpeechText(transcript);

      if (waitingForCommand) {
        handleCommand(transcript);
        continue;
      }

      const wakeWordIndex = normalizedTranscript.indexOf(normalizedWakeWord);
      if (wakeWordIndex === -1) {
        continue;
      }

      if (onWakeWord) onWakeWord(transcript);

      const commandPart = normalizedTranscript
        .slice(wakeWordIndex + normalizedWakeWord.length)
        .trim();

      if (commandPart) {
        handleCommand(commandPart);
      } else {
        armForCommand();
      }
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'no-speech' || event.error === 'aborted') {
      return;
    }

    if (onError) {
      onError(new Error(event.error || 'Speech recognition failed.'));
    }
    setState('error');
  };

  recognition.onend = () => {
    if (!active) {
      setState('idle');
      return;
    }

    restartTimer = window.setTimeout(() => {
      try {
        recognition.start();
      } catch (error) {
        if (onError) onError(error);
        setState('error');
      }
    }, 300);
  };

  return {
    start() {
      if (active) return;
      active = true;
      waitingForCommand = false;
      clearTimers();
      setState('starting');

      try {
        recognition.start();
      } catch (error) {
        active = false;
        if (onError) onError(error);
        setState('error');
      }
    },
    stop() {
      if (!active) return;
      active = false;
      waitingForCommand = false;
      clearTimers();
      recognition.stop();
      setState('idle');
    },
    isRunning() {
      return active;
    }
  };
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}
