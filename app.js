const introFilm = document.querySelector(".intro-film");
if (introFilm) {
  const startButton = document.querySelector(".film-start");
  async function startFilm() {
    try {
      await introFilm.play();
    } catch (error) {
      if (error.name !== "NotAllowedError") return;
      introFilm.muted = true;
      startButton.hidden = false;
      try {
        await introFilm.play();
      } catch (mutedError) {
        if (mutedError.name === "NotAllowedError") startButton.textContent = "Reproducir con sonido";
      }
    }
  }

  startButton.addEventListener("click", () => {
    introFilm.muted = false;
    introFilm.play().then(() => { startButton.hidden = true; }).catch(() => {
      startButton.hidden = false;
      startButton.textContent = "Reproducir con sonido";
    });
  });
  introFilm.addEventListener("volumechange", () => {
    if (!introFilm.muted && !introFilm.paused) startButton.hidden = true;
  });
  introFilm.addEventListener("playing", () => {
    if (!introFilm.muted) startButton.hidden = true;
  });

  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.disconnect();
      if (introFilm.paused && introFilm.currentTime === 0) startFilm();
    }
  });
  observer.observe(introFilm);
}

if (document.querySelector(".hero") && location.hash === "#coleccion") {
  location.replace("coleccion.html#coleccion");
}
const preview = document.querySelector("#preview");
if (preview) {
  const image = preview.querySelector("img");
  const title = preview.querySelector("h2");
  const outfit = preview.querySelector("#preview-outfit");
  const controls = preview.querySelector(".preview-controls");
  const position = preview.querySelector("#preview-position");
  const fabric = preview.querySelector("#garment-fabric");
  const cut = preview.querySelector("#garment-cut");
  const options = preview.querySelector("#garment-options");
  let activeGarments = [];
  let activeIndex = 0;

  function showGarment(index) {
    activeIndex = index;
    const garment = activeGarments[index];
    const name = garment.querySelector("h4").textContent;
    const [fabricCopy, cutCopy] = garment.querySelectorAll("dd");
    title.textContent = name;
    image.alt = name + " · lámina de la prenda";
    image.src = garment.querySelector("img").getAttribute("src");
    fabric.textContent = fabricCopy.textContent;
    cut.textContent = cutCopy.textContent;
    position.textContent = (index + 1) + " / " + activeGarments.length;
    [...options.children].forEach((button, buttonIndex) => {
      button.setAttribute("aria-pressed", String(index === buttonIndex));
    });
  }

  function stepGarment(step) {
    const total = activeGarments.length;
    showGarment((activeIndex + step + total) % total);
  }

  function openGarments(section, index) {
    const garments = section.querySelector(".outfit-garments")?.content ?? section;
    activeGarments = [...garments.querySelectorAll(".inline-garment")];
    outfit.textContent = section.querySelector(".dossier-heading h2").textContent;
    const multiple = activeGarments.length > 1;
    controls.hidden = !multiple;
    options.hidden = !multiple;
    options.replaceChildren();
    if (multiple) {
      activeGarments.forEach((garment, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = garment.querySelector("h4").textContent;
        button.addEventListener("click", () => showGarment(index));
        options.append(button);
      });
    }
    showGarment(index);
    preview.showModal();
  }

  document.querySelectorAll("[data-outfit]").forEach((section) => {
    section.querySelectorAll("[data-zoom], [data-garment-index]").forEach((button) => {
      button.addEventListener("click", () => openGarments(section, Number(button.dataset.garmentIndex || 0)));
    });
  });

  controls.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => stepGarment(Number(button.dataset.step)));
  });
  preview.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (activeGarments.length < 2 || !step) return;
    event.preventDefault();
    stepGarment(step);
  });
}

document.querySelectorAll("[data-open]").forEach((button) => {
  const dialog = document.getElementById(button.dataset.open);
  button.addEventListener("click", () => dialog.showModal());
});
const menu = document.querySelector("#menu");
menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => menu.close()));

const search = document.querySelector("#search");
const query = document.querySelector("#query");
const results = document.querySelector("#results");
const links = [...document.querySelectorAll(".primary-nav a")];
const entries = [
  ...links.map((link) => ({ title: link.textContent, href: link.getAttribute("href") })),
  ...collectionLooks.map((look) => ({
    title: look.name,
    href: "lookbook.html#look-" + look.id,
    keywords: [look.short, ...look.pieces.map(([name]) => name)].join(" "),
  })),
];

function normalize(value) {
  return value.trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

function showResults() {
  const term = normalize(query.value);
  results.replaceChildren();
  if (!term) return;
  const matches = entries.filter(({ title, keywords = "" }) => normalize(title + " " + keywords).includes(term));
  for (const { title, href } of matches) {
    const result = document.createElement("a");
    result.textContent = title;
    result.href = href;
    result.addEventListener("click", () => search.close());
    results.append(result);
  }
  if (!matches.length) results.textContent = "No se encontraron resultados.";
}
query.addEventListener("input", showResults);



const photoViewer = document.querySelector("#photo-viewer");
if (photoViewer) {
  const enlargedPhoto = photoViewer.querySelector("img");
  document.querySelectorAll(".gallery-photo").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      enlargedPhoto.alt = link.querySelector("img").alt;
      enlargedPhoto.src = link.href;
      photoViewer.showModal();
    });
  });
  photoViewer.addEventListener("click", (event) => {
    if (event.target === photoViewer) photoViewer.close();
  });
}
