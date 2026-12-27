const body = document.body;
body.classList.add("js-ready");

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -24px 0px" });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

document.querySelectorAll(".menu-toggle").forEach((toggle) => {
  const menu = document.getElementById(toggle.getAttribute("aria-controls"));
  toggle.addEventListener("click", () => {
    const opening = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(opening));
    toggle.setAttribute("aria-label", opening ? "Close menu" : "Open menu");
    menu.hidden = !opening;
  });
  menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    menu.hidden = true;
  }));
});

const year = document.getElementById("current-year");
if (year) year.textContent = String(new Date().getFullYear());

if (body.dataset.page === "portfolio") {
  const grid = document.getElementById("gallery-grid");
  const count = document.getElementById("archive-count");
  const dialog = document.getElementById("lightbox");
  const fullImage = document.getElementById("lightbox-image");
  const caption = document.getElementById("lightbox-caption");
  const photos = [];
  let activeIndex = -1;
  let returnFocus = null;

  const showPhoto = (index) => {
    activeIndex = (index + photos.length) % photos.length;
    const photo = photos[activeIndex];
    fullImage.src = photo.src;
    fullImage.alt = photo.alt;
    caption.textContent = `${photo.year} · Photo ${String(activeIndex + 1).padStart(2, "0")} of ${photos.length}`;
  };

  const openPhoto = (index, trigger) => {
    returnFocus = trigger;
    showPhoto(index);
    dialog.showModal();
  };

  fetch("./data/gallery.json")
    .then((response) => {
      if (!response.ok) throw new Error(`Photo archive request failed (${response.status})`);
      return response.json();
    })
    .then((items) => {
      if (!Array.isArray(items) || items.length === 0) throw new Error("The selected photo archive is empty.");
      photos.push(...items);
      count.textContent = `${photos.length} original photographs · 2021–2026`;
      const fragment = document.createDocumentFragment();
      photos.forEach((photo, index) => {
        const card = document.createElement("button");
        card.className = "gallery-card";
        card.type = "button";
        card.style.animationDelay = `${Math.min(index % 12, 10) * 55}ms`;
        card.setAttribute("aria-label", `Open original photo from ${photo.year}, frame ${index + 1}`);
        const image = document.createElement("img");
        image.className = "gallery-photo";
        image.src = photo.src;
        image.alt = photo.alt;
        image.loading = "lazy";
        image.decoding = "async";
        image.width = photo.width;
        image.height = photo.height;
        const meta = document.createElement("span");
        meta.className = "gallery-meta";
        const date = document.createElement("span");
        date.textContent = `Archive · ${photo.year}`;
        const indexLabel = document.createElement("span");
        indexLabel.textContent = String(index + 1).padStart(2, "0");
        meta.append(date, indexLabel);
        card.append(image, meta);
        card.addEventListener("click", () => openPhoto(index, card));
        fragment.append(card);
      });
      grid.replaceChildren(fragment);
    })
    .catch((error) => {
      console.error("Could not load the local photo selection.", error);
      count.textContent = "The selected archive could not be loaded.";
      const message = document.createElement("p");
      message.className = "gallery-empty";
      message.textContent = "The original photos could not be loaded. Please check that the site is being served from its folder.";
      grid.replaceChildren(message);
    });

  document.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
  document.querySelector(".lightbox-prev").addEventListener("click", () => showPhoto(activeIndex - 1));
  document.querySelector(".lightbox-next").addEventListener("click", () => showPhoto(activeIndex + 1));
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => returnFocus?.focus());
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showPhoto(activeIndex - 1);
    if (event.key === "ArrowRight") showPhoto(activeIndex + 1);
  });
}

if (body.dataset.page === "story") {
  const stories = [
    {
      title: "The work of looking.",
      text: "A good image does not ask us to choose between what is inherited and what is becoming. It can hold both in the same frame—tradition as a living material, not a closed room.",
      source: "An imaginative reflection on art and culture; not a claim about a private event."
    },
    {
      title: "Four hours, one portrait.",
      text: "A public Threads post describes a rider who spent roughly four hours drawing Mahia’s portrait. The detail that remains is not a staged scene, but the time someone chose to give a likeness.",
      source: "Paraphrased from a small, publicly visible Threads post. Read the original context on the profile."
    },
    {
      title: "Color, carried forward.",
      text: "A color can belong to a moment, a garment, a painted surface—and still change each time it is seen. Art makes room for that movement: not a fixed answer, but a way to keep looking.",
      source: "An imaginative reflection on color and cultural memory; not a claim about Mahia’s private life."
    },
    {
      title: "A frame has many hands.",
      text: "A June 2024 Instagram post credits Mahia with body painting and Siam with photography. One image, named makers: the visible result of a practice shared across gesture, surface, and lens.",
      source: "Based on the credit visible in a public Instagram post; paraphrased, not a reconstruction of its making."
    },
    {
      title: "The archive keeps opening.",
      text: "A photograph does not finish at the moment it is made. It travels to a new viewer, gathers another reading, and makes a little more room for the work still ahead.",
      source: "An imaginative reflection on photographs and looking; not a personal recollection."
    },
    {
      title: "A practice in becoming.",
      text: "Growing up in Bangladesh, Mahia describes art and culture as central to her life. Her path was not easy; she says her family and community became supportive, and that she hopes to aim higher.",
      source: "A concise retelling of biographical details supplied for this portfolio."
    }
  ];

  const title = document.getElementById("story-title");
  const text = document.getElementById("story-text");
  const source = document.getElementById("story-source");
  const indexLabel = document.getElementById("story-index");
  const nextButton = document.getElementById("story-next");
  const voiceButton = document.getElementById("story-voice");
  const voiceLabel = document.getElementById("voice-label");
  const voiceNote = document.getElementById("voice-note");
  const quietButton = document.getElementById("quiet-toggle");
  let activeStoryIndex = 0;
  let utterance = null;

  const resetNarration = () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    voiceButton.setAttribute("aria-pressed", "false");
    voiceLabel.textContent = "Read aloud";
  };

  const renderStory = (index) => {
    resetNarration();
    activeStoryIndex = index;
    const story = stories[index];
    title.replaceChildren(document.createTextNode(story.title.slice(0, story.title.lastIndexOf(" "))));
    const finalWord = document.createElement("em");
    finalWord.textContent = story.title.slice(story.title.lastIndexOf(" ") + 1);
    title.append(" ", finalWord);
    text.textContent = story.text;
    source.textContent = story.source;
    indexLabel.textContent = `FRAGMENT ${String(index + 1).padStart(2, "0")}`;
  };

  nextButton.addEventListener("click", () => {
    const options = stories.map((_, index) => index).filter((index) => index !== activeStoryIndex);
    renderStory(options[Math.floor(Math.random() * options.length)]);
  });

  voiceButton.addEventListener("click", () => {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      voiceNote.textContent = "This browser does not support speech synthesis. The story is available to read above.";
      return;
    }
    if (voiceButton.getAttribute("aria-pressed") === "true") {
      resetNarration();
      return;
    }
    window.speechSynthesis.cancel();
    utterance = new SpeechSynthesisUtterance(`${title.textContent}. ${text.textContent}`);
    utterance.rate = 0.92;
    utterance.pitch = 0.96;
    utterance.onend = resetNarration;
    utterance.onerror = resetNarration;
    window.speechSynthesis.speak(utterance);
    voiceButton.setAttribute("aria-pressed", "true");
    voiceLabel.textContent = "Stop narration";
    voiceNote.textContent = "Narration is using a browser-provided voice; the available voice varies by device.";
  });
  quietButton.addEventListener("click", () => {
    const quiet = quietButton.getAttribute("aria-pressed") !== "true";
    quietButton.setAttribute("aria-pressed", String(quiet));
    quietButton.innerHTML = quiet ? 'Atmosphere softened <span aria-hidden="true">◌</span>' : 'Quiet the atmosphere <span aria-hidden="true">◌</span>';
    body.classList.toggle("quiet-mode", quiet);
  });
  window.addEventListener("pagehide", resetNarration);
}
