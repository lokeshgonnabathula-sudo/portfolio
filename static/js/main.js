const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 0. Welcome Preloader Sequence
const preloader = document.getElementById("preloader");
const preloaderBar = document.getElementById("preloaderBar");
const preloaderPercent = document.getElementById("preloaderPercent");

function finishPreloader() {
  document.documentElement.classList.add("site-ready");
  document.documentElement.classList.remove("has-preloader");
  if (!preloader) return;
  preloader.classList.add("is-done");
  setTimeout(() => {
    preloader.style.display = "none";
  }, 650);
}

if (preloader && !reducedMotion && document.documentElement.classList.contains("has-preloader")) {
  const duration = 1450;
  const start = performance.now();

  const stepPreloader = (now) => {
    const elapsed = now - start;
    const t = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - t, 2.4);
    const pct = Math.round(eased * 100);

    if (preloaderBar) preloaderBar.style.width = `${pct}%`;
    if (preloaderPercent) preloaderPercent.textContent = `${pct}%`;

    if (t < 1) {
      requestAnimationFrame(stepPreloader);
    } else {
      setTimeout(finishPreloader, 220);
    }
  };
  requestAnimationFrame(stepPreloader);
} else {
  document.documentElement.classList.add("site-ready");
  document.documentElement.classList.remove("has-preloader");
  if (preloader) preloader.style.display = "none";
}

// 1. Scroll Progress Bar & Navbar Scroll State
const navbar = document.getElementById("navbar");
const scrollProgress = document.getElementById("scrollProgress");

function handleScrollUI() {
  const scrollTop = document.documentElement.scrollTop;
  const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const progress = height > 0 ? (scrollTop / height) * 100 : 0;
  if (scrollProgress) scrollProgress.style.width = `${progress}%`;
  if (navbar) navbar.classList.toggle("scrolled", scrollTop > 24);
}
window.addEventListener("scroll", handleScrollUI, { passive: true });
handleScrollUI();

// 2. Typing Role Animation
const roles = window.PORTFOLIO_ROLES || ["Data Science Undergraduate"];
const rotator = document.getElementById("roleRotator");
let roleIdx = 0;
let charIdx = 0;
let deleting = false;

function typeLoop() {
  if (!rotator) return;
  if (reducedMotion) {
    rotator.textContent = roles[0];
    return;
  }
  const current = roles[roleIdx];
  rotator.textContent = deleting
    ? current.substring(0, charIdx--)
    : current.substring(0, charIdx++);

  if (!deleting && charIdx === current.length + 1) {
    deleting = true;
    setTimeout(typeLoop, 1550);
    return;
  }
  if (deleting && charIdx < 0) {
    deleting = false;
    roleIdx = (roleIdx + 1) % roles.length;
    charIdx = 0;
  }
  setTimeout(typeLoop, deleting ? 42 : 80);
}
typeLoop();

// 3. Scroll Reveal Observer
const revealElements = document.querySelectorAll(".reveal");
if (reducedMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach((el) => el.classList.add("visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealElements.forEach((el) => observer.observe(el));
}

// 4. Active Navigation Link Indicator
const navSectionLinks = document.querySelectorAll(".nav-links a[data-nav]");
const sections = Array.from(navSectionLinks)
  .map((link) => document.getElementById(link.dataset.nav))
  .filter(Boolean);

if ("IntersectionObserver" in window && sections.length > 0) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navSectionLinks.forEach((link) => {
          link.classList.toggle("active", link.dataset.nav === id);
        });
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );
  sections.forEach((sec) => navObserver.observe(sec));
}

// 5. Gentle Portrait Mouse Parallax (Desktop Fine-Pointer Only)
const portraitStage = document.getElementById("portraitParallax");
const canParallax =
  !reducedMotion &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  window.innerWidth > 960;

if (portraitStage && canParallax) {
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = null;

  const animateParallax = () => {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    portraitStage.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
    if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
      rafId = requestAnimationFrame(animateParallax);
    } else {
      rafId = null;
    }
  };

  window.addEventListener(
    "mousemove",
    (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetX = nx * 16;
      targetY = ny * 10;
      if (!rafId) rafId = requestAnimationFrame(animateParallax);
    },
    { passive: true }
  );
}

// 6. Mobile Navigation Toggle
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// 7. Credential Tabs (Re-trigger staggered timeline entrance)
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    const panel = document.getElementById(`tab-${btn.dataset.tab}`);
    if (panel) {
      panel.classList.add("active");
      panel.querySelectorAll(".reveal").forEach((item) => {
        item.classList.remove("visible");
        requestAnimationFrame(() => item.classList.add("visible"));
      });
    }
  });
});

// 8. Copy Email Button
const copyEmailBtn = document.getElementById("copyEmailBtn");
if (copyEmailBtn) {
  copyEmailBtn.addEventListener("click", async () => {
    const email = document.getElementById("emailText").textContent.trim();
    await navigator.clipboard.writeText(email);
    copyEmailBtn.textContent = "Copied!";
    setTimeout(() => (copyEmailBtn.textContent = "Copy Email"), 2000);
  });
}

// 9. AJAX Contact Form Submission (with static-hosting mailto fallback)
const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const feedback = document.getElementById("formFeedback");
    const payload = Object.fromEntries(new FormData(contactForm).entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("Backend unavailable");
      }
      const data = await res.json();
      feedback.textContent = data.message;
      if (res.ok) contactForm.reset();
    } catch {
      const email = document.getElementById("emailText").textContent.trim();
      const subject = encodeURIComponent(payload.subject || "Portfolio Inquiry");
      const body = encodeURIComponent(
        `From: ${payload.name} (${payload.email})\n\n${payload.message}`
      );
      window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
      feedback.textContent = `Opening your email client to send directly to ${email}.`;
    }
  });
}
