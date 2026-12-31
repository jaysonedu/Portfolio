const nav = document.getElementById("site-nav");
const toggle = document.querySelector(".nav-toggle");
const year = document.getElementById("year");
const sectionLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
const sections = sectionLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (year) {
  year.textContent = String(new Date().getFullYear());
}

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  sectionLinks.forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    });
  });
}

const setCurrent = () => {
  const fromTop = window.scrollY + 120;
  let currentId = "";

  sections.forEach((section) => {
    if (section.offsetTop <= fromTop) {
      currentId = section.id;
    }
  });

  sectionLinks.forEach((link) => {
    const isCurrent = link.getAttribute("href") === `#${currentId}`;
    if (isCurrent) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

window.addEventListener("scroll", setCurrent, { passive: true });
setCurrent();

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const writeLetters = async (element, delay = 42) => {
  if (!element) return;
  const text = element.textContent;
  element.setAttribute("aria-label", text);
  element.textContent = "";

  const caret = document.createElement("span");
  caret.className = "chalk-caret";
  caret.setAttribute("aria-hidden", "true");

  [...text].forEach((character) => {
    const letter = document.createElement("span");
    letter.className = "chalk-letter";
    letter.textContent = character;
    element.append(letter);
  });

  element.append(caret);

  for (const letter of element.querySelectorAll(".chalk-letter")) {
    letter.classList.add("is-written");
    await wait(characterDelay(letter.textContent, delay));
  }

  caret.remove();
};

const characterDelay = (character, base) => {
  if (character === " ") return base * 0.45;
  if (".,;:".includes(character)) return base * 1.6;
  return base + Math.random() * 18;
};

const drawIn = (element) => {
  if (!element) return;
  element.classList.remove("is-waiting");
  element.classList.add("is-drawn");
};

const prepareWrites = () => {
  document.querySelectorAll("[data-chalk-draw]").forEach((element) => {
    element.classList.add("is-waiting");
  });
};

const playIntro = async () => {
  if (reduceMotion) {
    document.querySelectorAll("[data-chalk-draw]").forEach((element) => {
      element.classList.remove("is-waiting");
    });
    return;
  }

  prepareWrites();
  const name = document.querySelector("[data-chalk-write='name']");
  if (name) name.style.visibility = "hidden";
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  if (name) name.style.visibility = "visible";
  await writeLetters(name, 70);
  await wait(120);
  drawIn(document.querySelector("[data-chalk-draw='kicker']"));
  await wait(280);
  drawIn(document.querySelector("[data-chalk-draw='role']"));
  await wait(220);
  drawIn(document.querySelector("[data-chalk-draw='copy']"));
  await wait(180);
  document.querySelectorAll("[data-chalk-draw='hero']").forEach((element, index) => {
    setTimeout(() => drawIn(element), index * 90);
  });
};

const watchHeadings = () => {
  const headings = [...document.querySelectorAll("[data-chalk-write='heading']")];
  if (reduceMotion || headings.length === 0) return;

  headings.forEach((heading) => {
    heading.dataset.chalkText = heading.textContent;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || entry.target.dataset.chalkDone) return;
        entry.target.dataset.chalkDone = "true";
        writeLetters(entry.target, 48);
      });
    },
    { threshold: 0.35 }
  );

  headings.forEach((heading) => observer.observe(heading));
};

playIntro();
watchHeadings();
