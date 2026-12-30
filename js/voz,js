document.addEventListener("DOMContentLoaded", () => {
  const readButton = document.getElementById("voice-read");
  const pauseButton = document.getElementById("voice-pause");
  const stopButton = document.getElementById("voice-stop");
  const status = document.getElementById("voice-status");

  if (!("speechSynthesis" in window)) {
    status.textContent = "Tu navegador no admite la lectura automática.";
    readButton.disabled = true;
    pauseButton.disabled = true;
    stopButton.disabled = true;
    return;
  }

  const synth = window.speechSynthesis;

  function getPageText() {
    const copy = document.getElementById("contenido").cloneNode(true);

    copy.querySelector(".voice-access")?.remove();

    copy.querySelectorAll("script, style, audio, button").forEach(el => {
      el.remove();
    });

    return copy.innerText.replace(/\s+/g, " ").trim();
  }

  readButton.addEventListener("click", () => {
    synth.cancel();

    const text = getPageText();
    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = "es-AR";
    speech.rate = 0.95;
    speech.pitch = 1;

    speech.onstart = () => {
      status.textContent = "Leyendo el contenido de MACAMOR…";
    };

    speech.onend = () => {
      status.textContent = "Terminó la lectura.";
    };

    speech.onerror = () => {
      status.textContent = "No se pudo completar la lectura.";
    };

    synth.speak(speech);
  });

  pauseButton.addEventListener("click", () => {
    if (synth.speaking && !synth.paused) {
      synth.pause();
      status.textContent = "Lectura pausada.";
    } else if (synth.paused) {
      synth.resume();
      status.textContent = "Continuando la lectura.";
    }
  });

  stopButton.addEventListener("click", () => {
    synth.cancel();
    status.textContent = "Lectura detenida.";
  });
});
