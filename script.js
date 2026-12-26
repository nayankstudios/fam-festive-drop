
"use strict";

// ======================================
// CONFIGURATION
// ======================================

const CONFIG = {
  username: "nayankpatel@fam",
  typingSpeed: 85,
  totalPages: 6
};

// ======================================
// ELEMENTS
// ======================================

const pages = document.querySelectorAll(".page");

const progressFill = document.getElementById("progressFill");
const stepCount = document.getElementById("stepCount");
const stepLabel = document.getElementById("stepLabel");
const footerStep = document.getElementById("footerStep");

const usernameInput = document.getElementById("username");
const enterUsernameBtn = document.getElementById("enterUsernameBtn");
const usernameNextBtn = document.getElementById("usernameNextBtn");
const typingStatus = document.getElementById("typingStatus");

const openGiftBtn = document.getElementById("openGiftBtn");
const giftAudio = document.getElementById("giftAudio");
const audioStatus = document.getElementById("audioStatus");
const giftPlaybackStatus = document.getElementById("giftPlaybackStatus");
const equalizer = document.getElementById("equalizer");

// ======================================
// BUTTON SOUND EFFECTS
// ======================================

const buttonSoundProfiles = {
  yesBtn: {
    frequencies: [220, 330, 494],
    waveform: "sawtooth",
    bend: 1.45,
    gap: 0.07,
    duration: 0.12
  },
  enterUsernameBtn: {
    frequencies: [660, 440, 294],
    waveform: "square",
    bend: 0.78,
    gap: 0.08,
    duration: 0.13
  },
  usernameNextBtn: {
    frequencies: [880, 1175, 880],
    waveform: "triangle",
    bend: 1.12,
    gap: 0.09,
    duration: 0.08
  },
  acceptBtn: {
    frequencies: [196, 494, 330, 659],
    waveform: "sawtooth",
    bend: 1.3,
    gap: 0.06,
    duration: 0.1
  },
  celebrationNextBtn: {
    frequencies: [392, 587, 784, 1175],
    waveform: "sine",
    bend: 1.08,
    gap: 0.06,
    duration: 0.1
  },
  openGiftBtn: {
    frequencies: [330, 660, 990, 1320],
    waveform: "triangle",
    bend: 1.18,
    gap: 0.055,
    duration: 0.11
  },
  default: {
    frequencies: [280, 440, 350],
    waveform: "triangle",
    bend: 1.35,
    gap: 0.07,
    duration: 0.11
  }
};

let buttonAudioContext;

function playButtonSound(buttonId) {
  const AudioContextConstructor = window.AudioContext;
  if (!AudioContextConstructor) {
    console.error("Web Audio API is unavailable; button sound effects cannot play.");
    return;
  }

  if (!buttonAudioContext) {
    buttonAudioContext = new AudioContextConstructor();
  }

  if (buttonAudioContext.state === "suspended") {
    buttonAudioContext.resume().catch((error) => {
      console.error("Could not start button sound effects:", error);
    });
  }

  const profile = buttonSoundProfiles[buttonId] || buttonSoundProfiles.default;
  const startTime = buttonAudioContext.currentTime + 0.01;

  profile.frequencies.forEach((frequency, index) => {
    const noteStart = startTime + index * profile.gap;
    const noteEnd = noteStart + profile.duration;
    const oscillator = buttonAudioContext.createOscillator();
    const volume = buttonAudioContext.createGain();

    oscillator.type = profile.waveform;
    oscillator.frequency.setValueAtTime(frequency, noteStart);
    oscillator.frequency.exponentialRampToValueAtTime(
      frequency * profile.bend,
      noteEnd
    );

    volume.gain.setValueAtTime(0.0001, noteStart);
    volume.gain.exponentialRampToValueAtTime(0.055, noteStart + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.0001, noteEnd);

    oscillator.connect(volume);
    volume.connect(buttonAudioContext.destination);
    oscillator.start(noteStart);
    oscillator.stop(noteEnd + 0.01);
  });
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;

  const button = event.target.closest("button");
  if (button) {
    playButtonSound(button.id);
  }
});

// ======================================
// PAGE NAVIGATION
// ======================================

let currentPage = 1;

const stepNames = [
  "YOUR SURPRISE",
  "ACCOUNT CHECK",
  "REWARD DROP",
  "FESTIVE MODE",
  "FINAL UNWRAP",
  "MERRY CHRISTMAS"
];

function showPage(pageNumber) {
  if (pageNumber < 1 || pageNumber > CONFIG.totalPages) {
    return;
  }

  pages.forEach((page, index) => {
    page.classList.toggle("active", index === pageNumber - 1);
  });

  currentPage = pageNumber;

  const progress = (pageNumber / CONFIG.totalPages) * 100;
  const formattedStep = String(pageNumber).padStart(2, "0");
  const totalSteps = String(CONFIG.totalPages).padStart(2, "0");

  progressFill.style.width = `${progress}%`;
  stepCount.textContent = `${formattedStep} / ${totalSteps}`;
  footerStep.textContent = `${formattedStep} / ${totalSteps}`;
  stepLabel.textContent = stepNames[pageNumber - 1];

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// ======================================
// USERNAME TYPEWRITER
// ======================================

let typingStarted = false;

function typeUsername() {
  if (typingStarted) return;

  typingStarted = true;

  enterUsernameBtn.disabled = true;
  enterUsernameBtn.textContent = "Confirming...";

  usernameInput.value = "";
  typingStatus.textContent = "Confirming your username...";

  let index = 0;

  const interval = setInterval(() => {
    usernameInput.value += CONFIG.username.charAt(index);
    index++;

    if (index >= CONFIG.username.length) {
      clearInterval(interval);

      typingStatus.textContent = "✓ Username confirmed!";
      enterUsernameBtn.textContent = "✓ Confirmed";

      setTimeout(() => {
        usernameNextBtn.classList.remove("hidden");
      }, 450);
    }
  }, CONFIG.typingSpeed);
}

// ======================================
// BUTTON EVENTS
// ======================================

document.getElementById("yesBtn").addEventListener("click", () => {
  showPage(2);
});

enterUsernameBtn.addEventListener("click", typeUsername);

usernameNextBtn.addEventListener("click", () => {
  if (!typingStarted || usernameInput.value !== CONFIG.username) {
    return;
  }

  showPage(3);
});

document.getElementById("acceptBtn").addEventListener("click", () => {
  showPage(4);
});

document.getElementById("celebrationNextBtn").addEventListener("click", () => {
  showPage(5);
});

// ======================================
// GIFT AUDIO
// ======================================

function getGiftAudioErrorMessage(error) {
  if (error && error.name === "NotAllowedError") {
    return "Your browser blocked audio playback. Allow sound for this site and try again.";
  }

  if (error && error.name === "NotSupportedError") {
    if (location.protocol === "file:") {
      return "This browser could not load audio from the local file page. Open the site through a local web server, such as VS Code Live Server.";
    }

    return "Your browser could not play assets/gift.mp3. Check that MP3 audio is supported.";
  }

  if (!giftAudio.error) {
    return "Music playback failed. Check your browser's audio settings and try again.";
  }

  switch (giftAudio.error.code) {
    case MediaError.MEDIA_ERR_ABORTED:
      return "Audio loading was interrupted. Try opening the gift again.";
    case MediaError.MEDIA_ERR_NETWORK:
      return "Could not load assets/gift.mp3. Check that it is in the assets folder.";
    case MediaError.MEDIA_ERR_DECODE:
      return "The browser could not decode assets/gift.mp3. The file may be damaged.";
    case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
      if (location.protocol === "file:") {
        return "This browser could not load audio from the local file page. Open the site through a local web server, such as VS Code Live Server.";
      }

      return "The browser could not play assets/gift.mp3. Check MP3 compatibility.";
    default:
      return "Music playback failed. Check your browser's audio settings and try again.";
  }
}

openGiftBtn.addEventListener("click", async () => {
  openGiftBtn.disabled = true;
  openGiftBtn.textContent = "Unwrapping your gift...";
  giftPlaybackStatus.textContent = "";
  giftPlaybackStatus.hidden = true;

  try {
    giftAudio.loop = true;

    // Start playback from the user's button click.
    await giftAudio.play();

    showPage(6);

    if (audioStatus) {
      audioStatus.textContent = "Your Christmas music is playing";
    }
    giftPlaybackStatus.hidden = true;
    if (equalizer) {
      equalizer.classList.add("playing");
    }

  } catch (error) {
    console.error("Audio playback error:", error, {
      source: giftAudio.currentSrc,
      mediaErrorCode: giftAudio.error ? giftAudio.error.code : null
    });

    const message = getGiftAudioErrorMessage(error);
    if (audioStatus) {
      audioStatus.textContent = message;
    }
    giftPlaybackStatus.textContent = message;
    giftPlaybackStatus.hidden = false;
    if (equalizer) {
      equalizer.classList.remove("playing");
    }

    openGiftBtn.disabled = false;
    openGiftBtn.innerHTML =
      'Open my gift <span class="button-icon">↗</span>';
  }
});

// ======================================
// AUDIO STATUS
// ======================================

giftAudio.addEventListener("playing", () => {
  if (audioStatus) {
    audioStatus.textContent = "Your Christmas music is playing";
  }
  if (equalizer) {
    equalizer.classList.add("playing");
  }
});

giftAudio.addEventListener("pause", () => {
  if (audioStatus) {
    audioStatus.textContent = "Music paused";
  }
  if (equalizer) {
    equalizer.classList.remove("playing");
  }
});

giftAudio.addEventListener("error", () => {
  console.error("Could not load gift audio:", {
    source: giftAudio.currentSrc,
    mediaErrorCode: giftAudio.error ? giftAudio.error.code : null
  });

  const message = getGiftAudioErrorMessage();
  giftPlaybackStatus.textContent = message;
  giftPlaybackStatus.hidden = false;

  if (currentPage === 6) {
    if (audioStatus) {
      audioStatus.textContent = message;
    }
    if (equalizer) {
      equalizer.classList.remove("playing");
    }
  }
});

// ======================================
// CHRISTMAS SNOW ANIMATION
// ======================================

function createSnow() {
  const snowLayer = document.getElementById("snowLayer");
  const snowSymbols = ["❄", "✧", "·", "❅"];

  for (let i = 0; i < 30; i++) {
    const snowflake = document.createElement("span");

    snowflake.className = "snowflake";
    snowflake.textContent =
      snowSymbols[Math.floor(Math.random() * snowSymbols.length)];

    snowflake.style.left = `${Math.random() * 100}%`;
    snowflake.style.fontSize = `${7 + Math.random() * 10}px`;
    snowflake.style.animationDuration = `${8 + Math.random() * 12}s`;
    snowflake.style.animationDelay = `${Math.random() * 12}s`;

    snowLayer.appendChild(snowflake);
  }
}

// ======================================
// INITIALIZE
// ======================================

function initializeWebsite() {
  usernameInput.value = CONFIG.username;

  createSnow();
  showPage(1);
}

initializeWebsite();
