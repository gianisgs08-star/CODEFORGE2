/* =========================================================
   CODE FORGE — interacciones
   Sin dependencias externas. Sin eval ni innerHTML con datos
   externos: todo el contenido dinámico se crea con la API del
   DOM para evitar inyección de HTML/script.
========================================================= */
(function () {
  "use strict";

  /* ---------- Año en el footer ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Menú móvil ---------- */
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");

  function closeNav() {
    mainNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menú");
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    });

    mainNav.querySelectorAll(".nav-link").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
  }

  /* ---------- Revelado al hacer scroll ---------- */
  var revealTargets = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealTargets.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealTargets.forEach(function (el) { observer.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Chispas sincronizadas con el golpe del martillo ---------- */
  var sparkGroup = document.getElementById("sparkGroup");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function spawnSparks() {
    if (!sparkGroup || reduceMotion) return;
    // limpia chispas previas
    while (sparkGroup.firstChild) sparkGroup.removeChild(sparkGroup.firstChild);

    var originX = 210, originY = 210;
    var count = 10;
    for (var i = 0; i < count; i++) {
      var angle = (Math.random() * Math.PI * 0.9) + Math.PI * 1.05; // hacia arriba-derecha
      var distance = 40 + Math.random() * 70;
      var endX = Math.cos(angle) * distance;
      var endY = Math.sin(angle) * distance;

      var circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", originX);
      circle.setAttribute("cy", originY);
      circle.setAttribute("r", (1.5 + Math.random() * 2).toFixed(1));
      circle.setAttribute("class", "spark active");
      circle.style.setProperty("--spark-end", "translate(" + endX + "px," + endY + "px)");
      circle.style.animationDelay = (Math.random() * 0.08) + "s";
      sparkGroup.appendChild(circle);
    }
  }

  if (sparkGroup && !reduceMotion) {
    // el martillo golpea aprox. en el 46-52% del ciclo de 2.4s
    setInterval(spawnSparks, 2400);
    setTimeout(spawnSparks, 1080);
  }

  /* ---------- Tarjetas de trabajos: se despliegan y abren en pestaña nueva ---------- */
  var workCards = document.querySelectorAll(".work-card[data-url]");

  function openWork(card) {
    var rawUrl = card.getAttribute("data-url");
    if (!rawUrl) return;

    var url;
    try {
      url = new URL(rawUrl);
    } catch (err) {
      return; // URL inválida: no se abre nada
    }
    // solo permitimos protocolos seguros, sin javascript: ni data:
    if (url.protocol !== "https:" && url.protocol !== "http:") return;

    card.classList.add("is-open");
    setTimeout(function () {
      card.classList.remove("is-open");
      // noopener + noreferrer: evita que el sitio abierto acceda a window.opener
      window.open(url.href, "_blank", "noopener,noreferrer");
    }, 180);
  }

  workCards.forEach(function (card) {
    card.addEventListener("click", function () { openWork(card); });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openWork(card);
      }
    });
  });

  /* ---------- Copiar correo ---------- */
  var copyBtn = document.getElementById("copyBtn");
  var emailValue = document.getElementById("emailValue");
  var copyFeedback = document.getElementById("copyFeedback");
  var EMAIL = "gianisgs08@gmail.com";

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      function showFeedback(msg) {
        if (copyFeedback) copyFeedback.textContent = msg;
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(EMAIL)
          .then(function () { showFeedback("Correo copiado al portapapeles ✓"); })
          .catch(function () { showFeedback("No se pudo copiar. Correo: " + EMAIL); });
      } else {
        // método de respaldo para navegadores sin Clipboard API / contextos no seguros
        var temp = document.createElement("textarea");
        temp.value = EMAIL;
        temp.setAttribute("readonly", "");
        temp.style.position = "absolute";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand("copy");
          showFeedback("Correo copiado al portapapeles ✓");
        } catch (err) {
          showFeedback("No se pudo copiar. Correo: " + EMAIL);
        }
        document.body.removeChild(temp);
      }
    });
  }
})();
