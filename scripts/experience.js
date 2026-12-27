const body = document.body;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
body.classList.add("experience-ready");

const revealTargets = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  revealTargets.forEach((element) => revealObserver.observe(element));
} else {
  revealTargets.forEach((element) => element.classList.add("is-visible"));
}

const masthead = document.querySelector(".masthead");
const progressFill = document.getElementById("read-progress-fill");
let scrollFrame = 0;
const updateScrollState = () => {
  scrollFrame = 0;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
  if (progressFill) progressFill.style.width = `${progress * 100}%`;
  masthead?.classList.toggle("is-stuck", window.scrollY > 45);
};
window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(updateScrollState);
}, { passive: true });
window.addEventListener("load", updateScrollState, { once: true });
updateScrollState();

const mobileMenu = document.getElementById("mobile-menu");
const menuToggle = document.getElementById("menu-toggle");
const closeMobileMenu = (restoreFocus = false) => {
  if (!mobileMenu || mobileMenu.hidden) return;
  mobileMenu.hidden = true;
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Open navigation");
  if (restoreFocus) menuToggle?.focus();
};

menuToggle?.addEventListener("click", () => {
  const opening = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(opening));
  menuToggle.setAttribute("aria-label", opening ? "Close navigation" : "Open navigation");
  if (mobileMenu) mobileMenu.hidden = !opening;
});
mobileMenu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => closeMobileMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileMenu && !mobileMenu.hidden) closeMobileMenu(true);
});

const entryScreen = document.getElementById("entry-screen");
const enterButton = document.getElementById("enter-hall");
const openHall = document.getElementById("open-hall");
if (entryScreen && enterButton && openHall) {
  let timer;
  const finish = () => {
    clearTimeout(timer);
    entryScreen.hidden = true;
    entryScreen.classList.remove("is-leaving");
    document.body.classList.remove("entry-active");
    document.getElementById("first-room")?.scrollIntoView({behavior: reduceMotion ? "instant" : "smooth"});
    document.getElementById("first-room-title")?.setAttribute("tabindex","-1");
    document.getElementById("first-room-title")?.focus({preventScroll:true});
  };
  openHall.addEventListener("click", () => {
    if (reduceMotion) { finish(); return; }
    entryScreen.hidden = false;
    document.body.classList.add("entry-active");
    enterButton.focus();
    requestAnimationFrame(() => requestAnimationFrame(() => entryScreen.classList.add("is-leaving")));
    timer = setTimeout(finish, 2300);
  });
  enterButton.addEventListener("click", finish);
  entryScreen.addEventListener("keydown", e => { if (e.key === "Escape") finish(); });
}

const sceneStacks = [...document.querySelectorAll(".scene-stack")];
sceneStacks.forEach((stack) => {
  let queued = false;
  let pointerX = 0;
  let pointerY = 0;
  stack.addEventListener("pointermove", (event) => {
    const bounds = stack.getBoundingClientRect();
    pointerX = event.clientX - bounds.left;
    pointerY = event.clientY - bounds.top;
    if (body.classList.contains("lantern-on")) {
      stack.style.setProperty("--light-x", `${pointerX}px`);
      stack.style.setProperty("--light-y", `${pointerY}px`);
    }
    if (event.pointerType !== "mouse" || reduceMotion || queued) return;
    queued = true;
    requestAnimationFrame(() => {
      stack.style.setProperty("--parallax-x", `${((pointerX / bounds.width) - 0.5) * -10}px`);
      stack.style.setProperty("--parallax-y", `${((pointerY / bounds.height) - 0.5) * -7}px`);
      queued = false;
    });
  }, { passive: true });
  stack.addEventListener("pointerleave", () => {
    if (reduceMotion) return;
    stack.style.setProperty("--parallax-x", "0px");
    stack.style.setProperty("--parallax-y", "0px");
  });
});

document.querySelectorAll(".light-responsive-frame").forEach((frame) => {
  frame.addEventListener("pointermove", (event) => {
    const bounds = frame.getBoundingClientRect();
    frame.style.setProperty("--frame-light-x", `${event.clientX - bounds.left}px`);
    frame.style.setProperty("--frame-light-y", `${event.clientY - bounds.top}px`);
  }, { passive: true });
  frame.addEventListener("pointerleave", () => {
    frame.style.setProperty("--frame-light-x", "50%");
    frame.style.setProperty("--frame-light-y", "50%");
  }, { passive: true });
});

const themeToggle = document.getElementById("lantern-toggle");
const applyTheme = (theme) => {
  body.classList.toggle("day-theme", theme === "day");
  themeToggle?.setAttribute("aria-label", `Switch to ${theme === "day" ? "night" : "day"} mode`);
  const label = themeToggle?.querySelector(".tool-state");
  if (label) label.textContent = theme === "day" ? "Day" : "Night";
};
let savedTheme;
try { savedTheme = localStorage.getItem("mahia-theme"); } catch {}
const hour = new Date().getHours();
applyTheme(savedTheme === "day" || savedTheme === "night" ? savedTheme : hour >= 7 && hour < 18 ? "day" : "night");
themeToggle?.addEventListener("click", () => {
  const next = body.classList.contains("day-theme") ? "night" : "day";
  applyTheme(next);
  try { localStorage.setItem("mahia-theme", next); } catch {}
});

const heroScene = document.querySelector(".hero-scene");
if (heroScene && !reduceMotion) {
  let scheduled = false;
  const update = () => {
    scheduled = false;
    const rect = heroScene.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (80 - rect.top) / Math.max(1, rect.height * .8)));
    heroScene.style.setProperty("--scene-blend", String(progress));
  };
  addEventListener("scroll", () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
  }, {passive:true});
  addEventListener("resize", update);
  update();
}

const stormToggle = document.getElementById("storm-toggle");
const stormState = document.getElementById("storm-state");
if (stormToggle) {
  if (reduceMotion) {
    body.classList.remove("storm-on");
    stormToggle.setAttribute("aria-pressed", "false");
    if (stormState) stormState.textContent = "CALM";
  }
  stormToggle.addEventListener("click", () => {
    const active = !body.classList.contains("storm-on");
    body.classList.toggle("storm-on", active);
    stormToggle.setAttribute("aria-pressed", String(active));
    stormToggle.setAttribute("aria-label", active ? "Turn off storm rain and distant lightning" : "Turn on storm rain and distant lightning");
    if (stormState) stormState.textContent = active ? "ON" : "CALM";
  });
}

const interlude = document.querySelector(".interlude");
if (interlude && "IntersectionObserver" in window) {
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const image = entry.target.querySelector("img[data-scene-src]");
      if (image) {
        image.addEventListener("load", () => image.classList.add("is-loaded"), { once: true });
        image.addEventListener("error", () => { entry.target.dataset.imageState = "unavailable"; }, { once: true });
        image.src = image.dataset.sceneSrc;
        image.removeAttribute("data-scene-src");
      }
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "240px 0px" });
  imageObserver.observe(interlude);
} else if (interlude) {
  const image = interlude.querySelector("img[data-scene-src]");
  if (image) image.src = image.dataset.sceneSrc;
}

const roomRecords = [
  {
    tab: "door-pigment",
    overline: "FIELD NOTE 01 / BODY PAINTING",
    titleBefore: "Color, held",
    titleAccent: "in motion.",
    description: "Body painting is one of the roles named in Mahia's public profile. The source photograph stays intact; the atmosphere belongs to the room around it.",
    source: "ORIGINAL PHOTO · SUPPLIED LOCAL ARCHIVE",
    caption: "ARCHIVE FRAGMENT 01",
    image: "./public/photos/mahya_nazzz_post_2026-06-14_3919433991035712661.jpg",
    alt: "Original archive photograph from Mahia Naz's visual archive, 2026.",
    width: 1242,
    height: 1648
  },
  {
    tab: "door-portrait",
    overline: "FIELD NOTE 02 / IMAGE",
    titleBefore: "The image",
    titleAccent: "holds still.",
    description: "A portrait is an encounter between a maker and a frame. Here the photograph is a source object, not a surface to repaint or reinterpret.",
    source: "ORIGINAL PHOTO · SUPPLIED LOCAL ARCHIVE",
    caption: "ARCHIVE FRAGMENT 02",
    image: "./public/photos/mahya_nazzz_post_2024-06-07_3385185147618626681.jpg",
    alt: "Original archive photograph from Mahia Naz's visual archive, 2024.",
    width: 1440,
    height: 1800
  },
  {
    tab: "door-fashion",
    overline: "FIELD NOTE 03 / FORM",
    titleBefore: "A shape",
    titleAccent: "becomes a story.",
    description: "Fashion model is another role named on the public profile. This room follows form and image without inventing a scene behind the photograph.",
    source: "ORIGINAL PHOTO · SUPPLIED LOCAL ARCHIVE",
    caption: "ARCHIVE FRAGMENT 03",
    image: "./public/photos/mahya_nazzz_post_2021-08-09_2636244928725038942.jpg",
    alt: "Original archive photograph from Mahia Naz's visual archive, 2021.",
    width: 960,
    height: 1200
  }
];

const roomTabs = [...document.querySelectorAll(".room-door")];
const roomPanel = document.getElementById("room-panel");
const roomImage = document.getElementById("panel-image");
let activeRoom = 0;
let imageRevision = 0;
const setRoom = (index, focusTab = false) => {
  if (!roomTabs.length || !roomImage) return;
  activeRoom = (index + roomRecords.length) % roomRecords.length;
  const record = roomRecords[activeRoom];
  roomTabs.forEach((tab, tabIndex) => {
    const selected = tabIndex === activeRoom;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected && focusTab) tab.focus();
  });
  roomPanel?.setAttribute("aria-labelledby", record.tab);
  document.getElementById("panel-overline").textContent = record.overline;
  const panelTitle = document.getElementById("panel-title");
  panelTitle.replaceChildren(document.createTextNode(`${record.titleBefore} `));
  const accent = document.createElement("em");
  accent.textContent = record.titleAccent;
  panelTitle.append(accent);
  document.getElementById("panel-description").textContent = record.description;
  document.getElementById("panel-source").textContent = record.source;
  document.getElementById("panel-caption").textContent = record.caption;
  const countText = `${String(activeRoom + 1).padStart(2, "0")} / 03`;
  document.getElementById("panel-count").textContent = countText;
  const doorFootCount = document.getElementById("door-foot-count");
  if (doorFootCount) doorFootCount.textContent = countText;
  document.getElementById("room-progress").innerHTML = `${String(activeRoom + 1).padStart(2, "0")} <i>—</i> 03`;

  const revision = ++imageRevision;
  if (roomImage.getAttribute("src") === record.image) {
    roomImage.alt = record.alt;
    return;
  }
  roomImage.classList.add("is-changing");
  const nextImage = new Image();
  nextImage.decoding = "async";
  nextImage.onload = () => {
    if (revision !== imageRevision) return;
    roomImage.src = record.image;
    roomImage.alt = record.alt;
    roomImage.width = record.width;
    roomImage.height = record.height;
    roomImage.classList.remove("is-changing");
  };
  nextImage.onerror = () => {
    if (revision !== imageRevision) return;
    roomImage.classList.remove("is-changing");
    document.getElementById("panel-source").textContent = "THIS ARCHIVE PHOTOGRAPH COULD NOT BE LOADED";
  };
  nextImage.src = record.image;
};
roomTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => setRoom(index));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home") setRoom(0, true);
    else if (event.key === "End") setRoom(roomTabs.length - 1, true);
    else setRoom(activeRoom + (event.key === "ArrowRight" ? 1 : -1), true);
  });
});
document.getElementById("room-previous")?.addEventListener("click", () => setRoom(activeRoom - 1));
document.getElementById("room-next")?.addEventListener("click", () => setRoom(activeRoom + 1));

const attachSwipe = (element, onSwipe) => {
  if (!element) return;
  let origin = null;
  element.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") origin = { x: event.clientX, y: event.clientY };
  });
  element.addEventListener("pointerup", (event) => {
    if (!origin || event.pointerType !== "touch") return;
    const horizontal = event.clientX - origin.x;
    const vertical = event.clientY - origin.y;
    if (Math.abs(horizontal) > 48 && Math.abs(horizontal) > Math.abs(vertical) * 1.2) {
      onSwipe(horizontal < 0 ? 1 : -1);
    }
    origin = null;
  });
  element.addEventListener("pointercancel", () => { origin = null; });
};

attachSwipe(roomPanel, (dir) => setRoom(activeRoom + dir));

const fragments = [
  { year: "2021", file: "mahya_nazzz_post_2021-08-09_2636244928725038942.jpg", width: 960, height: 1200 },
  { year: "2024", file: "mahya_nazzz_post_2024-06-07_3385185147618626681.jpg", width: 1440, height: 1800 },
  { year: "2024", file: "mahya_nazzz_post_2024-09-21_3462129919705662286.jpg", width: 1440, height: 1794 },
  { year: "2026", file: "mahya_nazzz_post_2026-01-21_3814401554380955668.jpg", width: 1440, height: 1914 },
  { year: "2026", file: "mahya_nazzz_post_2026-01-21_3814401554515225030.jpg", width: 1440, height: 1914 },
  { year: "2026", file: "mahya_nazzz_post_2026-06-14_3919433991035712661.jpg", width: 1242, height: 1648 }
];
let activeFragment = 0;
let fragmentRevision = 0;
const fragmentImage = document.getElementById("fragment-image");
const showFragment = (index) => {
  if (!fragmentImage) return;
  activeFragment = (index + fragments.length) % fragments.length;
  const item = fragments[activeFragment];
  const revision = ++fragmentRevision;
  fragmentImage.classList.add("is-changing");
  const nextImage = new Image();
  nextImage.decoding = "async";
  nextImage.onload = () => {
    if (revision !== fragmentRevision) return;
    fragmentImage.src = `./public/photos/${item.file}`;
    fragmentImage.alt = `Original archive photograph from ${item.year}.`;
    fragmentImage.width = item.width;
    fragmentImage.height = item.height;
    fragmentImage.classList.remove("is-changing");
    document.getElementById("fragment-date").textContent = `${item.year} · SOURCE PHOTOGRAPH`;
    document.getElementById("fragment-number").textContent = `OBJECT ${String(activeFragment + 1).padStart(2, "0")}`;
    document.getElementById("fragment-count").textContent = `${String(activeFragment + 1).padStart(2, "0")} / ${String(fragments.length).padStart(2, "0")}`;
  };
  nextImage.onerror = () => {
    if (revision !== fragmentRevision) return;
    fragmentImage.classList.remove("is-changing");
    document.getElementById("fragment-date").textContent = "THIS ARCHIVE PHOTOGRAPH COULD NOT BE LOADED";
  };
  nextImage.src = `./public/photos/${item.file}`;
};
document.getElementById("fragment-prev")?.addEventListener("click", () => showFragment(activeFragment - 1));
document.getElementById("fragment-next")?.addEventListener("click", () => showFragment(activeFragment + 1));
attachSwipe(document.getElementById("fragment-frame"), (dir) => showFragment(activeFragment + dir));

if (body.dataset.page === "story") {
  const stories = [
    {
      overline: "IMAGINATIVE REFLECTION",
      first: "The room", second: "keeps", accent: "changing.",
      text: "A ruined studio is only a way into the picture. The art is not the storm around it; it is the act of looking closely, then deciding what to carry forward.",
      source: "An imaginative reflection on art and culture, not a private memory."
    },
    {
      overline: "PUBLIC THREADS ANECDOTE",
      first: "A picture", second: "can hold", accent: "time.",
      text: "One public Threads post describes a rider who spent about four hours drawing Mahia's portrait. No scene needs to be added: the time itself is the remarkable detail.",
      source: "Paraphrase of a small, publicly visible Threads post. The profile offers only a partial view."
    },
    {
      overline: "PUBLIC PROFILE / BODY PAINTING",
      first: "The body", second: "becomes", accent: "canvas.",
      text: "The public profile identifies body painting as one of Mahia's creative roles. A painted surface can hold a design only for a moment, while its photograph lets that image travel.",
      source: "A reflection grounded in a public profile fact; no particular shoot is reconstructed."
    },
    {
      overline: "USER-SUPPLIED BIOGRAPHY",
      first: "A life", second: "keeps", accent: "reaching.",
      text: "Growing up in Bangladesh, Mahia describes art and culture as central to her life. Pursuing art was not easy; family and community became supportive. She hopes to aim higher.",
      source: "A concise retelling of biographical details supplied for this portfolio."
    },
    {
      overline: "PUBLIC INSTAGRAM CREDIT",
      first: "The frame", second: "is never", accent: "alone.",
      text: "A June 2024 Instagram post credits Mahia with body painting and Siam with photography. The visible image belongs to a practice shared across hands and forms of attention.",
      source: "Paraphrase of a credit visible on the public profile, not a reconstruction of its making."
    },
    {
      overline: "SUPPLIED LANDSCAPE / ARTWORK",
      first: "A landscape", second: "holds", accent: "weather.",
      text: "The moonlit landscape supplied for this portfolio is an illustration, not a record of a real place or event. Its ruins and storm-light belong to the artwork, where atmosphere can suggest a feeling without claiming a memory.",
      source: "A source note about the supplied illustration; the scene is presented as artwork, not biography."
    }
  ];
  const storyArticle = document.querySelector(".story-instrument");
  const storyHeading = document.getElementById("story-heading");
  const storyProse = document.getElementById("story-prose");
  const storySource = document.getElementById("story-source");
  const voiceButton = document.getElementById("story-voice");
  const voiceLabel = document.getElementById("voice-label");
  const voiceNote = document.getElementById("voice-note");
  let activeStory = 0;

  const stopNarration = () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    voiceButton?.setAttribute("aria-pressed", "false");
    if (voiceLabel) voiceLabel.textContent = "READ ALOUD";
  };
  const renderStory = (index) => {
    stopNarration();
    activeStory = (index + stories.length) % stories.length;
    const item = stories[activeStory];
    storyArticle.classList.add("is-changing");
    storyHeading.replaceChildren(document.createTextNode(`${item.first} `));
    storyHeading.append(document.createElement("br"), document.createTextNode(`${item.second} `));
    const emphasis = document.createElement("em");
    emphasis.textContent = item.accent;
    storyHeading.append(emphasis);
    storyProse.textContent = item.text;
    storySource.textContent = item.source;
    voiceNote.textContent = "Optional speech uses the browser's own voice, not Mahia's. Nothing plays until you ask.";
    document.getElementById("story-number").textContent = `FRAGMENT ${String(activeStory + 1).padStart(2, "0")}`;
    document.getElementById("story-kind").textContent = item.overline;
    document.querySelectorAll("[data-story-index]").forEach((button) => {
      const selected = Number(button.dataset.storyIndex) === activeStory;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    window.setTimeout(() => storyArticle.classList.remove("is-changing"), 180);
  };

  const initialStory = Math.floor(Math.random() * stories.length);
  renderStory(initialStory);
  document.querySelectorAll("[data-story-index]").forEach((button) => {
    button.addEventListener("click", () => renderStory(Number(button.dataset.storyIndex)));
  });
  document.getElementById("story-draw")?.addEventListener("click", () => {
    const nextOptions = stories.map((_, index) => index).filter((index) => index !== activeStory);
    renderStory(nextOptions[Math.floor(Math.random() * nextOptions.length)]);
  });
  voiceButton?.addEventListener("click", () => {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      voiceNote.textContent = "This browser does not support speech synthesis. The selected fragment remains available to read.";
      return;
    }
    if (voiceButton.getAttribute("aria-pressed") === "true") {
      stopNarration();
      return;
    }
    const narration = new window.SpeechSynthesisUtterance(`${storyHeading.textContent}. ${storyProse.textContent}`);
    narration.rate = 0.91;
    narration.pitch = 0.94;
    narration.onend = stopNarration;
    narration.onerror = stopNarration;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(narration);
    voiceButton.setAttribute("aria-pressed", "true");
    voiceLabel.textContent = "STOP NARRATION";
    voiceNote.textContent = "Browser voice is active. Its sound varies by device; it is not Mahia's voice.";
  });
  window.addEventListener("pagehide", stopNarration);
}
