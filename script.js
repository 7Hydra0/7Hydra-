(function () {
  "use strict";
  const root = document.documentElement;
  const progress = document.getElementById("progress");
  const backToTop = document.querySelector(".back-to-top");
  const toast = document.querySelector(".toast");
  const music = document.getElementById("bg-music");
  const musicButton = document.getElementById("btn-music");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const revealItems = [...document.querySelectorAll("[data-reveal]")];
  const hero = document.querySelector(".hero");
  const heroSeal = document.querySelector(".hero-seal img");
  let scale = 1;
  let toastTimer;

  try {
    const savedScale = Number(localStorage.getItem("carta:font-scale"));
    if (savedScale) scale = savedScale;
  } catch (_) {}
  root.style.setProperty("--font-scale", scale);

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2200);
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    try { localStorage.setItem("carta:theme", theme); } catch (_) {}
  }

  function setScale(value) {
    scale = Math.round(Math.max(.8, Math.min(1.35, value)) * 100) / 100;
    root.style.setProperty("--font-scale", scale);
    try { localStorage.setItem("carta:font-scale", scale); } catch (_) {}
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: "0px 0px -8%" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  if (hero && heroSeal && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    hero.addEventListener("pointermove", event => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      heroSeal.style.setProperty("--seal-x", (x * 12).toFixed(2) + "px");
      heroSeal.style.setProperty("--seal-y", (y * 10).toFixed(2) + "px");
    });
    hero.addEventListener("pointerleave", () => {
      heroSeal.style.setProperty("--seal-x", "0px");
      heroSeal.style.setProperty("--seal-y", "0px");
    });
  }

  document.querySelectorAll(".tool-btn[data-action]").forEach(button => {
    button.addEventListener("click", () => {
      switch (button.dataset.action) {
        case "theme":
          setTheme(root.dataset.theme === "dark" ? "light" : "dark");
          showToast(root.dataset.theme === "dark" ? "Tema escuro" : "Tema claro");
          break;
        case "font-up": setScale(scale + .1); showToast("Texto ampliado"); break;
        case "font-down": setScale(scale - .1); showToast("Texto reduzido"); break;
      }
    });
  });

  musicButton.addEventListener("click", () => {
    if (music.paused) {
      music.play().then(() => { musicButton.textContent = "Ⅱ"; showToast("Música ativada"); }).catch(() => showToast("Não foi possível reproduzir o áudio"));
    } else {
      music.pause();
      musicButton.textContent = "♪";
      showToast("Música pausada");
    }
  });

  menuToggle.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  mobileNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    mobileNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));

  document.querySelector("form").addEventListener("submit", event => {
    event.preventDefault();
    showToast("Solicitação preparada — configure um endpoint de envio.");
  });

  function updateScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = max > 0 ? (window.scrollY / max * 100) + "%" : "0%";
    backToTop.classList.toggle("visible", window.scrollY > 500);

    const sections = [...document.querySelectorAll("main section[id]")];
    let current = "";
    sections.forEach(section => { if (section.getBoundingClientRect().top <= 140) current = section.id; });
    document.querySelectorAll(".main-nav a").forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + current));
  }
  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("resize", updateScroll);
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  updateScroll();
})();
