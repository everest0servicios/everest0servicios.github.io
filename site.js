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

// Reels: se reproducen solos (sin sonido) cuando aparecen en pantalla; tocar pausa o sigue
(function () {
  var vids = document.querySelectorAll("video[data-auto]");
  if (!vids.length) return;
  vids.forEach(function (v) {
    v.addEventListener("click", function () { v.paused ? v.play() : v.pause(); });
  });
  if (!("IntersectionObserver" in window)) { vids.forEach(function (v) { v.preload = "auto"; v.play(); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }, { threshold: 0.4 });
  vids.forEach(function (v) { io.observe(v); });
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
