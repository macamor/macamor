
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

  const presentation = [
    {
      title: "Presentación de Valentina y MACAMOR",
      text: `Hola, soy Valentina. Un emprendimiento también cuenta una historia.

      Soy Valentina Liendaf, vivo en Choele Choel y MACAMOR es una parte muy especial de mi camino. Llevo adelante este emprendimiento con la misma dedicación con la que acompaño mis estudios docentes.

      Admiro profundamente a quienes luchan por sus sueños. Me gusta ir al gimnasio y caminar por la naturaleza, porque disfruto de los desafíos, del movimiento y de ponerle entusiasmo a lo que hago.

      Pero cuando preparo algo rico, toda mi atención está ahí. Pongo el cien por ciento de mi compromiso en cada elaboración. Quiero que quien elija mis productos se lleve mucho más que algo dulce: un poquito de quién soy, de mis ganas y de mi manera de hacer las cosas.

      A veces, cada preparación también lleva un pequeño dibujo hecho a mano: un detalle sencillo y personal que forma parte de mi manera de crear.

      Con cariño, Valentina.`
    },
    {
      title: "Presentación de los productos",
      text: `En MACAMOR vas a encontrar budines, pan dulce, sándwiches de miga, torres de fiambre y combos.

      Todos nuestros productos están elaborados artesanalmente, con dedicación y cuidado en cada detalle.

      Podés recorrer el catálogo, conocer las opciones disponibles y elegir lo que quieras comprar.`
    },
    {
      title: "Cómo hacer un pedido",
      text: `Para hacer tu pedido, elegí los productos que te interesan e indicá las cantidades que querés.

      Algunos productos tienen opciones de sabores o variedades para seleccionar. La página te va a indicar cómo elegirlas.

      Cuando termines, vas a poder revisar tu pedido y conocer el importe estimado.

      Después, elegí si preferís retirar tu pedido con coordinación previa o recibirlo en tu domicilio, en Choele Choel o Luis Beltrán.

      Por último, completá tu nombre y enviá el pedido por WhatsApp. Valentina se pondrá en contacto con vos para confirmar los detalles.`
    }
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

  function prepareText() {
    fragments = [];

    presentation.forEach(section => {
      const sentences = section.text
        .replace(/\s+/g, " ")
        .trim()
        .split(/(?<=[.!?])\s+/);

      let block = "";

      sentences.forEach(sentence => {
        if (!sentence.trim()) return;

        if ((block + " " + sentence).length > 650 && block) {
          fragments.push(block.trim());
          block = sentence;
        } else {
          block += (block ? " " : "") + sentence;
        }
      });

      if (block.trim()) {
        fragments.push(block.trim());
      }
    });
  }

  function speakNext() {
    if (stopped || paused) return;

    if (current >= fragments.length) {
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

      if (current === 1) {
        status.textContent = "Presentación de Valentina...";
      }

      if (!stopped && !paused) {
        const pause = current === 1 || current === 2 ? 700 : 100;
        timer = setTimeout(speakNext, pause);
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

    prepareText();

    current = 0;
    paused = false;
    stopped = false;

    readButton.disabled = true;
    status.textContent = "Iniciando presentación de MACAMOR...";

    speakNext();
  });

  pauseButton.addEventListener("click", () => {
    if (synth.speaking && !synth.paused) {
      paused = true;
      synth.pause();
      clearTimeout(timer);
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

    clearTimeout(timer);
    synth.cancel();

    current = 0;
    readButton.disabled = false;
    status.textContent = "Presentación detenida.";
  });
});
