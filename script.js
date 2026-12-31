const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pencil = document.createElement("span");
pencil.className = "pencil";
pencil.setAttribute("aria-hidden", "true");
document.body.append(pencil);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const showPencil = (x, y) => {
  pencil.classList.add("is-on");
  pencil.style.left = `${x}px`;
  pencil.style.top = `${y}px`;
};

const hidePencil = () => {
  pencil.classList.remove("is-on");
};

const wrapLines = (element) => {
  if (!element || element.dataset.scribbleReady) return [];
  const tokens = [];

  const collect = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (part) tokens.push({ type: "text", value: part });
      });
      return;
    }

    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "A") {
      tokens.push({ type: "link", node: node.cloneNode(true) });
      return;
    }

    node.childNodes.forEach(collect);
  };

  element.childNodes.forEach(collect);
  element.textContent = "";

  const probes = tokens.map((token) => {
    const probe = document.createElement("span");
    probe.className = "scribble-probe";
    if (token.type === "link") {
      probe.append(token.node.cloneNode(true));
    } else {
      probe.textContent = token.value;
    }
    element.append(probe);
    return probe;
  });

  const lines = [];
  probes.forEach((probe, index) => {
    const top = Math.round(probe.getBoundingClientRect().top);
    const last = lines[lines.length - 1];
    if (!last || Math.abs(last.top - top) > 4) {
      lines.push({ top, tokens: [tokens[index]] });
    } else {
      last.tokens.push(tokens[index]);
    }
  });

  element.textContent = "";
  const lineNodes = lines.map((line) => {
    const lineNode = document.createElement("span");
    lineNode.className = "scribble-line";
    line.tokens.forEach((token) => {
      if (token.type === "link") {
        lineNode.append(token.node.cloneNode(true));
      } else {
        lineNode.append(token.value);
      }
    });
    element.append(lineNode);
    return lineNode;
  });

  element.dataset.scribbleReady = "true";
  return lineNodes;
};

const jaggedClip = (progress) => {
  const x = Math.max(0, Math.min(100, progress * 100));
  const edge = (offset) => Math.max(0, Math.min(100, x + offset));
  return `polygon(0% 0%, ${edge(1.6)}% 0%, ${edge(-1.1)}% 22%, ${edge(2.2)}% 48%, ${edge(-0.8)}% 74%, ${edge(1.4)}% 100%, 0% 100%)`;
};

const finishLine = (line) => {
  line.classList.remove("is-drawing");
  line.classList.add("is-drawn");
  line.style.removeProperty("clip-path");
};

const scribbleLine = async (line) => {
  if (line.classList.contains("is-drawn")) return;

  const startRect = line.getBoundingClientRect();
  if (startRect.bottom < 8 || startRect.top > window.innerHeight - 8) {
    finishLine(line);
    return;
  }

  const duration = Math.max(240, Math.min(780, startRect.width * 1.85));
  const start = performance.now();
  line.classList.add("is-drawing");

  await new Promise((resolve) => {
    const tick = (now) => {
      const rect = line.getBoundingClientRect();
      if (rect.bottom < 8 || rect.top > window.innerHeight - 8) {
        finishLine(line);
        resolve();
        return;
      }

      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 2;
      const wobble = Math.sin(progress * 46) * 2.4;
      const bounce = Math.cos(progress * 33) * 2.1;
      line.style.clipPath = jaggedClip(eased);
      showPencil(
        rect.left + rect.width * eased + wobble,
        rect.top + rect.height * 0.7 + bounce
      );

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        resolve();
      }
    };
    requestAnimationFrame(tick);
  });

  finishLine(line);
};

const scribbleElement = async (element) => {
  if (!element || element.dataset.scribbleDone) return;
  element.dataset.scribbleDone = "true";
  const lines = element.dataset.scribbleReady
    ? [...element.querySelectorAll(".scribble-line")]
    : wrapLines(element);
  for (const line of lines) {
    await scribbleLine(line);
    await wait(28);
  }
  element.classList.add("is-drawn");
};

const prepareAll = () => {
  document.querySelectorAll("h1, h2, .page > p, li, figcaption").forEach((element) => {
    wrapLines(element);
  });
};

let scribbleQueue = Promise.resolve();
let pendingScribbles = 0;
const enqueueScribble = (element) => {
  pendingScribbles += 1;
  scribbleQueue = scribbleQueue.then(async () => {
    await scribbleElement(element);
    pendingScribbles -= 1;
    if (pendingScribbles === 0) hidePencil();
  });
  return scribbleQueue;
};

const drawPostit = async () => {
  const postit = document.querySelector(".postit");
  if (!postit) return;
  postit.classList.add("is-drawing");
  const rect = postit.getBoundingClientRect();
  showPencil(rect.left + 18, rect.top + 24);
  await wait(700);
  const caption = postit.querySelector("figcaption");
  await scribbleElement(caption);
  postit.classList.add("is-drawn");
};

const drawMarks = () => {
  document.querySelectorAll(".mark").forEach((mark, index) => {
    setTimeout(() => {
      mark.classList.add("is-drawing", "is-drawn");
    }, 180 + index * 140);
  });
};

const playIntro = async () => {
  if (reduceMotion) {
    document.documentElement.classList.remove("scribble-ready");
    return;
  }

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  await drawPostit();
  drawMarks();
  await enqueueScribble(document.querySelector("h1"));

  const intro = [...document.querySelectorAll(".page > p")];
  for (const paragraph of intro) {
    const rect = paragraph.getBoundingClientRect();
    if (rect.top < window.innerHeight - 40) {
      await enqueueScribble(paragraph);
    }
  }
};

const scribbleTargets = () => [
  ...document.querySelectorAll("h2, li, .page > p"),
];

const drawReached = () => {
  scribbleTargets()
    .filter((element) => !element.dataset.scribbleDone)
    .filter((element) => element.getBoundingClientRect().top < window.innerHeight - 24)
    .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
    .forEach((element) => {
      if (element.dataset.scribbleQueued) return;
      element.dataset.scribbleQueued = "true";
      enqueueScribble(element);
    });
};

const watchScroll = () => {
  if (reduceMotion) return;

  const observer = new IntersectionObserver(
    () => {
      drawReached();
    },
    { threshold: 0.15, rootMargin: "0px 0px -4% 0px" }
  );

  scribbleTargets().forEach((element) => {
    if (!element.dataset.scribbleDone) observer.observe(element);
  });

  window.addEventListener("scroll", drawReached, { passive: true });
  window.addEventListener("resize", drawReached);
  drawReached();
};

const start = async () => {
  if (reduceMotion) {
    document.documentElement.classList.remove("scribble-ready");
    return;
  }
  document.documentElement.classList.add("scribble-ready");
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  prepareAll();
  await playIntro();
  watchScroll();
};

start();
