
document.addEventListener("DOMContentLoaded", () => {
  const readButton = document.getElementById("voice-read");
  const pauseButton = document.getElementById("voice-pause");
  const stopButton = document.getElementById("voice-stop");
  const status = document.getElementById("voice-status");

  if (!("speechSynthesis" in window)) {
    status.textContent = "Tu navegador no admite la lectura automática.";
    readButton.disabled = true;
    return;
  }

  const synth = window.speechSynthesis;

  let fragments = [];
  let current = 0;
  let paused = false;
  let stopped = false;
  let timer = null;

  function selectVoice() {
    const voices = synth.getVoices();

    return (
      voices.find(v => v.lang === "es-AR" && /female|mujer|helena|paulina|sabina/i.test(v.name)) ||
      voices.find(v => v.lang.startsWith("es-") && /female|mujer|helena|paulina|sabina/i.test(v.name)) ||
      voices.find(v => v.lang === "es-AR") ||
      voices.find(v => v.lang.startsWith("es-")) ||
      null
    );
  }

  function prepareText() {
    const copy = document.getElementById("contenido").cloneNode(true);

    copy.querySelector(".voice-access")?.remove();
    copy.querySelectorAll("script, style, audio, button").forEach(el => el.remove());

    const text = copy.innerText.replace(/\s+/g, " ").trim();

    // Bloques más largos para reducir interrupciones.
    const sentences = text.split(/(?<=[.!?])\s+/);
    const blocks = [];
    let block = "";

    sentences.forEach(sentence => {
      if (!sentence.trim()) return;

      if ((block + " " + sentence).length > 650 && block) {
        blocks.push(block.trim());
        block = sentence;
      } else {
        block += (block ? " " : "") + sentence;
      }
    });

    if (block.trim()) blocks.push(block.trim());

    return blocks;
  }

  function speakNext() {
    if (stopped || paused) return;

    if (current >= fragments.length) {
      status.textContent = "Terminó la lectura.";
      readButton.disabled = false;
      return;
    }

    const speech = new SpeechSynthesisUtterance(fragments[current]);
    const voice = selectVoice();

    if (voice) {
      speech.voice = voice;
      speech.lang = voice.lang;
    } else {
      speech.lang = "es-AR";
    }

    speech.rate = 0.95;
    speech.pitch = 1.08;
    speech.volume = 1;

    speech.onend = () => {
      current++;

      if (!stopped && !paused) {
        timer = setTimeout(speakNext, 100);
      }
    };

    speech.onerror = () => {
      if (!stopped) {
        status.textContent = "Hubo un problema con la lectura.";
        readButton.disabled = false;
      }
    };

    synth.speak(speech);
  }

  readButton.addEventListener("click", () => {
    clearTimeout(timer);
    synth.cancel();

    fragments = prepareText();
    current = 0;
    paused = false;
    stopped = false;

    readButton.disabled = true;
    status.textContent = "Iniciando lectura…";

    speakNext();
  });

  pauseButton.addEventListener("click", () => {
    if (synth.speaking && !synth.paused) {
      paused = true;
      synth.pause();
      clearTimeout(timer);
      status.textContent = "Lectura pausada.";
    } else if (synth.paused) {
      paused = false;
      synth.resume();
      status.textContent = "Continuando la lectura.";
    }
  });

  stopButton.addEventListener("click", () => {
    stopped = true;
    paused = false;
    clearTimeout(timer);
    synth.cancel();
    current = 0;
    readButton.disabled = false;
    status.textContent = "Lectura detenida.";
  });
});
