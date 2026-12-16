function loadOptionalPhotos() {
  document.querySelectorAll(".optional-photo[data-photo-sources]").forEach((image) => {
    const frame = image.closest("[data-photo-frame]");
    const candidates = image.dataset.photoSources.split("|").filter(Boolean);
    let candidateIndex = 0;

    const tryNextPhoto = () => {
      if (candidateIndex >= candidates.length) {
        image.hidden = true;
        frame.classList.remove("has-photo");
        return;
      }
      image.src = candidates[candidateIndex];
      candidateIndex += 1;
    };

    image.addEventListener("load", () => {
      image.hidden = false;
      frame.classList.add("has-photo");
      if (frame.dataset.photoFrame === "dining-room") {
        frame.parentElement.querySelector('[data-photo-credit="available"]').hidden = false;
        frame.parentElement.querySelector('[data-photo-credit="pending"]').hidden = true;
      } else {
        frame.querySelector("[data-illustration-label]").hidden = true;
        frame.querySelector("[data-photo-label]").hidden = false;
      }
    });
    image.addEventListener("error", tryNextPhoto);
    tryNextPhoto();
  });
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function setupHeader() {
  const header = document.querySelector(".site-header");
  const nav = header.querySelector("nav");
  const toggle = header.querySelector(".nav-toggle");

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
  header.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
}

function setupScrollEffects() {
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".scroll-progress");
  const hero = document.querySelector(".hero");
  const heroPhoto = document.querySelector(".hero-photo-frame");
  const fab = document.querySelector(".call-fab");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const links = Array.from(document.querySelectorAll(".site-header nav a"));
  const layers = Array.from(document.querySelectorAll("[data-depth]"));
  let pending = false;

  const update = () => {
    pending = false;
    const y = window.scrollY;
    const max = root.scrollHeight - window.innerHeight;

    progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;

    // Dos umbrales distintos para que la cabecera no parpadee al encogerse.
    if (y > 60) header.classList.add("is-scrolled");
    else if (y < 10) header.classList.remove("is-scrolled");

    if (reducedMotion.matches) heroPhoto.style.removeProperty("--parallax");
    else if (y < hero.offsetHeight * 1.5) heroPhoto.style.setProperty("--parallax", `${y * 0.22}px`);

    // Capas con profundidad: se mueven según la distancia de su contenedor al centro.
    if (reducedMotion.matches) {
      layers.forEach((layer) => layer.style.removeProperty("--shift"));
    } else if (!root.classList.contains("motion-paused")) {
      const middle = window.innerHeight / 2;
      layers.forEach((layer) => {
        const box = layer.parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > window.innerHeight) return;
        const offset = box.top + box.height / 2 - middle;
        layer.style.setProperty("--shift", `${Math.round(offset * Number(layer.dataset.depth))}px`);
      });
    }

    fab.classList.toggle("is-tucked", y < hero.offsetHeight * 0.5);

    let current = sections[0];
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = section;
    });
    if (max > 0 && y >= max - 4) current = sections[sections.length - 1];

    links.forEach((link) => {
      const active = link.getAttribute("href") === `#${current.id}`;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  const request = () => {
    if (pending) return;
    pending = true;
    window.requestAnimationFrame(update);
  };

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
}

function setupReveal() {
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      target.classList.add("is-visible");
      // Al terminar se retiran las clases para no interferir con los efectos hover.
      if (target.classList.contains("reveal-armed")) {
        window.setTimeout(() => target.classList.remove("reveal-armed", "is-visible"), 1400);
      }
    });
  }, { threshold: 0.12 });

  // Solo se oculta lo que aún está por debajo de la pantalla.
  document.querySelectorAll("[data-reveal], [data-draw]").forEach((element) => {
    if (element.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    element.classList.add(element.hasAttribute("data-draw") ? "is-armed" : "reveal-armed");
    observer.observe(element);
  });
}

function setupSunday() {
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Europe/Madrid" }).format(new Date());
  const today = weekdays.indexOf(weekday);
  if (today < 0) return;

  const daysLeft = (7 - today) % 7;
  let lead = `Faltan ${daysLeft} días para el domingo`;
  if (daysLeft === 0) lead = "Hoy es domingo";
  if (daysLeft === 1) lead = "Mañana es domingo";

  document.querySelectorAll("[data-countdown], [data-sunday-badge]").forEach((element) => {
    element.textContent = `${lead} · Los domingos hay cocido`;
  });
  document.querySelector(`.week [data-day="${today}"]`)?.classList.add("is-today");
}

function setupMotionToggle() {
  const buttons = document.querySelectorAll(".motion-toggle");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const paused = document.documentElement.classList.toggle("motion-paused");
      const label = paused ? "Reanudar animaciones" : "Pausar animaciones";
      buttons.forEach((item) => {
        item.setAttribute("aria-pressed", String(paused));
        item.setAttribute("aria-label", label);
        item.title = label;
      });
    });
  });
}

function setupCardGlow() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - box.left}px`);
      card.style.setProperty("--my", `${event.clientY - box.top}px`);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.classList.add("js");
  loadOptionalPhotos();
  setupHeader();
  setupSunday();
  setupMotionToggle();
  setupCardGlow();
  setupReveal();
  setupScrollEffects();
});
