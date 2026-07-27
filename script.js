const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

window.addEventListener("load", () => setTimeout(() => $("#pageLoader")?.classList.add("hidden"), 450));

const menuButton = $("#menuButton");
const navigation = $("#navigation");
menuButton?.addEventListener("click", () => {
  navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", navigation.classList.contains("open"));
});
$$("#navigation a").forEach(link => link.addEventListener("click", () => {
  navigation.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
}));

window.addEventListener("scroll", () => {
  $("#navbar")?.classList.toggle("scrolled", window.scrollY > 20);
  const height = document.documentElement.scrollHeight - window.innerHeight;
  $("#scrollProgress").style.width = `${height ? (window.scrollY / height) * 100 : 0}%`;
});

const glow = $("#cursorGlow");
window.addEventListener("pointermove", event => {
  if (!glow) return;
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
});

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: .12 });
$$(".reveal").forEach(el => revealObserver.observe(el));

function animateCounter(counter) {
  const target = Number(counter.dataset.target || 0);
  const suffix = counter.dataset.suffix || "";
  const start = performance.now();
  const duration = 1100;
  const tick = now => {
    const p = Math.min((now - start) / duration, 1);
    counter.textContent = `${Math.round(target * (1 - Math.pow(1 - p, 3)))}${suffix}`;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const counterObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: .7 });
$$(".counter").forEach(counter => counterObserver.observe(counter));

const words = ["growth.", "customers.", "momentum.", "results."];
let wordIndex = 0;
setInterval(() => {
  const el = $("#typedWord");
  if (!el) return;
  el.animate([{opacity:1,transform:"translateY(0)"},{opacity:0,transform:"translateY(-10px)"}],{duration:220,fill:"forwards"}).onfinish = () => {
    wordIndex = (wordIndex + 1) % words.length;
    el.textContent = words[wordIndex];
    el.animate([{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"translateY(0)"}],{duration:260,fill:"forwards"});
  };
}, 2400);

const showcase = $("#heroShowcase");
showcase?.addEventListener("pointermove", event => {
  const rect = showcase.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width - .5) * 10;
  const y = ((event.clientY - rect.top) / rect.height - .5) * -8;
  showcase.style.transform = `perspective(900px) rotateY(${x}deg) rotateX(${y}deg)`;
});
showcase?.addEventListener("pointerleave", () => showcase.style.transform = "perspective(900px) rotateY(-5deg) rotateX(3deg)");

$$(".tilt").forEach(card => {
  card.addEventListener("pointermove", event => {
    const r = card.getBoundingClientRect();
    const px = (event.clientX - r.left) / r.width;
    const py = (event.clientY - r.top) / r.height;
    card.style.setProperty("--x", `${px * 100}%`);
    card.style.setProperty("--y", `${py * 100}%`);
    card.style.transform = `perspective(800px) rotateX(${(py - .5) * -7}deg) rotateY(${(px - .5) * 7}deg) translateY(-4px)`;
  });
  card.addEventListener("pointerleave", () => card.style.transform = "");
});

$$(".filter-button").forEach(button => button.addEventListener("click", () => {
  $$(".filter-button").forEach(btn => btn.classList.remove("active"));
  button.classList.add("active");
  const filter = button.dataset.filter;
  $$(".portfolio-card").forEach(card => card.classList.toggle("hidden", filter !== "all" && card.dataset.category !== filter));
}));

const projectModal = $("#projectModal");
$$(".portfolio-card").forEach(card => card.addEventListener("click", () => {
  $("#projectTitle").textContent = card.dataset.title || "Selected project";
  $("#projectDescription").textContent = card.dataset.description || "";
  $("#projectCategory").textContent = card.dataset.category || "Selected work";
  const projectImage = $("#projectImage");
  const image = card.dataset.image;
  projectImage.style.backgroundImage = image ? `url('${image}')` : getComputedStyle(card).backgroundImage;
  openModal(projectModal);
}));
$$('[data-close-project]').forEach(el => el.addEventListener("click", () => closeModal(projectModal)));

function openModal(modal) {
  modal?.classList.add("open");
  modal?.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}
function closeModal(modal) {
  modal?.classList.remove("open");
  modal?.setAttribute("aria-hidden", "true");
  if (!$(".modal.open")) document.body.classList.remove("modal-open");
}
const bookingModal = $("#bookingModal");
$$(".open-booking").forEach(btn => btn.addEventListener("click", () => openModal(bookingModal)));
$$('[data-close-modal]').forEach(el => el.addEventListener("click", () => closeModal(bookingModal)));
const dateInput = $("#bookingDate");
if (dateInput) dateInput.min = new Date().toISOString().split("T")[0];
window.addEventListener("keydown", event => {
  if (event.key === "Escape") $$(".modal.open").forEach(closeModal);
});

let reviewIndex = 0;
const track = $("#testimonialTrack");
const reviews = $$(".testimonial-card");
const dots = $("#sliderDots");
reviews.forEach((_, index) => {
  const dot = document.createElement("button");
  dot.setAttribute("aria-label", `Show review ${index + 1}`);
  dot.addEventListener("click", () => showReview(index));
  dots?.appendChild(dot);
});
function showReview(index) {
  reviewIndex = (index + reviews.length) % reviews.length;
  if (track) track.style.transform = `translateX(-${reviewIndex * 100}%)`;
  $$("button", dots).forEach((dot, i) => dot.classList.toggle("active", i === reviewIndex));
}
$("#reviewPrev")?.addEventListener("click", () => showReview(reviewIndex - 1));
$("#reviewNext")?.addEventListener("click", () => showReview(reviewIndex + 1));
showReview(0);
setInterval(() => showReview(reviewIndex + 1), 6500);

const chatWindow = $("#chatWindow");
const chatMessages = $("#chatMessages");
$("#chatLauncher")?.addEventListener("click", () => {
  chatWindow.classList.toggle("open");
  chatWindow.setAttribute("aria-hidden", !chatWindow.classList.contains("open"));
});
$("#closeChat")?.addEventListener("click", () => chatWindow.classList.remove("open"));
const answers = {
  services: "We can help with social media, content creation, digital advertising, websites, branding and local SEO.",
  pricing: "Pricing depends on the scope of the project. Send an enquiry and Elevate can provide a tailored quote.",
  booking: "Use the Book a Call button and choose a preferred date and time."
};
function addChat(text, type) {
  const div = document.createElement("div");
  div.className = `${type}-message`;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}
function answerChat(text) {
  const lower = text.toLowerCase();
  let answer = "Thanks for your message. The quickest next step is to send an enquiry or request a discovery call.";
  if (lower.includes("service")) answer = answers.services;
  else if (lower.includes("price") || lower.includes("cost")) answer = answers.pricing;
  else if (lower.includes("book") || lower.includes("call")) answer = answers.booking;
  else if (lower.includes("website")) answer = "Elevate creates modern, mobile-friendly websites focused on clear messaging and enquiries.";
  setTimeout(() => addChat(answer, "bot"), 350);
}
$$(".quick-replies button").forEach(btn => btn.addEventListener("click", () => {
  const key = btn.dataset.reply;
  addChat(btn.textContent, "user");
  setTimeout(() => addChat(answers[key], "bot"), 250);
}));
$("#chatForm")?.addEventListener("submit", event => {
  event.preventDefault();
  const input = $("#chatInput");
  const text = input.value.trim();
  if (!text) return;
  addChat(text, "user");
  input.value = "";
  answerChat(text);
});

$("#currentYear").textContent = new Date().getFullYear();
