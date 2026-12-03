"use strict";

/*=============== Utilidades ===============*/
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* almacenamiento bloqueado: el tema simplemente no se recuerda */
    }
  },
};

const toast = (() => {
  const el = $("#toast");
  let timer;
  return (message) => {
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove("is-visible"), 2600);
  };
})();

/*=============== Menú móvil ===============*/
const navMenu = $("#nav-menu");
const navToggle = $("#nav-toggle");

const setMenu = (open) => {
  navMenu.classList.toggle("is-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  navToggle.querySelector("i").className = open ? "ri-close-line" : "ri-menu-line";
};

navToggle.addEventListener("click", () => {
  setMenu(!navMenu.classList.contains("is-open"));
});

$$(".nav__link").forEach((link) => link.addEventListener("click", () => setMenu(false)));

document.addEventListener("click", (e) => {
  if (
    navMenu.classList.contains("is-open") &&
    !navMenu.contains(e.target) &&
    !navToggle.contains(e.target)
  ) {
    setMenu(false);
  }
});

/*=============== Tema claro / oscuro ===============*/
const themeToggle = $("#theme-toggle");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

const currentTheme = () =>
  document.documentElement.dataset.theme || (prefersDark.matches ? "dark" : "light");

const paintThemeButton = () => {
  const dark = currentTheme() === "dark";
  themeToggle.querySelector("i").className = dark ? "ri-sun-line" : "ri-moon-line";
  themeToggle.setAttribute("aria-label", dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro");
};

themeToggle.addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  storage.set("theme", next);
  paintThemeButton();
});

prefersDark.addEventListener?.("change", paintThemeButton);
paintThemeButton();

/*=============== Scroll: cabecera, progreso, volver arriba ===============*/
const header = $("#header");
const progress = $("#progress");
const scrolltop = $("#scrolltop");

let scrollTicking = false;
const onScroll = () => {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  header.classList.toggle("is-scrolled", y > 8);
  scrolltop.classList.toggle("is-visible", y > 600);
  progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
  updateActiveLink();
  scrollTicking = false;
};

window.addEventListener(
  "scroll",
  () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(onScroll);
    }
  },
  { passive: true }
);

/*=============== Enlace activo según la sección visible ===============*/
const navLinks = new Map($$(".nav__link").map((a) => [a.getAttribute("href").slice(1), a]));
const sections = $$("main section[id]");

// La sección activa es la última cuyo inicio ya pasó el 40 % de la pantalla
function updateActiveLink() {
  const line = window.innerHeight * 0.4;
  let current = null;
  sections.forEach((s) => {
    if (s.getBoundingClientRect().top <= line) current = s.id;
  });
  navLinks.forEach((a, id) => a.classList.toggle("is-active", id === current));
}

onScroll();

/*=============== Filtro de proyectos ===============*/
const filters = $$(".filter");
const projects = $$(".project");

filters.forEach((btn) => {
  btn.addEventListener("click", () => {
    const value = btn.dataset.filter;
    filters.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    projects.forEach((p) => {
      const show = value === "all" || p.dataset.category === value;
      p.hidden = !show;
      p.classList.remove("is-entering");
      if (show) {
        void p.offsetWidth; // reinicia la animación de entrada
        p.classList.add("is-entering");
      }
    });
  });
});

/*=============== Copiar correo ===============*/
const copyBtn = $("#copy-email");
copyBtn?.addEventListener("click", async () => {
  const text = copyBtn.dataset.copy;
  try {
    await navigator.clipboard.writeText(text);
    toast("Correo copiado al portapapeles");
  } catch (e) {
    toast(text);
  }
});

/*=============== Formulario de contacto ===============*/
/*
  Correos con diseño propio mediante EmailJS (https://www.emailjs.com).
  Completa estos cuatro valores siguiendo emails/README.md. Mientras estén
  vacíos, el formulario sigue usando FormSubmit.
*/
const EMAILJS = {
  publicKey: "",
  serviceId: "",
  templateId: "", // plantilla emails/notificacion.html (te llega a ti)
  autoReplyTemplateId: "", // plantilla emails/respuesta-automatica.html (opcional)
};

const emailjsReady = Boolean(EMAILJS.publicKey && EMAILJS.serviceId && EMAILJS.templateId);

const emailjsSend = async (templateId, params, signal) => {
  const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: EMAILJS.serviceId,
      template_id: templateId,
      user_id: EMAILJS.publicKey,
      template_params: params,
    }),
    signal,
  });
  if (!res.ok) throw new Error(await res.text());
};

const sendWithEmailJS = async (payload, signal) => {
  const params = {
    name: payload.name,
    email: payload.email,
    tema: payload.tema,
    message: payload.message,
    subject: payload._subject,
    fecha: new Date().toLocaleString("es-CO", { dateStyle: "long", timeStyle: "short" }),
  };
  await emailjsSend(EMAILJS.templateId, params, signal);
  // La respuesta automática es secundaria: si falla, el mensaje ya llegó
  if (EMAILJS.autoReplyTemplateId) {
    emailjsSend(EMAILJS.autoReplyTemplateId, params).catch(() => {});
  }
};

const sendWithFormSubmit = async (payload, signal) => {
  const form = $("#contact-form");
  const endpoint = form.action.replace("formsubmit.co/", "formsubmit.co/ajax/");
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || String(data.success) !== "true") throw new Error(data.message || res.statusText);
};

const form = $("#contact-form");

if (form) {
  const status = $("#cf-status");
  const submit = $("#cf-submit");
  const fields = {
    name: { el: $("#cf-name"), msg: "Escribe tu nombre." },
    email: { el: $("#cf-email"), msg: "Escribe un correo válido, por ejemplo nombre@dominio.com." },
    message: { el: $("#cf-message"), msg: "Cuéntame en qué te puedo ayudar." },
  };

  const validate = (field) => {
    const { el, msg } = field;
    const ok = el.value.trim() !== "" && el.checkValidity();
    el.setAttribute("aria-invalid", String(!ok));
    const error = $(`#${el.id}-error`);
    error.textContent = ok ? "" : msg;
    if (!ok) el.setAttribute("aria-describedby", error.id);
    else el.removeAttribute("aria-describedby");
    return ok;
  };

  Object.values(fields).forEach((f) =>
    f.el.addEventListener("blur", () => f.el.value && validate(f))
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const results = Object.values(fields).map(validate);
    if (results.includes(false)) {
      Object.values(fields).find((f) => f.el.getAttribute("aria-invalid") === "true")?.el.focus();
      return;
    }

    // Envío por AJAX para no salir de la página. Si el servicio tarda se avisa
    // al usuario y se corta a los 25 s.
    const payload = Object.fromEntries(new FormData(form));
    if (payload._honey) return; // bot
    payload.name = payload.name.trim();
    payload._subject = `Portafolio: ${payload.tema} (de ${payload.name})`;

    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 25000);
    const slowTimer = setTimeout(() => {
      status.textContent = "Enviando… el servicio de correo está tardando un poco, no cierres la página.";
    }, 5000);

    submit.disabled = true;
    submit.setAttribute("aria-busy", "true");
    status.className = "form__status";
    status.textContent = "Enviando mensaje…";

    try {
      if (emailjsReady) {
        await sendWithEmailJS(payload, controller.signal);
      } else {
        await sendWithFormSubmit(payload, controller.signal);
      }

      form.reset();
      Object.values(fields).forEach((f) => f.el.removeAttribute("aria-invalid"));
      status.classList.add("is-success");
      status.textContent = "Mensaje enviado. Te responderé pronto a tu correo.";
    } catch (err) {
      status.classList.add("is-error");
      status.textContent =
        err.name === "AbortError"
          ? "El servicio de correo no respondió a tiempo. Inténtalo de nuevo o escríbeme a luisgerardomancilla3698@gmail.com."
          : "No se pudo enviar el mensaje. Inténtalo de nuevo o escríbeme a luisgerardomancilla3698@gmail.com.";
    } finally {
      clearTimeout(abortTimer);
      clearTimeout(slowTimer);
      submit.disabled = false;
      submit.removeAttribute("aria-busy");
    }
  });
}

/*=============== Año del pie de página ===============*/
const year = $("#year");
if (year) year.textContent = new Date().getFullYear();

/*=============== Visor de PDF (ver en la página) ===============*/
const pdfModal = $("#pdf-modal");

if (pdfModal) {
  const pdfTitle = $("#pdf-modal-title");
  const pdfBody = $("#pdf-modal-body");
  const pdfPages = $("#pdf-modal-pages");
  const pdfLoader = $("#pdf-modal-loader");
  const pdfError = $("#pdf-modal-error");
  const closeBtn = $(".pdf-modal__header [data-pdf-close]", pdfModal);

  let currentTask = null; // tarea de carga de pdf.js en curso
  let renderToken = 0; // evita que un documento anterior pinte sobre el nuevo
  let onPdfScroll = null; // handler de scroll activo (render diferido)
  let lastTrigger = null; // para devolver el foco al cerrar

  const showError = () => {
    pdfLoader.hidden = true;
    pdfError.hidden = false;
  };

  const renderPage = async (doc, holder, scale, dpr, token) => {
    try {
      const page = await doc.getPage(Number(holder.dataset.page));
      if (token !== renderToken || !holder.isConnected) return;
      const viewport = page.getViewport({ scale: scale * dpr });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      holder.style.aspectRatio = "";
      holder.appendChild(canvas);
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
    } catch (err) {
      holder.removeAttribute("data-rendered"); // permite reintentar
    }
  };

  const renderPdf = async (src, token) => {
    if (!window.pdfjsLib) return showError();
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

    try {
      currentTask = pdfjsLib.getDocument(encodeURI(src));
      const doc = await currentTask.promise;
      if (token !== renderToken) return;

      const available = pdfBody.clientWidth - 32;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const first = await doc.getPage(1);
      if (token !== renderToken) return;
      const base = first.getViewport({ scale: 1 });
      const scale = Math.min(available / base.width, 1.6);
      const ratio = base.height / base.width;

      pdfLoader.hidden = true;

      for (let n = 1; n <= doc.numPages; n++) {
        const holder = document.createElement("div");
        holder.className = "pdf-modal__page";
        holder.dataset.page = n;
        holder.style.width = `${Math.round(base.width * scale)}px`;
        holder.style.maxWidth = "100%";
        holder.style.aspectRatio = `1 / ${ratio}`;
        pdfPages.appendChild(holder);
      }

      // Pinta solo las páginas cercanas a la zona visible
      const renderVisible = () => {
        if (token !== renderToken) return;
        const bodyBox = pdfBody.getBoundingClientRect();
        const viewBottom = pdfBody.clientHeight + 600;
        $$(".pdf-modal__page:not([data-rendered])", pdfPages).forEach((holder) => {
          const box = holder.getBoundingClientRect();
          const top = box.top - bodyBox.top;
          if (top < viewBottom && top + box.height > -600) {
            holder.setAttribute("data-rendered", "");
            renderPage(doc, holder, scale, dpr, token);
          }
        });
      };

      let ticking = false;
      onPdfScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          renderVisible();
        });
      };
      pdfBody.addEventListener("scroll", onPdfScroll);
      window.addEventListener("resize", onPdfScroll);
      renderVisible();
    } catch (err) {
      if (token === renderToken) showError();
    }
  };

  const stopLazy = () => {
    if (!onPdfScroll) return;
    pdfBody.removeEventListener("scroll", onPdfScroll);
    window.removeEventListener("resize", onPdfScroll);
    onPdfScroll = null;
  };

  const resetTask = () => {
    if (currentTask) {
      currentTask.destroy();
      currentTask = null;
    }
  };

  const openPdfModal = (src, title, trigger) => {
    renderToken++;
    stopLazy();
    resetTask();
    lastTrigger = trigger;
    pdfTitle.textContent = title || "Documento";
    pdfPages.innerHTML = "";
    pdfLoader.hidden = false;
    pdfError.hidden = true;
    pdfBody.scrollTop = 0;

    pdfModal.classList.add("is-open");
    pdfModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn.focus();

    renderPdf(src, renderToken);
  };

  const closePdfModal = () => {
    renderToken++;
    pdfModal.classList.remove("is-open");
    pdfModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    stopLazy();
    pdfPages.innerHTML = "";
    resetTask();
    lastTrigger?.focus();
  };

  $$(".js-pdf-view").forEach((trigger) => {
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      const src = trigger.dataset.pdf || trigger.getAttribute("href");
      if (!src) return;
      const title =
        trigger.dataset.title ||
        $(".degree__title, .cert__title", trigger)?.textContent.trim() ||
        "Documento";
      openPdfModal(src, title, trigger);
    });
  });

  $$("[data-pdf-close]", pdfModal).forEach((el) => el.addEventListener("click", closePdfModal));

  document.addEventListener("keydown", (e) => {
    if (!pdfModal.classList.contains("is-open")) {
      if (e.key === "Escape" && navMenu.classList.contains("is-open")) setMenu(false);
      return;
    }
    if (e.key === "Escape") closePdfModal();
    // Mantiene el foco dentro del visor
    if (e.key === "Tab") {
      e.preventDefault();
      closeBtn.focus();
    }
  });
}
