(() => {
  const welcomeText = "Selamat datang di Kopi Kita – Teman Cerita. Senang bertemu dengan Anda. Silakan nikmati kopi dan temukan cerita terbaik Anda bersama kami.";
  const stateKey = "kopi-kita-welcome-session-state-v2";
  const speech = window.speechSynthesis;
  let welcomeState = null;
  let attemptNumber = 0;
  let attemptStarted = false;
  let gestureRetryUsed = false;
  let retryReady = false;
  let automaticTimer;
  let retryTimer;

  function readSessionSetting(key) {
    try {
      return window.sessionStorage.getItem(key);
    } catch (error) {
      console.warn("Status suara sambutan tidak dapat dibaca untuk sesi ini.", error);
      return null;
    }
  }

  function saveSessionSetting(key, value) {
    try {
      window.sessionStorage.setItem(key, value);
    } catch (error) {
      console.warn("Status suara sambutan tidak dapat disimpan untuk sesi ini.", error);
    }
  }

  function setWelcomeState(value) {
    welcomeState = value;
    saveSessionSetting(stateKey, value);
  }

  function getIndonesianVoice() {
    if (!speech || typeof speech.getVoices !== "function") return null;
    let voices;
    try {
      voices = speech.getVoices();
    } catch (error) {
      console.warn("Daftar suara browser tidak dapat dibaca; suara bawaan browser akan digunakan.", error);
      return null;
    }
    const indonesianVoices = voices.filter((voice) => /^id(?:-|$)/i.test(voice.lang));
    const exactLocale = indonesianVoices.filter((voice) => /^id-ID$/i.test(voice.lang));
    return exactLocale.find((voice) => voice.localService) || exactLocale[0]
      || indonesianVoices.find((voice) => voice.localService) || indonesianVoices[0] || null;
  }

  function onFirstInteraction() {
    if (welcomeState === "played" || (attemptStarted && gestureRetryUsed && !retryReady)) return;
    if (!speech || typeof window.SpeechSynthesisUtterance !== "function") return;

    window.clearTimeout(automaticTimer);
    window.clearTimeout(retryTimer);
    attemptNumber += 1;
    gestureRetryUsed = true;
    retryReady = false;

    try {
      speech.cancel();
      if (typeof speech.resume === "function") speech.resume();
    } catch (error) {
      console.warn("Suara sambutan tidak dapat dilanjutkan setelah interaksi.", error);
    }

    speak();
  }

  function speak() {
    const Utterance = window.SpeechSynthesisUtterance;
    if (!speech || typeof Utterance !== "function") {
      console.warn("Browser ini belum menyediakan Text-to-Speech untuk suara sambutan.");
      return;
    }

    attemptStarted = true;
    retryReady = false;
    const currentAttempt = ++attemptNumber;
    let utterance;
    try {
      utterance = new Utterance(welcomeText);
    } catch (error) {
      console.warn("Browser tidak dapat membuat suara sambutan.", error);
      retryReady = true;
      return;
    }
    utterance.lang = "id-ID";
    utterance.rate = 0.92;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voice = getIndonesianVoice();
    if (voice) utterance.voice = voice;

    utterance.onstart = () => {
      if (currentAttempt !== attemptNumber) return;
      window.clearTimeout(retryTimer);
      setWelcomeState("played");
      document.removeEventListener("pointerdown", onFirstInteraction, true);
      document.removeEventListener("keydown", onFirstInteraction, true);
    };

    utterance.onerror = (event) => {
      if (currentAttempt !== attemptNumber || welcomeState === "played") return;
      console.warn(`Suara sambutan tidak dapat diputar: ${event.error}.`);
      retryReady = true;
    };

    try {
      speech.speak(utterance);
      retryTimer = window.setTimeout(() => {
        if (currentAttempt === attemptNumber && welcomeState !== "played") retryReady = true;
      }, 2500);
    } catch (error) {
      console.warn("Suara sambutan tidak dapat diputar otomatis.", error);
      retryReady = true;
    }
  }

  welcomeState = readSessionSetting(stateKey);

  if (welcomeState === "played") return;
  const alreadyPending = welcomeState === "pending";
  if (!alreadyPending) setWelcomeState("pending");
  document.addEventListener("pointerdown", onFirstInteraction, true);
  document.addEventListener("keydown", onFirstInteraction, true);
  if (!alreadyPending) automaticTimer = window.setTimeout(speak, 900);
})();
