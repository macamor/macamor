(() => {
  "use strict";

  let products = [], delivery = [];

  const $ = id => document.getElementById(id);
  const money = v => window.MACAMOR_CALCULOS.money(v);

  const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  function productImage(p) {
    return p.imagen || p.url_imagen || p.url_de_la_imagen ||
      `multimedia/imagenes/producto${p.codigo}.png`;
  }

  function getOptions(p) {
    return String(p.opciones || "")
      .split("|")
      .map(option => option.trim())
      .filter(Boolean);
  }

  function renderOptionControls(p, item) {
    const options = getOptions(p);

    if (!options.length || !item) return "";

    if (p.modo_opciones === "por_unidad") {
      return `
        <div class="product-options">
          <strong>Elegí el sabor de cada unidad:</strong>

          ${Array.from({ length: item.cantidad }, (_, index) => `
            <label>
              Unidad ${index + 1}
              <select
                data-selection-code="${escapeHTML(p.codigo)}"
                data-selection-index="${index}"
              >
                <option value="">Seleccionar sabor...</option>

                ${options.map(option => `
                  <option
                    value="${escapeHTML(option)}"
                    ${item.selecciones[index] === option ? "selected" : ""}
                  >${escapeHTML(option)}</option>
                `).join("")}
              </select>
            </label>
          `).join("")}
        </div>
      `;
    }

    if (p.modo_opciones === "fijo") {
      const limit = Number(p.limite_opciones) || 0;

      return `
        <div class="product-options">
          <strong>Elegí hasta ${limit} variedades:</strong>

          ${options.map(option => {
            const checked = (item.opciones_elegidas || []).includes(option);

            return `
              <label class="option-checkbox">
                <input
                  type="checkbox"
                  data-fixed-code="${escapeHTML(p.codigo)}"
                  data-fixed-option="${escapeHTML(option)}"
                  ${checked ? "checked" : ""}
                >
                ${escapeHTML(option)}
              </label>
            `;
          }).join("")}

          <small>
            Seleccionadas: ${(item.opciones_elegidas || []).length} de ${limit}
          </small>
        </div>
      `;
    }

    return "";
  }

  function renderProducts() {
    const grid = $("products-grid");

    grid.innerHTML = products.map(p => {
      const item = window.MACAMOR_PEDIDOS.cart.get(String(p.codigo));
      const qty = item?.cantidad || 0;

      return `
        <article class="product-card">

          <div class="product-image">
            <img
              loading="lazy"
              src="${escapeHTML(productImage(p))}"
              alt="${escapeHTML(p.nombre)}"
              onerror="this.style.display='none';this.parentElement.classList.add('image-placeholder')"
            >
          </div>

          <div class="product-content">

            <h3>${escapeHTML(p.nombre)}</h3>

            <p>${escapeHTML(
              p.detalle || "Una preparación artesanal hecha con dedicación."
            )}</p>

            <div class="product-bottom">

              <strong class="product-price">${money(p.precio)}</strong>

              <div class="quantity-control">

                <button
                  type="button"
                  data-action="minus"
                  data-code="${escapeHTML(p.codigo)}"
                  aria-label="Quitar una unidad de ${escapeHTML(p.nombre)}"
                >−</button>

                <output id="qty-${escapeHTML(p.codigo)}">${qty}</output>

                <button
                  type="button"
                  data-action="plus"
                  data-code="${escapeHTML(p.codigo)}"
                  aria-label="Agregar una unidad de ${escapeHTML(p.nombre)}"
                >+</button>

              </div>
            </div>

            ${renderOptionControls(p, item)}

          </div>
        </article>
      `;
    }).join("");

    $("catalog-status").textContent = products.length
      ? `${products.length} productos disponibles para elegir.`
      : "En este momento no hay productos publicados. ¡Volvé pronto!";
  }

  function renderCart() {
    const items = window.MACAMOR_PEDIDOS.items();

    $("item-count").textContent =
      `${items.reduce((n, p) => n + p.cantidad, 0)} unidades`;

    $("cart-items").innerHTML = items.length
      ? items.map(p => {

          let details = "";

          if (p.modo_opciones === "por_unidad") {
            details = (p.selecciones || [])
              .map((option, index) =>
                `Unidad ${index + 1}: ${option || "Sin seleccionar"}`
              )
              .join(" · ");
          }

          if (p.modo_opciones === "fijo") {
            details = (p.opciones_elegidas || []).join(", ") ||
              "Sin variedades seleccionadas";
          }

          return `
            <div class="cart-row">

              <span>
                ${escapeHTML(p.nombre)}

                <small>
                  ${p.cantidad} × ${money(p.precio)}
                </small>

                ${details ? `
                  <small>${escapeHTML(details)}</small>
                ` : ""}
              </span>

              <strong>${money(p.cantidad * p.precio)}</strong>

              <button
                class="remove-item"
                type="button"
                data-remove="${escapeHTML(p.codigo)}"
                aria-label="Quitar ${escapeHTML(p.nombre)}"
              >×</button>

            </div>
          `;
        }).join("")
      : '<p class="empty-cart">Todavía no agregaste productos. ¡Elegí alguno del catálogo!</p>';

    document.querySelectorAll("[id^='qty-']").forEach(el => {
      const p = window.MACAMOR_PEDIDOS.cart.get(el.id.slice(4));
      el.textContent = p ? p.cantidad : 0;
    });

    updateTotals();
  }

  function selectedDelivery() {
    return document.querySelector(
      'input[name="delivery"]:checked'
    )?.value || "retiro";
  }

  function updateTotals() {
    const subtotal = window.MACAMOR_CALCULOS.subtotal(
      window.MACAMOR_PEDIDOS.items()
    );

    const cost = window.MACAMOR_CALCULOS.deliveryCost(
      selectedDelivery(),
      delivery
    );

    $("subtotal").textContent = money(subtotal);
    $("delivery-total").textContent =
      cost === null ? "A confirmar" : money(cost);

    $("grand-total").textContent =
      cost === null ? "A confirmar" : money(subtotal + cost);
  }

  function buildOrder() {
    const items = window.MACAMOR_PEDIDOS.items();

    if (!items.length) {
      throw new Error("Todavía no agregaste productos a tu pedido.");
    }

    const name = $("customer-name").value.trim();

    if (!name) {
      throw new Error(
        "Por favor, escribí tu nombre para que Valentina pueda saludarte."
      );
    }

    const lines = items.map(p => {

      if (p.modo_opciones === "por_unidad") {
        if (
          !p.selecciones ||
          p.selecciones.length !== p.cantidad ||
          p.selecciones.some(option => !option)
        ) {
          throw new Error(
            `Tenés que seleccionar el sabor de cada unidad de ${p.nombre}.`
          );
        }
      }

      if (p.modo_opciones === "fijo") {
        const selected = p.opciones_elegidas || [];

        if (!selected.length) {
          throw new Error(
            `Tenés que seleccionar las variedades de ${p.nombre}.`
          );
        }

        if (selected.length > Number(p.limite_opciones)) {
          throw new Error(
            `Elegiste demasiadas variedades para ${p.nombre}.`
          );
        }
      }

      let line =
        `• ${p.nombre} — ${p.cantidad} x ${money(p.precio)} = ${money(p.cantidad * p.precio)}`;

      if (p.modo_opciones === "por_unidad") {
        line += "\n  Sabores: " +
          p.selecciones.map((option, index) =>
            `Unidad ${index + 1}: ${option}`
          ).join("; ");
      }

      if (p.modo_opciones === "fijo") {
        line += "\n  Variedades: " +
          p.opciones_elegidas.join(", ");
      }

      return line;
    });

    const method = selectedDelivery();

    const cost = window.MACAMOR_CALCULOS.deliveryCost(
      method,
      delivery
    );

    if (cost === null) {
      throw new Error(
        "No pudimos consultar el costo de entrega. Escribinos por WhatsApp para coordinar."
      );
    }

    const subtotal = window.MACAMOR_CALCULOS.subtotal(items);

    return `¡Hola, Valentina! 💗 Quisiera realizar un pedido en MACAMOR.

🙋 Nombre: ${name}

🍰 MI PEDIDO
${lines.join("\n")}

Subtotal: ${money(subtotal)}
Entrega: ${method === "retiro" ? "Paso a retirar" : method} — ${money(cost)}
TOTAL ESTIMADO: ${money(subtotal + cost)}

${$("customer-note").value.trim()
  ? "📝 Comentario: " + $("customer-note").value.trim() + "\n\n"
  : ""}¡Muchas gracias! Quedo atento/a para confirmar disponibilidad y coordinar.`;
  }

  function setupMap() {
    if (!window.L) return;

    const { lat, lng, zoom } = window.MACAMOR_CONFIG.MAP;

    const map = L.map("map", {
      scrollWheelZoom: false
    }).setView([lat, lng], zoom);

    L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }
    ).addTo(map);

    L.marker([lat, lng])
      .addTo(map)
      .bindPopup(
        "<strong>MACAMOR Pastelería Artesanal</strong><br>Calle 111 N° 182<br>(Retiro con coordinación previa)"
      )
      .openPopup();
  }

  async function init() {
    $("year").textContent = new Date().getFullYear();

    $("menu-toggle").addEventListener("click", () => {
      const open = $("main-nav").classList.toggle("open");

      $("menu-toggle").setAttribute(
        "aria-expanded",
        String(open)
      );
    });

    $("main-nav").addEventListener("click", e => {
      if (e.target.closest("a")) {
        $("main-nav").classList.remove("open");
        $("menu-toggle").setAttribute("aria-expanded", "false");
      }
    });

    $("products-grid").addEventListener("click", e => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;

      const p = products.find(
        x => String(x.codigo) === btn.dataset.code
      );

      if (!p) return;

      window.MACAMOR_PEDIDOS.add(
        p,
        btn.dataset.action === "plus" ? 1 : -1
      );

      renderProducts();
      renderCart();
    });

    $("products-grid").addEventListener("change", e => {

      const select = e.target.closest("[data-selection-code]");

      if (select) {
        window.MACAMOR_PEDIDOS.setSelection(
          select.dataset.selectionCode,
          Number(select.dataset.selectionIndex),
          select.value
        );

        renderCart();
        return;
      }

      const checkbox = e.target.closest("[data-fixed-code]");

      if (checkbox) {
        const code = checkbox.dataset.fixedCode;
        const item = window.MACAMOR_PEDIDOS.cart.get(code);

        if (!item) return;

        const limit = Number(item.limite_opciones) || 0;

        if (
          checkbox.checked &&
          limit > 0 &&
          item.opciones_elegidas.length >= limit
        ) {
          checkbox.checked = false;
          alert(`Podés seleccionar hasta ${limit} variedades.`);
          return;
        }

        window.MACAMOR_PEDIDOS.toggleOption(
          code,
          checkbox.dataset.fixedOption,
          checkbox.checked
        );

        renderProducts();
        renderCart();
      }
    });

    $("cart-items").addEventListener("click", e => {
      const btn = e.target.closest("[data-remove]");
      if (!btn) return;

      window.MACAMOR_PEDIDOS.remove(btn.dataset.remove);

      renderProducts();
      renderCart();
    });

    document.querySelectorAll('input[name="delivery"]')
      .forEach(el => el.addEventListener("change", updateTotals));

    $("send-order").addEventListener("click", () => {
      $("order-error").textContent = "";

      try {
        window.MACAMOR_WHATSAPP.send(buildOrder());
      } catch (error) {
        $("order-error").textContent = error.message;
      }
    });

    document.querySelectorAll("[data-copy]").forEach(button => {
      button.addEventListener("click", async () => {

        const value = button.dataset.copy === "cvu"
          ? "0000003100033122810864"
          : "amarycreer.23";

        const label = button.dataset.copy === "cvu"
          ? "CVU"
          : "Alias";

        try {
          await navigator.clipboard.writeText(value);
          $("alias-feedback").textContent =
            label + " copiado correctamente.";
        } catch {
          $("alias-feedback").textContent =
            label + ": " + value;
        }
      });
    });

    setupMap();

    try {
      const data = await window.MACAMOR_PRODUCTOS.load();

      products = data.productos;
      delivery = data.delivery;

      $("price-choele").textContent = money(
        window.MACAMOR_CALCULOS.deliveryCost(
          "Choele Choel",
          delivery
        ) ?? 0
      );

      $("price-beltran").textContent = money(
        window.MACAMOR_CALCULOS.deliveryCost(
          "Luis Beltrán",
          delivery
        ) ?? 0
      );

      renderProducts();
      renderCart();

    } catch (error) {
      $("catalog-status").textContent =
        error.message +
        " El catálogo estará disponible cuando se configure la conexión.";

      $("products-grid").innerHTML = "";

      $("price-choele").textContent = "A confirmar";
      $("price-beltran").textContent = "A confirmar";

      delivery = [];
    }
  }

  document.addEventListener("DOMContentLoaded", init);

})();
