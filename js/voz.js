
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

  let fragments = [];
  let current = 0;
  let paused = false;
  let stopped = false;
  let timer = null;
  let sessionStarted = false;

  const paragraphs = [
    "Hola, soy Valentina. Un emprendimiento también cuenta una historia.",

    "Soy Valentina Liendaf, vivo en Choele Choel y MACAMOR es una parte muy especial de mi camino.",

    "Llevo adelante este emprendimiento con la misma dedicación con la que acompaño mis estudios docentes.",

    "Admiro profundamente a quienes luchan por sus sueños. Me gusta ir al gimnasio y caminar por la naturaleza, porque disfruto de los desafíos y de ponerle entusiasmo a lo que hago.",

    "Pero cuando preparo algo rico, toda mi atención está ahí. Pongo el cien por ciento de mi compromiso en cada elaboración.",

    "Quiero que quien elija mis productos se lleve mucho más que algo dulce: un poquito de quién soy, de mis ganas y de mi manera de hacer las cosas.",

    "A veces, cada preparación también lleva un pequeño dibujo hecho a mano: un detalle sencillo y personal que forma parte de mi manera de crear.",

    "Con cariño, Valentina.",

    "En MACAMOR vas a encontrar budines, pan dulce, sándwiches de miga, torres de fiambre y combos.",

    "Todos nuestros productos están elaborados artesanalmente, con dedicación y cuidado en cada detalle.",

    "Podés recorrer el catálogo, conocer las opciones disponibles y elegir lo que quieras comprar.",

    "Para hacer tu pedido, elegí los productos que te interesan e indicá las cantidades que querés.",

    "Algunos productos tienen opciones de sabores o variedades para seleccionar. La página te va a indicar cómo elegirlas.",

    "Cuando termines, vas a poder revisar tu pedido y conocer el importe estimado.",

    "Después, elegí si preferís retirar tu pedido con coordinación previa o recibirlo en tu domicilio, en Choele Choel o Luis Beltrán.",

    "Por último, completá tu nombre y enviá el pedido por WhatsApp. Valentina se pondrá en contacto con vos para confirmar los detalles."
  ];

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

  function speakNext() {
    if (stopped || paused) return;

    if (current >= fragments.length) {
      sessionStarted = false;
      status.textContent = "Terminó la presentación de MACAMOR.";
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
        timer = setTimeout(() => {
          timer = null;
          speakNext();
        }, 100);
      }
    };

    speech.onerror = (event) => {
      if (!stopped && event.error !== "canceled" && event.error !== "interrupted") {
        status.textContent = "Hubo un problema con la lectura.";
        readButton.disabled = false;
        sessionStarted = false;
      }
    };

    synth.speak(speech);
  }

  function recoverReading() {
    if (
      !sessionStarted ||
      stopped ||
      paused ||
      document.visibilityState !== "visible"
    ) {
      return;
    }

    setTimeout(() => {
      if (
        sessionStarted &&
        !stopped &&
        !paused &&
        document.visibilityState === "visible" &&
        !synth.speaking &&
        !synth.pending &&
        timer === null
      ) {
        synth.cancel();
        speakNext();
      }
    }, 500);
  }

  readButton.addEventListener("click", () => {
    clearTimeout(timer);
    timer = null;
    synth.cancel();

    fragments = [...paragraphs];
    current = 0;
    paused = false;
    stopped = false;
    sessionStarted = true;

    readButton.disabled = true;
    status.textContent = "Iniciando presentación de MACAMOR...";

    speakNext();
  });

  pauseButton.addEventListener("click", () => {
    if (synth.speaking && !synth.paused) {
      paused = true;
      synth.pause();
      clearTimeout(timer);
      timer = null;
      status.textContent = "Presentación pausada.";
    } else if (synth.paused) {
      paused = false;
      synth.resume();
      status.textContent = "Continuando la presentación.";
    }
  });

  stopButton.addEventListener("click", () => {
    stopped = true;
    paused = false;
    sessionStarted = false;

    clearTimeout(timer);
    timer = null;
    synth.cancel();

    current = 0;
    readButton.disabled = false;
    status.textContent = "Presentación detenida.";
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      recoverReading();
    }
  });

  window.addEventListener("pageshow", recoverReading);
  window.addEventListener("focus", recoverReading);
});
