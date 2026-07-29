const publicationIds = [
  "lee2026ego1k",
  "lee2024ppng",
  "wu2024monopatchnerf",
  "shlapentokhrothman2024rrr",
  "wu2022diver",
  "lee2021patchmatchrl",
  "lee2021patchmatch",
  "lee2022deep",
  "lee2022qff",
  "wu2022sparse",
  "lin2019exploring",
  "degol2018feats",
];

const publicationList = document.querySelector("#publication-list");
const publicationTemplate = document.querySelector("#publication-template");

const appendLink = (container, label, href, downloadName) => {
  const link = document.createElement("a");
  link.href = href;
  link.textContent = label;
  if (downloadName) {
    link.download = downloadName;
  }
  container.appendChild(link);
};

const loadPublication = async (publicationId) => {
  const response = await fetch(`/assets/publications/${publicationId}/index.yaml`);
  if (!response.ok) {
    throw new Error(`Could not load ${publicationId}`);
  }

  const data = jsyaml.load(await response.text());
  const item = publicationTemplate.content.firstElementChild.cloneNode(true);
  const teaserFile = data.teaser || "teaser.png";
  const firstAvailableLink = (data.links || [])
    .map((linkDefinition) => Object.values(linkDefinition)[0])
    .find(Boolean);
  const primaryUrl = data.url || firstAvailableLink || "#research";

  const imageLink = item.querySelector(".publication-image-link");
  const image = item.querySelector(".publication-image");
  imageLink.href = primaryUrl;
  imageLink.classList.toggle("is-template", publicationId === "lee2026ego1k");
  image.src = `/assets/publications/${publicationId}/${teaserFile}`;
  image.alt = `${data.title} teaser`;
  image.addEventListener("error", () => imageLink.classList.add("image-missing"));

  item.querySelector(".publication-venue").textContent = [
    data.venue,
    data.oral ? "Oral" : "",
    data.best ? "Best Paper" : "",
    data.best_final ? "Best Paper Finalist" : "",
  ].filter(Boolean).join(" · ");

  const title = item.querySelector(".publication-title");
  title.href = primaryUrl;
  title.textContent = data.title;

  item.querySelector(".publication-authors").innerHTML = data.authors
    .join(", ")
    .replaceAll("Jae Yong Lee", "<strong>Jae Yong Lee</strong>");
  item.querySelector(".publication-description").textContent = data.description;

  const links = item.querySelector(".publication-links");
  (data.links || []).forEach((linkDefinition) => {
    const [label, href] = Object.entries(linkDefinition)[0];
    if (href) {
      appendLink(links, label, href);
    }
  });
  appendLink(
    links,
    "bibtex",
    `/assets/publications/${publicationId}/cite.bib`,
    `${publicationId}.bib`,
  );

  return item;
};

const renderPublications = async () => {
  try {
    const publications = await Promise.all(publicationIds.map(loadPublication));
    publicationList.replaceChildren(...publications);
  } catch (error) {
    publicationList.innerHTML = `
      <p class="loading">
        The publication list could not load. Visit
        <a href="https://scholar.google.com/citations?hl=en&amp;user=dvQwJ9EAAAAJ">Google Scholar</a>.
      </p>
    `;
  }
};

renderPublications();
