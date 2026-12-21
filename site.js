(function () {
  // Menu en celular
  var header = document.querySelector(".header");
  var toggle = document.querySelector(".nav-toggle");
  if (toggle && header) {
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Desplegable de Servicios
  document.querySelectorAll(".nav-drop").forEach(function (drop) {
    var btn = drop.querySelector(".nav-drop-btn");
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = drop.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("click", function () {
    document.querySelectorAll(".nav-drop.is-open").forEach(function (d) {
      d.classList.remove("is-open");
      d.querySelector(".nav-drop-btn").setAttribute("aria-expanded", "false");
    });
  });

  // Galeria con fotos grandes (paginas internas)
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-full]"));
  var box = document.getElementById("lightbox");
  if (!items.length || !box) return;
  var img = document.getElementById("lightboxImg");
  var cap = document.getElementById("lightboxCaption");
  var i = 0;
  function show() {
    img.src = items[i].dataset.full;
    img.alt = items[i].dataset.caption || "";
    cap.textContent = items[i].dataset.caption || "";
  }
  function open(n) { i = n; show(); box.classList.add("is-open"); box.setAttribute("aria-hidden", "false"); document.body.classList.add("no-scroll"); }
  function close() { box.classList.remove("is-open"); box.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll"); }
  function next() { i = (i + 1) % items.length; show(); }
  function prev() { i = (i - 1 + items.length) % items.length; show(); }
  items.forEach(function (el, n) { el.addEventListener("click", function () { open(n); }); });
  box.querySelector(".lightbox-close").addEventListener("click", close);
  box.querySelector(".lightbox-next").addEventListener("click", next);
  box.querySelector(".lightbox-prev").addEventListener("click", prev);
  box.addEventListener("click", function (e) { if (e.target === box) close(); });
  document.addEventListener("keydown", function (e) {
    if (!box.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });
})();

// Videos: ninguno arranca solo. Si se reproduce uno, se pausan los demas.
document.addEventListener("play", function (e) {
  document.querySelectorAll("video").forEach(function (v) { if (v !== e.target && !v.paused) v.pause(); });
}, true);

// Videos grandes: tocar un video lo abre en grande con sonido y controles.
// Se cierra con la X, con Escape, tocando afuera o con el boton "atras" del celular.
(function () {
  var vids = document.querySelectorAll("video");
  if (!vids.length) return;

  var box = document.createElement("div");
  box.className = "vbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<button class="vbox-close" type="button" aria-label="Cerrar video">\u00d7</button>' +
    '<div class="vbox-inner"><video controls playsinline preload="auto"></video><p class="vbox-caption"></p></div>';
  document.body.appendChild(box);
  var big = box.querySelector("video");
  var cap = box.querySelector(".vbox-caption");
  var closeBtn = box.querySelector(".vbox-close");
  var origen = null, conHistorial = false;

  function fuente(v) {
    var s = v.currentSrc || v.getAttribute("src");
    if (!s) { var so = v.querySelector("source"); s = so ? so.src : ""; }
    return s;
  }
  function titulo(v) {
    var f = v.closest("figure"), c = f && f.querySelector("figcaption");
    if (c) return c.textContent.trim();
    var w = v.closest(".video-card, .video-solo"), t = w && w.querySelector("h3, .video-caption");
    return t ? t.textContent.trim() : (v.getAttribute("aria-label") || "");
  }
  function abrir(v) {
    origen = v;
    var desde = v.currentTime || 0;
    v.pause();
    big.poster = v.getAttribute("poster") || "";
    big.src = fuente(v);
    big.muted = false;
    cap.textContent = titulo(v);
    box.classList.add("is-open");
    box.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll", "vbox-open");
    try { big.currentTime = desde; } catch (e) {}
    var p = big.play(); if (p && p.catch) p.catch(function () {});
    closeBtn.focus();
    try { history.pushState({ vbox: 1 }, ""); conHistorial = true; } catch (e) { conHistorial = false; }
  }
  function cerrar(desdeAtras) {
    if (!box.classList.contains("is-open")) return;
    big.pause();
    big.removeAttribute("src");
    big.load();
    box.classList.remove("is-open");
    box.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll", "vbox-open");
    if (origen && origen.focus) origen.focus();
    origen = null;
    if (conHistorial && !desdeAtras) { conHistorial = false; history.back(); }
    conHistorial = false;
  }

  vids.forEach(function (v) {
    if (v.closest(".vbox") || v.id === "everestVideo") return;
    if (v.hasAttribute("controls")) {
      // Video con controles: se deja como esta y se agrega un boton para verlo en grande
      var w = v.parentElement;
      w.classList.add("vexp-wrap");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "vexp-btn";
      b.setAttribute("aria-label", "Ver video en grande");
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
      b.addEventListener("click", function (e) { e.preventDefault(); abrir(v); });
      v.insertAdjacentElement("afterend", b);
    } else {
      // Reels: portada quieta con boton de play; al tocar se abre en grande
      var f = document.createElement("div");
      f.className = "reel-open";
      v.parentNode.insertBefore(f, v);
      f.appendChild(v);
      v.setAttribute("tabindex", "0");
      v.setAttribute("role", "button");
      v.setAttribute("aria-label", "Ver en grande: " + titulo(v));
      var ic = document.createElement("span");
      ic.className = "reel-icon";
      ic.setAttribute("aria-hidden", "true");
      ic.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
      v.insertAdjacentElement("afterend", ic);
      v.addEventListener("click", function () { abrir(v); });
      ic.addEventListener("click", function () { abrir(v); });
      v.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(v); } });
    }
  });

  closeBtn.addEventListener("click", function () { cerrar(false); });
  box.addEventListener("click", function (e) { if (e.target === box || e.target.classList.contains("vbox-inner")) cerrar(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.classList.contains("is-open")) cerrar(false); });
  window.addEventListener("popstate", function () { if (box.classList.contains("is-open")) { conHistorial = false; cerrar(true); } });
})();

// Medicion: cada clic a WhatsApp se registra en Google Analytics como "whatsapp_click"
(function () {
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me"], a[href*="api.whatsapp.com"], a[href*="wa.link"]');
    if (!a || typeof window.gtag !== "function") return;
    var lugar = a.closest("header") ? "menu" : a.closest("footer") ? "pie" : a.classList.contains("float-wa") ? "boton_flotante" : "contenido";
    window.gtag("event", "whatsapp_click", {
      pagina: location.pathname.replace("/", "") || "inicio",
      ubicacion: lugar,
      texto: (a.textContent || "").trim().slice(0, 60),
      transport_type: "beacon"
    });
  }, true);
})();
