/**
 * Configuration
 * Paste your deployed Google Apps Script Web App URL below.
 * When left empty, the form runs in preview mode so you can test validation
 * and show the thank-you flow to the client right away.
 */
const CONFIG = {
  googleSheetWebhookUrl: "",
};

const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT Abuja",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
];

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function populateStates() {
  const select = document.getElementById("state");
  if (!select) return;
  const fragment = document.createDocumentFragment();
  for (const stateName of NIGERIAN_STATES) {
    const option = document.createElement("option");
    option.value = stateName;
    option.textContent = stateName;
    fragment.appendChild(option);
  }
  select.appendChild(fragment);
}

function isValidPhone(value) {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 14;
}

function setFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  const errEl = document.getElementById(inputId + "Error");
  if (input) {
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }
  if (errEl) {
    errEl.textContent = message || "";
  }
}

function initRegistrationForm() {
  const form = document.getElementById("registrationForm");
  const submitBtn = document.getElementById("submitBtn");
  const errorBanner = document.getElementById("formErrorBanner");
  const thankYouView = document.getElementById("thankYouView");
  const thankYouMessage = document.getElementById("thankYouMessage");
  const resetFormBtn = document.getElementById("resetFormBtn");

  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorBanner.hidden = true;
    errorBanner.textContent = "";

    const fullName = form.fullName.value.trim();
    const phone = form.phone.value.trim();
    const state = form.state.value.trim();
    const nextOfKinName = form.nextOfKinName.value.trim();
    const nextOfKinPhone = form.nextOfKinPhone.value.trim();

    let hasError = false;

    if (fullName.length < 3) {
      setFieldError("fullName", "Enter your full name.");
      hasError = true;
    } else {
      setFieldError("fullName", "");
    }

    if (!isValidPhone(phone)) {
      setFieldError("phone", "Enter a valid phone number.");
      hasError = true;
    } else {
      setFieldError("phone", "");
    }

    if (!state) {
      setFieldError("state", "Select your state.");
      hasError = true;
    } else {
      setFieldError("state", "");
    }

    if (nextOfKinPhone && !isValidPhone(nextOfKinPhone)) {
      setFieldError("nextOfKinPhone", "Enter a valid phone number or leave blank.");
      hasError = true;
    } else {
      setFieldError("nextOfKinPhone", "");
    }

    if (hasError) return;

    submitBtn.classList.add("is-loading");
    submitBtn.disabled = true;

    try {
      const payload = new FormData();
      payload.append("fullName", fullName);
      payload.append("phone", phone);
      payload.append("state", state);
      payload.append("nextOfKinName", nextOfKinName);
      payload.append("nextOfKinPhone", nextOfKinPhone);

      if (CONFIG.googleSheetWebhookUrl) {
        await fetch(CONFIG.googleSheetWebhookUrl, {
          method: "POST",
          mode: "no-cors",
          body: payload,
        });
      } else {
        await new Promise((resolve) => setTimeout(resolve, 450));
      }

      const firstName = fullName.split(/\s+/)[0];
      thankYouMessage.textContent =
        "Thank you, " +
        firstName +
        ". Your registration for " +
        state +
        " State has been received. Corps officers will review the register and contact you through your phone number.";

      form.hidden = true;
      thankYouView.hidden = false;
      form.reset();
    } catch (_err) {
      errorBanner.textContent =
        "Could not submit right now. Check your internet connection and try again.";
      errorBanner.hidden = false;
    } finally {
      submitBtn.classList.remove("is-loading");
      submitBtn.disabled = false;
    }
  });

  if (resetFormBtn) {
    resetFormBtn.addEventListener("click", () => {
      thankYouView.hidden = true;
      form.hidden = false;
      form.fullName.focus();
    });
  }
}

function initMobileNav() {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("mainNav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function initStickyHeaderAndScrollUI() {
  const header = document.getElementById("siteHeader");
  const progress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const navLinks = Array.from(document.querySelectorAll("[data-nav-link]"));
  const sections = navLinks
    .map((link) => document.getElementById(link.getAttribute("data-nav-link")))
    .filter(Boolean);

  function updateOnScroll() {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 36);
    }
    if (progress) {
      progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    if (backToTop) {
      backToTop.classList.toggle("is-visible", scrollY > 420);
    }

    let currentId = "";
    for (const sec of sections) {
      const top = sec.getBoundingClientRect().top;
      if (top <= 160) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle("is-current", link.getAttribute("data-nav-link") === currentId);
    });
  }

  window.addEventListener("scroll", updateOnScroll, { passive: true });
  updateOnScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: REDUCED_MOTION ? "auto" : "smooth",
      });
    });
  }
}

function initScrollReveals() {
  const targets = Array.from(document.querySelectorAll("[data-reveal]"));
  if (targets.length === 0) return;

  if (REDUCED_MOTION || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  // Reveal anything already within or near the initial viewport immediately
  const initialThreshold = window.innerHeight * 1.1;
  const deferred = [];
  for (const el of targets) {
    if (el.getBoundingClientRect().top <= initialThreshold) {
      el.classList.add("is-revealed");
    } else {
      deferred.push(el);
    }
  }

  if (deferred.length === 0) return;

  document.documentElement.classList.add("js-ready");

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        const delay = Number(el.getAttribute("data-reveal-delay") || 0);
        if (delay > 0) {
          el.style.transitionDelay = delay + "ms";
        }
        el.classList.add("is-revealed");
        observer.unobserve(el);
      }
    },
    { threshold: 0.01, rootMargin: "0px 0px 120px 0px" }
  );

  deferred.forEach((el) => observer.observe(el));
}

function initMagneticButtons() {
  if (REDUCED_MOTION || !FINE_POINTER) return;
  const buttons = document.querySelectorAll(".magnetic-btn");

  buttons.forEach((btn) => {
    const strength = parseFloat(btn.getAttribute("data-magnetic") || "0.24");

    btn.addEventListener("mousemove", (event) => {
      const rect = btn.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const tx = Math.max(-14, Math.min(14, dx * strength));
      const ty = Math.max(-10, Math.min(10, dy * strength));
      btn.style.transform = "translate3d(" + tx.toFixed(1) + "px, " + ty.toFixed(1) + "px, 0)";
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

function initTiltCards() {
  if (REDUCED_MOTION || !FINE_POINTER) return;
  const cards = document.querySelectorAll(".tilt-card");

  cards.forEach((card) => {
    const maxAngle = parseFloat(card.getAttribute("data-tilt") || "8");

    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * 2 * maxAngle;
      const rotateX = (0.5 - py) * 2 * maxAngle;
      card.style.transform =
        "rotateX(" + rotateX.toFixed(2) + "deg) rotateY(" + rotateY.toFixed(2) + "deg)";
      card.style.setProperty("--glare-x", (px * 100).toFixed(1) + "%");
      card.style.setProperty("--glare-y", (py * 100).toFixed(1) + "%");
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

function initCursorSpotlights() {
  if (REDUCED_MOTION || !FINE_POINTER) return;
  const zones = document.querySelectorAll(".spotlight-zone");

  zones.forEach((zone) => {
    const cards = Array.from(zone.querySelectorAll(".spotlight-card"));
    if (cards.length === 0) return;

    zone.addEventListener("mousemove", (event) => {
      zone.classList.add("is-tracking");
      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", (event.clientX - rect.left).toFixed(1) + "px");
        card.style.setProperty("--spot-y", (event.clientY - rect.top).toFixed(1) + "px");
      }
    });

    zone.addEventListener("mouseleave", () => {
      zone.classList.remove("is-tracking");
    });
  });
}

function initHeroParallax() {
  if (REDUCED_MOTION || !FINE_POINTER) return;
  const hero = document.getElementById("heroSection");
  if (!hero) return;
  const layers = Array.from(hero.querySelectorAll("[data-parallax-depth]"));
  if (layers.length === 0) return;

  hero.addEventListener("mousemove", (event) => {
    const rect = hero.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;

    for (const layer of layers) {
      const depth = parseFloat(layer.getAttribute("data-parallax-depth") || "0");
      const tx = nx * depth;
      const ty = ny * depth;
      layer.style.transform = "translate3d(" + tx.toFixed(1) + "px, " + ty.toFixed(1) + "px, 0)";
    }
  });

  hero.addEventListener("mouseleave", () => {
    for (const layer of layers) {
      layer.style.transform = "";
    }
  });
}

function initImageAccordion() {
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;
  const items = Array.from(grid.querySelectorAll(".gallery-item"));
  if (items.length === 0) return;

  function setActive(target) {
    items.forEach((item) => item.classList.toggle("is-active", item === target));
  }

  items.forEach((item) => {
    item.addEventListener("mouseenter", () => setActive(item));
    item.addEventListener("focus", () => setActive(item));
  });
}

function initCursorReticle() {
  if (REDUCED_MOTION || !FINE_POINTER) return;
  const reticle = document.getElementById("cursorReticle");
  if (!reticle) return;

  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;
  let visible = false;

  function tick() {
    currentX += (targetX - currentX) * 0.22;
    currentY += (targetY - currentY) * 0.22;
    const half = reticle.offsetWidth / 2;
    reticle.style.transform =
      "translate3d(" + (currentX - half).toFixed(1) + "px, " + (currentY - half).toFixed(1) + "px, 0)";
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  document.addEventListener("mousemove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    if (!visible) {
      currentX = targetX;
      currentY = targetY;
      visible = true;
      reticle.classList.add("is-visible");
    }
    const interactive = event.target.closest("a, button, .gallery-item, input, select");
    reticle.classList.toggle("is-active", Boolean(interactive));
  });

  document.addEventListener("mouseleave", () => {
    visible = false;
    reticle.classList.remove("is-visible");
  });
}

function initLightbox() {
  const items = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const closeBtn = document.getElementById("lightboxClose");
  const prevBtn = document.getElementById("lightboxPrev");
  const nextBtn = document.getElementById("lightboxNext");

  if (!lightbox || items.length === 0) return;

  let currentIndex = 0;

  function showImage(index) {
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    const img = item.querySelector("img");
    const title = item.querySelector("figcaption strong")?.textContent || "";
    const desc = item.querySelector("figcaption > span")?.textContent || "";
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = title ? title + " - " + desc : desc;
  }

  function open(index) {
    showImage(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function close() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  items.forEach((item, index) => {
    item.addEventListener("click", () => open(index));
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open(index);
      }
    });
  });

  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", () => showImage(currentIndex - 1));
  nextBtn.addEventListener("click", () => showImage(currentIndex + 1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") showImage(currentIndex - 1);
    if (event.key === "ArrowRight") showImage(currentIndex + 1);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  populateStates();
  initRegistrationForm();
  initMobileNav();
  initStickyHeaderAndScrollUI();
  initScrollReveals();
  initMagneticButtons();
  initTiltCards();
  initCursorSpotlights();
  initHeroParallax();
  initImageAccordion();
  initCursorReticle();
  initLightbox();
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
