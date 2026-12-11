const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function typeGreeting() {
  const greeting = document.querySelector("[data-typing]");
  if (!greeting || reducedMotion.matches) return;

  // Reserve each line's final size so the About copy stays in place while typing.
  const lines = Array.from(greeting.children, (line) => {
    const text = line.textContent;
    const space = document.createElement("span");
    const output = document.createElement("span");

    line.classList.add("typing-heading");
    space.className = "typing-space";
    space.textContent = text;
    output.className = "typing-text";

    line.replaceChildren(space, output);
    return { text, output };
  });

  function typeLine(lineIndex) {
    const line = lines[lineIndex];
    if (!line) return;

    let position = 0;
    line.output.classList.add("typing-caret");

    function typeCharacter() {
      position += 1;
      line.output.textContent = line.text.slice(0, position);

      if (position < line.text.length && !reducedMotion.matches) {
        window.setTimeout(typeCharacter, 105);
        return;
      }

      line.output.textContent = line.text;
      if (lineIndex === lines.length - 1) {
        line.output.classList.add("typing-finished");
      } else {
        line.output.classList.remove("typing-caret");
        typeLine(lineIndex + 1);
      }
    }

    typeCharacter();
  }

  window.setTimeout(() => typeLine(0), 125);
}

function addPencilTrail() {
  if (!window.matchMedia("(any-pointer: fine)").matches) return;

  const canvas = document.createElement("canvas");
  const ink = canvas.getContext("2d");
  if (!ink) return;

  const duration = 235;
  let points = [];
  let frame = 0;

  canvas.className = "pencil-trail";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);

  function clearTrail() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    points = [];
    ink.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  function resizeCanvas() {
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * density);
    canvas.height = Math.round(window.innerHeight * density);
    clearTrail();

    ink.setTransform(density, 0, 0, density, 0, 0);
    ink.lineCap = "round";
    ink.lineJoin = "round";
    ink.lineWidth = 1.3;
  }

  function drawTrail(now) {
    frame = 0;
    ink.clearRect(0, 0, window.innerWidth, window.innerHeight);
    points = points.filter((point) => now - point.time < duration);

    for (let index = 1; index < points.length; index += 1) {
      const start = points[index - 1];
      const end = points[index];
      const opacity = 0.36 * Math.max(0, 1 - (now - start.time) / duration);

      ink.strokeStyle = `rgba(72, 64, 54, ${opacity})`;
      ink.beginPath();
      ink.moveTo(start.x, start.y);
      ink.lineTo(end.x, end.y);
      ink.stroke();
    }

    if (points.length) frame = window.requestAnimationFrame(drawTrail);
  }

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || reducedMotion.matches) return;

    points.push({ x: event.clientX, y: event.clientY, time: performance.now() });
    if (!frame) frame = window.requestAnimationFrame(drawTrail);
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", clearTrail);
  window.addEventListener("blur", clearTrail);
  window.addEventListener("resize", resizeCanvas);
  reducedMotion.addEventListener("change", clearTrail);
  resizeCanvas();
}

const previousSection = new Map([
  ["#projects", "projects.html"],
  ["#skills", "skills.html"],
]);

const destination = document.body.classList.contains("about-page") && previousSection.get(location.hash);
if (destination) {
  location.replace(destination);
} else {
  typeGreeting();
  addPencilTrail();
}
