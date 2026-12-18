(function () {
  "use strict";

  const root = document.documentElement;
  const progress = document.getElementById("progress");
  const backToTop = document.querySelector(".back-to-top");
  const toast = document.querySelector(".toast");
  const music = document.getElementById("bg-music");
  const musicButton = document.getElementById("btn-music");
  const tocLinks = [...document.querySelectorAll(".toc a")];
  const sections = [...document.querySelectorAll(".document h2[id], .conselheiros[id]")];
  const revealItems = [...document.querySelectorAll("[data-reveal]")];
  const hero = document.querySelector(".hero");
  const heroSeal = document.querySelector(".hero-seal img");
  let scale = 1;
  let toastTimer;

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: .14, rootMargin: "0px 0px -8% 0px" });
    revealItems.forEach(item => revealObserver.observe(item));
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

  function updateScrollState() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = max > 0 ? (window.scrollY / max * 100) + "%" : "0%";
    backToTop.classList.toggle("visible", window.scrollY > 500);

    let current = sections[0];
    sections.forEach(section => {
      if (section.getBoundingClientRect().top <= window.innerHeight * .35) current = section;
    });
    tocLinks.forEach(link => {
      link.classList.toggle("active", current && link.getAttribute("href") === "#" + current.id);
    });
  }

  document.querySelectorAll(".tool-btn").forEach(button => {
    button.addEventListener("click", () => {
      switch (button.dataset.action) {
        case "theme":
          setTheme(root.dataset.theme === "dark" ? "light" : "dark");
          showToast(root.dataset.theme === "dark" ? "Tema escuro" : "Tema claro");
          break;
        case "font-up":
          setScale(scale + .1);
          showToast("Texto ampliado");
          break;
        case "font-down":
          setScale(scale - .1);
          showToast("Texto reduzido");
          break;
        case "print":
          window.print();
          break;
      }
    });
  });

  musicButton.addEventListener("click", () => {
    if (music.paused) {
      music.play().then(() => {
        musicButton.textContent = "Ⅱ";
        showToast("Música ativada");
      }).catch(() => showToast("Não foi possível reproduzir o áudio"));
    } else {
      music.pause();
      musicButton.textContent = "♪";
      showToast("Música pausada");
    }
  });

  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("resize", updateScrollState);

  document.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (["INPUT", "TEXTAREA"].includes(event.target.tagName) || event.target.isContentEditable) return;
    if (event.key.toLowerCase() === "t") setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    if (event.key === "+" || event.key === "=") setScale(scale + .1);
    if (event.key === "-") setScale(scale - .1);
    if (event.key.toLowerCase() === "p") window.print();
  });

  updateScrollState();
})();
