// 1. Scroll Progress Bar
window.addEventListener("scroll", () => {
  const scrollTop = document.documentElement.scrollTop;
  const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const progress = height > 0 ? (scrollTop / height) * 100 : 0;
  document.getElementById("scrollProgress").style.width = `${progress}%`;
});

// 2. Typing Role Animation
const roles = window.PORTFOLIO_ROLES || ["Data Science Undergraduate"];
const rotator = document.getElementById("roleRotator");
let roleIdx = 0;
let charIdx = 0;
let deleting = false;

function typeLoop() {
  const current = roles[roleIdx];
  rotator.textContent = deleting
    ? current.substring(0, charIdx--)
    : current.substring(0, charIdx++);

  if (!deleting && charIdx === current.length + 1) {
    deleting = true;
    setTimeout(typeLoop, 1500);
    return;
  }
  if (deleting && charIdx < 0) {
    deleting = false;
    roleIdx = (roleIdx + 1) % roles.length;
    charIdx = 0;
  }
  setTimeout(typeLoop, deleting ? 45 : 85);
}
typeLoop();

// 3. Scroll Reveal Observer
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// 4. 3D Mouse Tilt Effect on Cards
document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(700px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "perspective(700px) rotateX(0) rotateY(0)";
  });
});

// 5. Credential Tabs
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
  });
});

// 6. Copy Email Button
document.getElementById("copyEmailBtn").addEventListener("click", async () => {
  const email = document.getElementById("emailText").textContent;
  await navigator.clipboard.writeText(email);
  document.getElementById("copyEmailBtn").textContent = "Copied!";
  setTimeout(() => (document.getElementById("copyEmailBtn").textContent = "Copy Email"), 2000);
});

// 7. AJAX Contact Form Submission (with static-hosting mailto fallback)
document.getElementById("contactForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const feedback = document.getElementById("formFeedback");
  const payload = Object.fromEntries(new FormData(form).entries());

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
    if (res.ok) form.reset();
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