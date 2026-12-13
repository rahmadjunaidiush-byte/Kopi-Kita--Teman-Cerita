(() => {
  const welcomeText = "Selamat datang di Kopi Kita – Teman Cerita. Senang bertemu dengan Anda. Silakan nikmati kopi dan temukan cerita terbaik Anda bersama kami.";
  const stateKey = "kopi-kita-welcome-session-state";
  const muteKey = "kopi-kita-welcome-muted";
  const fallbackDelay = 4000;
  const speech = window.speechSynthesis;
  let welcomeState = null;
  let muted = false;
  let activeUtterance = null;
  let fallbackTimer;

  function readSetting(key) {
    try {
      const value = window.localStorage.getItem(key);
      if (value !== null) return value;
    } catch (error) {
      console.warn("Pengaturan suara sambutan tidak dapat dibaca dari penyimpanan lokal.", error);
    }

    try {
      return window.sessionStorage.getItem(key);
    } catch (error) {
      console.warn("Pengaturan suara sambutan tidak dapat dibaca dari penyimpanan sesi.", error);
      return null;
    }
  }

  function saveSetting(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      console.warn("Pengaturan suara sambutan tidak dapat disimpan secara permanen.", error);
    }

    try {
      window.sessionStorage.setItem(key, value);
    } catch (error) {
      console.warn("Pengaturan suara sambutan tidak dapat disimpan untuk sesi ini.", error);
    }
  }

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

  function createControls() {
    const controls = document.createElement("div");
    controls.className = "welcome-audio-controls";
    controls.setAttribute("aria-label", "Kontrol suara sambutan");
    controls.setAttribute("role", "group");

    const listenButton = document.createElement("button");
    listenButton.className = "welcome-audio-button welcome-audio-listen";
    listenButton.type = "button";
    listenButton.textContent = "Dengarkan Sambutan";
    listenButton.hidden = true;

    const muteButton = document.createElement("button");
    muteButton.className = "welcome-audio-button welcome-audio-mute";
    muteButton.type = "button";

    const status = document.createElement("span");
    status.className = "sr-only";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");

    controls.append(listenButton, muteButton, status);
    document.body.append(controls);

    return { listenButton, muteButton, status };
  }

  const { listenButton, muteButton, status } = createControls();

  function showListenButton(message) {
    listenButton.hidden = muted;
    if (message) status.textContent = message;
  }

  function updateMuteButton() {
    muteButton.textContent = muted ? "Aktifkan Suara" : "Matikan Suara";
    muteButton.setAttribute("aria-pressed", String(muted));
    muteButton.setAttribute("aria-label", muted ? "Aktifkan suara sambutan" : "Matikan suara sambutan");
    muteButton.classList.toggle("is-muted", muted);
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

  function showBlockedFallback() {
    if (muted || welcomeState === "played") return;
    showListenButton("Suara belum dapat diputar otomatis. Tekan tombol Dengarkan Sambutan.");
  }

  function speak() {
    const Utterance = window.SpeechSynthesisUtterance;
    if (muted || welcomeState === "played") return;
    if (!speech || typeof Utterance !== "function") {
      showListenButton("Browser ini belum menyediakan fitur suara sambutan.");
      return;
    }

    window.clearTimeout(fallbackTimer);
    let utterance;
    try {
      utterance = new Utterance(welcomeText);
    } catch (error) {
      console.warn("Browser tidak dapat membuat suara sambutan.", error);
      showBlockedFallback();
      return;
    }
    utterance.lang = "id-ID";
    utterance.rate = 0.92;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voice = getIndonesianVoice();
    if (voice) utterance.voice = voice;

    let started = false;
    utterance.onstart = () => {
      if (muted) {
        speech.cancel();
        return;
      }
      started = true;
      window.clearTimeout(fallbackTimer);
      setWelcomeState("played");
      listenButton.hidden = true;
      status.textContent = "Sambutan Kopi Kita sedang diputar.";
    };

    utterance.onend = () => {
      window.clearTimeout(fallbackTimer);
      activeUtterance = null;
    };

    utterance.onerror = (event) => {
      window.clearTimeout(fallbackTimer);
      activeUtterance = null;
      if (event.error === "canceled" || event.error === "interrupted" || muted) return;
      showBlockedFallback();
    };

    try {
      activeUtterance = utterance;
      speech.speak(utterance);
      fallbackTimer = window.setTimeout(() => {
        if (started || muted || welcomeState === "played") return;
        speech.cancel();
        activeUtterance = null;
        showBlockedFallback();
      }, fallbackDelay);
    } catch (error) {
      activeUtterance = null;
      console.warn("Suara sambutan tidak dapat diputar otomatis.", error);
      showBlockedFallback();
    }
  }

  listenButton.addEventListener("click", () => {
    if (muted) return;
    listenButton.hidden = true;
    status.textContent = "Mencoba memutar sambutan.";
    speak();
  });

  muteButton.addEventListener("click", () => {
    muted = !muted;
    saveSetting(muteKey, muted ? "true" : "false");
    updateMuteButton();

    if (muted) {
      window.clearTimeout(fallbackTimer);
      if (speech) speech.cancel();
      activeUtterance = null;
      listenButton.hidden = true;
      status.textContent = "Suara sambutan dimatikan.";
      return;
    }

    if (welcomeState !== "played") {
      showListenButton("Suara aktif. Tekan Dengarkan Sambutan untuk memutarnya.");
    } else {
      status.textContent = "Suara sambutan diaktifkan.";
    }
  });

  muted = readSetting(muteKey) === "true";
  welcomeState = readSessionSetting(stateKey);
  updateMuteButton();

  if (welcomeState === "played") return;
  if (welcomeState === "pending") {
    if (!muted) showListenButton("Tekan Dengarkan Sambutan untuk memutar suara sambutan.");
    return;
  }

  setWelcomeState("pending");
  if (muted) {
    status.textContent = "Suara sambutan dimatikan.";
    return;
  }

  window.setTimeout(speak, 900);
})();
