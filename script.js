// Portfolio application state and section mapping.
const SECTION_IDS = [
  "hero",
  "about",
  "experience",
  "projects",
  "skills",
  "education",
  "resume",
  "contact"
];

async function initPortfolio() {
  try {
    const data = await loadData();
    renderPortfolio(data);
    enableSmoothScroll();
    enableActiveSectionHighlight();
  } catch (error) {
    console.error("Failed to initialize portfolio:", error);
    showLoadError(error);
  }
}

// Fetches all portfolio content from the single JSON source.
async function loadData() {
  try {
    const response = await fetch("data.json");
    if (!response.ok) {
      throw new Error(`Unable to load data.json (${response.status})`);
    }
    return response.json();
  } catch (error) {
    if (window.location.protocol === "file:") {
      throw new Error(
        "This page is opened via file:// and browsers block fetch requests to local JSON files. Start a local static server and open via http://localhost."
      );
    }
    throw error;
  }
}

// Orchestrates rendering for every section.
function renderPortfolio(data) {
  renderProfile(data);
  renderHero(data);
  renderAbout(data.about);
  renderExperience(data.experience || []);
  renderProjects(data.projects || []);
  renderSkills(data.skills || []);
  renderEducation(data.education || []);
  renderResume(data.resume || {});
  renderContact(data.contact || {});
}

function renderProfile(data) {
  const imageEl = document.getElementById("profile-image");
  const nameEl = document.getElementById("profile-name");
  const roleEl = document.getElementById("profile-role");

  imageEl.src = data.profileImage || "";
  imageEl.alt = `${data.name || "Profile"} photo`;
  nameEl.textContent = data.name || "Your Name";
  roleEl.textContent = data.role || "Your Role";
}

function renderHero(data) {
  document.getElementById("hero-greeting").textContent = data.heroGreeting || "Hello,";
  document.getElementById("hero-title").textContent = `${data.name || "Your Name"} | ${data.role || "Professional"}`;
  document.getElementById("hero-intro").textContent = data.intro || "Write a short professional intro in data.json.";

  configureSocialButton("linkedin-btn", data.contact?.linkedin);
  configureSocialButton("github-btn", data.contact?.github);
}

function configureSocialButton(buttonId, url) {
  const button = document.getElementById(buttonId);
  if (!button) {
    return;
  }

  if (!url) {
    button.classList.add("is-hidden");
    return;
  }

  button.href = url;
  button.target = "_blank";
  button.rel = "noopener noreferrer";
  button.classList.remove("is-hidden");
}

function renderAbout(aboutText) {
  document.getElementById("about-text").textContent = aboutText || "Add your about summary in data.json.";
}

function renderExperience(experienceList) {
  const container = document.getElementById("experience-list");
  container.innerHTML = "";

  if (!experienceList.length) {
    container.appendChild(createEmptyState("No experience entries added yet."));
    return;
  }

  experienceList.forEach((item) => {
    const card = createCard({
      title: item.title,
      subtitle: item.company,
      period: item.period,
      description: item.description,
      links: item.links || []
    });
    container.appendChild(card);
  });
}

function renderProjects(projectList) {
  const container = document.getElementById("projects-list");
  container.innerHTML = "";

  if (!projectList.length) {
    container.appendChild(createEmptyState("No project entries added yet."));
    return;
  }

  projectList.forEach((project) => {
    const card = createCard({
      title: project.name,
      subtitle: project.category,
      period: project.period,
      description: project.description,
      links: project.links || [],
      tags: project.stack || []
    });
    container.appendChild(card);
  });
}

function renderSkills(skills) {
  const list = document.getElementById("skills-list");
  list.innerHTML = "";

  if (!skills.length) {
    list.appendChild(createListItem("Add skills in data.json."));
    return;
  }

  skills.forEach((skill) => {
    list.appendChild(createListItem(skill));
  });
}

function renderEducation(educationList) {
  const container = document.getElementById("education-list");
  container.innerHTML = "";

  if (!educationList.length) {
    container.appendChild(createEmptyState("No education entries added yet."));
    return;
  }

  educationList.forEach((item) => {
    const card = createCard({
      title: item.degree,
      subtitle: item.institution,
      period: item.period,
      description: item.description
    });
    container.appendChild(card);
  });
}

function renderResume(resume) {
  const description = document.getElementById("resume-description");
  const frame = document.getElementById("resume-frame");

  if (!description || !frame) {
    return;
  }

  const resumePath = resume.file || "resume.pdf";

  description.textContent =
    resume.description ||
    "This section displays your local resume file. Add your resume file in this project folder and set resume.file in data.json.";

  frame.src = resumePath;
}

function renderContact(contact) {
  const container = document.getElementById("contact-list");
  container.innerHTML = "";

  const entries = [
    ["Email", contact.email, `mailto:${contact.email || ""}`],
    ["Phone", contact.phone, null],
    ["Location", contact.location, null],
    ["LinkedIn", contact.linkedin, contact.linkedin],
    ["GitHub", contact.github, contact.github],
    ["Website", contact.website, contact.website]
  ].filter(([, value]) => Boolean(value));

  if (!entries.length) {
    container.appendChild(createEmptyState("No contact information available."));
    return;
  }

  entries.forEach(([label, value, href]) => {
    const wrapper = document.createElement("div");
    wrapper.className = "contact-item";

    const strong = document.createElement("strong");
    strong.textContent = label;

    let valueNode;
    if (href) {
      valueNode = document.createElement("a");
      valueNode.href = href;
      valueNode.textContent = value;
      valueNode.target = href.startsWith("http") ? "_blank" : "_self";
      if (valueNode.target === "_blank") {
        valueNode.rel = "noopener noreferrer";
      }
    } else {
      valueNode = document.createElement("span");
      valueNode.textContent = value;
    }

    wrapper.append(strong, valueNode);
    container.appendChild(wrapper);
  });
}

// Reusable card renderer used for project, experience, and education cards.
function createCard({ title, subtitle, period, description, links = [], tags = [] }) {
  const card = document.createElement("article");
  card.className = "card";

  const header = document.createElement("div");
  header.className = "card-header";

  const headingWrap = document.createElement("div");
  const titleEl = document.createElement("h3");
  titleEl.className = "card-title";
  titleEl.textContent = title || "Untitled";

  const metaEl = document.createElement("p");
  metaEl.className = "card-meta";
  metaEl.textContent = subtitle || "";

  headingWrap.appendChild(titleEl);
  if (subtitle) {
    headingWrap.appendChild(metaEl);
  }

  header.appendChild(headingWrap);

  if (period) {
    const periodEl = document.createElement("span");
    periodEl.className = "card-period";
    periodEl.textContent = period;
    header.appendChild(periodEl);
  }

  card.appendChild(header);

  if (description) {
    const text = document.createElement("p");
    text.className = "card-text";
    text.textContent = description;
    card.appendChild(text);
  }

  if (tags.length) {
    const tagsWrap = document.createElement("div");
    tagsWrap.className = "tags";

    tags.forEach((tag) => {
      const pill = document.createElement("span");
      pill.className = "tag";
      pill.textContent = tag;
      tagsWrap.appendChild(pill);
    });

    card.appendChild(tagsWrap);
  }

  if (links.length) {
    const linksWrap = document.createElement("div");
    linksWrap.className = "card-links";

    links.forEach((link) => {
      if (!link || !link.url || !link.label) {
        return;
      }

      const anchor = document.createElement("a");
      anchor.href = link.url;
      anchor.textContent = link.label;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      linksWrap.appendChild(anchor);
    });

    if (linksWrap.childElementCount) {
      card.appendChild(linksWrap);
    }
  }

  return card;
}

function createListItem(text) {
  const item = document.createElement("li");
  item.textContent = text;
  return item;
}

function createEmptyState(text) {
  const empty = document.createElement("p");
  empty.className = "section-text";
  empty.textContent = text;
  return empty;
}

// Adds smooth scrolling behavior to in-page navigation links.
function enableSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") {
        return;
      }

      const target = document.querySelector(targetId);
      if (!target) {
        return;
      }

      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

// Highlights the active sidebar item based on current section in viewport.
function enableActiveSectionHighlight() {
  const navLinks = Array.from(document.querySelectorAll(".sidebar-nav .nav-link"));
  const linksById = new Map(
    navLinks.map((link) => [link.getAttribute("href")?.replace("#", ""), link])
  );
  const visibilityById = new Map();
  let currentActiveId = "";

  function setActiveLinkById(sectionId) {
    if (!sectionId || sectionId === currentActiveId) {
      return;
    }

    navLinks.forEach((link) => link.classList.remove("active"));
    const link = linksById.get(sectionId);
    if (link) {
      link.classList.add("active");
      currentActiveId = sectionId;
    }
  }

  function pickMostVisibleSection() {
    let bestId = "";
    let bestRatio = 0;

    visibilityById.forEach((ratio, id) => {
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestId = id;
      }
    });

    if (bestId) {
      setActiveLinkById(bestId);
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        visibilityById.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
      });
      pickMostVisibleSection();
    },
    {
      root: null,
      // Focus on the middle viewport band to avoid jitter near boundaries.
      rootMargin: "-20% 0px -35% 0px",
      threshold: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9]
    }
  );

  SECTION_IDS.forEach((id) => {
    const section = document.getElementById(id);
    if (section) {
      observer.observe(section);
    }
  });

  // Keep active state in sync immediately on click while smooth scrolling runs.
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const sectionId = link.getAttribute("href")?.replace("#", "");
      if (sectionId) {
        setActiveLinkById(sectionId);
      }
    });
  });

  // Initialize active state when page first loads.
  const firstSection = SECTION_IDS.find((id) => document.getElementById(id));
  if (firstSection) {
    setActiveLinkById(firstSection);
  }
}

function showLoadError(error) {
  const main = document.querySelector(".main-content");
  if (!main) {
    return;
  }

  main.innerHTML = "";
  const section = document.createElement("section");
  section.className = "section";

  const title = document.createElement("h2");
  title.className = "section-title";
  title.textContent = "Unable to load content";

  const message = document.createElement("p");
  message.className = "section-text";
  message.textContent =
    error?.message || "Please verify that data.json exists and has valid JSON content.";

  section.append(title, message);
  main.appendChild(section);
}

initPortfolio();
