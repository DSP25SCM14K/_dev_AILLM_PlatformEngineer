const signals = [
  "12M documents indexed through RAG ingestion workflows",
  "A100/H100 inference tuned for 2.3x tokens/sec per GPU",
  "Terraform and ArgoCD reducing tenant spin-up to 25 minutes",
  "OpenTelemetry and Datadog turning incidents into evidence",
  "InfoSec, RBAC, secrets, and network policy built into delivery",
  "FinOps loops reducing inference cost per 1K tokens by 45%"
];

const dynamicSignal = document.querySelector("#dynamic-signal");
let signalIndex = 0;
let charIndex = 0;
let deleting = false;

function typeSignal() {
  const phrase = signals[signalIndex];
  dynamicSignal.textContent = phrase.slice(0, charIndex) || "\u00a0";

  if (!deleting && charIndex < phrase.length) {
    charIndex += 1;
    setTimeout(typeSignal, 34);
    return;
  }

  if (!deleting && charIndex === phrase.length) {
    deleting = true;
    setTimeout(typeSignal, 1500);
    return;
  }

  if (deleting && charIndex > 0) {
    charIndex -= 1;
    setTimeout(typeSignal, 18);
    return;
  }

  deleting = false;
  signalIndex = (signalIndex + 1) % signals.length;
  setTimeout(typeSignal, 240);
}

if (dynamicSignal) {
  typeSignal();
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

const metricObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;

    const target = entry.target;
    const finalValue = Number(target.dataset.count);
    const hasDecimal = !Number.isInteger(finalValue);
    const duration = 980;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = finalValue * eased;
      target.textContent = hasDecimal ? value.toFixed(1) : String(Math.round(value));
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
    metricObserver.unobserve(target);
  });
}, { threshold: 0.4 });

document.querySelectorAll("[data-count]").forEach((metric) => {
  metricObserver.observe(metric);
});

const canvas = document.querySelector("#mesh-canvas");
const ctx = canvas.getContext("2d");
let width = 0;
let height = 0;
let deviceScale = Math.min(window.devicePixelRatio || 1, 2);
let packets = [];

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  deviceScale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * deviceScale);
  canvas.height = Math.floor(height * deviceScale);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(deviceScale, 0, 0, deviceScale, 0, 0);
  const count = width < 640 ? 42 : 82;
  packets = Array.from({ length: count }, () => createPacket(true));
}

function createPacket(randomizeY = false) {
  return {
    x: Math.random() * width,
    y: randomizeY ? Math.random() * height : height + Math.random() * 140,
    vx: 0.2 + Math.random() * 0.66,
    vy: -0.15 - Math.random() * 0.44,
    size: 1 + Math.random() * 2.8,
    phase: Math.random() * Math.PI * 2,
    hue: Math.random() > 0.72 ? "255, 178, 74" : Math.random() > 0.42 ? "93, 242, 163" : "93, 220, 255"
  };
}

function drawCanvas(time) {
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1;

  packets.forEach((packet, index) => {
    const wave = Math.sin(time * 0.0011 + packet.phase) * 0.36;
    packet.x += packet.vx + wave;
    packet.y += packet.vy;

    if (packet.x > width + 24 || packet.y < -24) {
      packets[index] = createPacket(false);
      packets[index].x = -24;
      packets[index].y = height * (0.16 + Math.random() * 0.76);
      return;
    }

    ctx.beginPath();
    ctx.arc(packet.x, packet.y, packet.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${packet.hue}, 0.46)`;
    ctx.fill();

    const neighbor = packets[index + 1];
    if (neighbor) {
      const dx = packet.x - neighbor.x;
      const dy = packet.y - neighbor.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 150) {
        ctx.beginPath();
        ctx.moveTo(packet.x, packet.y);
        ctx.lineTo(neighbor.x, neighbor.y);
        ctx.strokeStyle = `rgba(${packet.hue}, ${0.14 * (1 - distance / 150)})`;
        ctx.stroke();
      }
    }
  });

  requestAnimationFrame(drawCanvas);
}

resizeCanvas();
requestAnimationFrame(drawCanvas);
window.addEventListener("resize", resizeCanvas, { passive: true });
