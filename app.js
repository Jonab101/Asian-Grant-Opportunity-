
/* =========================================================
   IAWBEG PUBLIC WEBSITE
   Firebase connection, approved applicants and public stories
   ========================================================= */

import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getFirestore,
  collection,
  query,
  where,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

/* =========================================================
   1. FIREBASE CONFIGURATION
   ========================================================= */

const firebaseConfig = {
  apiKey: "AIzaSyAE45pPxu6g2wdv5loPKeReTyn5amOYAY8",
  authDomain: "iawbeg.firebaseapp.com",
  projectId: "iawbeg",
  storageBucket: "iawbeg.firebasestorage.app",
  messagingSenderId: "20944573985",
  appId: "1:20944573985:web:bae17ff67abe6281d17560"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

const db = getFirestore(app);

/* =========================================================
   2. GENERAL HELPERS
   ========================================================= */

const $ = (selector) => document.querySelector(selector);

const escapeHTML = (value) => {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entities[character];
  });
};

function getValue(object, paths, fallback = "") {
  for (const path of paths) {
    const value = path.split(".").reduce((current, key) => {
      return current && current[key] !== undefined
        ? current[key]
        : undefined;
    }, object);

    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }

  return fallback;
}

function validImageURL(value) {
  if (!value) return "";

  try {
    const url = new URL(value);

    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.href;
    }
  } catch {
    return "";
  }

  return "";
}

function formatGBP(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "";

  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 2
  }).format(amount);
}

function formatLocalMoney(value, currency) {
  if (value === "" || value === null || value === undefined) {
    return "";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return `${value} ${currency || ""}`.trim();
  }

  if (currency && /^[A-Z]{3}$/.test(currency)) {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency,
        maximumFractionDigits: 2
      }).format(amount);
    } catch {
      // Use the fallback below.
    }
  }

  return `${amount.toLocaleString()} ${currency || ""}`.trim();
}

function formatDate(value) {
  if (!value) return "";

  let date = value;

  if (typeof value.toDate === "function") {
    date = value.toDate();
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function safeLink(value) {
  if (!value) return "";

  try {
    const url = new URL(value, window.location.origin);

    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.href;
    }
  } catch {
    return "";
  }

  return "";
}

/* =========================================================
   3. MOBILE NAVIGATION
   ========================================================= */

function setupNavigation() {
  const menuButton =
    $("#menuToggle") ||
    $(".menu-toggle") ||
    $("#mobileMenuButton");

  const navigation =
    $("#navLinks") ||
    $(".nav-links") ||
    $("nav ul");

  if (!menuButton || !navigation) return;

  menuButton.addEventListener("click", () => {
    navigation.classList.toggle("active");

    menuButton.setAttribute(
      "aria-expanded",
      navigation.classList.contains("active") ? "true" : "false"
    );
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("active");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

/* =========================================================
   4. APPROVED APPLICANTS
   ========================================================= */

const applicantsContainer = $("#approvedApplicantsList");
const applicantsDots = $("#applicantsDots");

let applicantRefreshTimer = null;

function isApplicantAnnouncement(data) {
  const type = String(data.type || data.category || "").toLowerCase();

  return (
    type.includes("applicant") ||
    type.includes("beneficiar") ||
    Boolean(
      getValue(data, [
        "programmeId",
        "applicantName",
        "fullName",
        "applicant.fullName",
        "profileToken",
        "verificationToken"
      ])
    )
  );
}

function getApplicantCard(data) {
  const name = getValue(data, [
    "applicant.fullName",
    "fullName",
    "applicantName",
    "name"
  ], "Approved Applicant");

  const country = getValue(data, [
    "applicant.country",
    "country"
  ]);

  const state = getValue(data, [
    "applicant.state",
    "state",
    "province"
  ]);

  const photo = validImageURL(getValue(data, [
    "applicant.photoURL",
    "photoURL",
    "photoUrl",
    "imageURL",
    "imageUrl",
    "photo"
  ]));

  const encouragement = getValue(data, [
    "encouragement",
    "wordsOfEncouragement",
    "message",
    "description",
    "applicant.encouragement"
  ]);

  const gbpAmount = getValue(data, [
    "grantAmountGBP",
    "amountGBP",
    "originalGBP",
    "grantGBP",
    "applicant.grantAmountGBP"
  ]);

  const localAmount = getValue(data, [
    "localAmount",
    "grantAmountLocal",
    "convertedAmount",
    "applicant.localAmount"
  ]);

  const currency = getValue(data, [
    "localCurrency",
    "currency",
    "currencyCode",
    "applicant.localCurrency"
  ]);

  const token = getValue(data, [
    "profileToken",
    "verificationToken",
    "qrToken",
    "publicToken",
    "token",
    "applicant.profileToken"
  ]);

  const suppliedVerificationURL = safeLink(getValue(data, [
    "verificationUrl",
    "verifyUrl",
    "profileUrl"
  ]));

  let verificationURL = suppliedVerificationURL;

  if (!verificationURL && token) {
    verificationURL =
      `${window.location.origin}/verify.html?id=${encodeURIComponent(token)}`;
  }

  const location = [state, country]
    .filter(Boolean)
    .map(escapeHTML)
    .join(", ");

  const grantGBP = gbpAmount !== ""
    ? `<div class="applicant-grant">
         <strong>${escapeHTML(formatGBP(gbpAmount))}</strong>
         <span>Original grant amount</span>
       </div>`
    : "";

  const grantLocal = localAmount !== ""
    ? `<div class="applicant-grant">
         <strong>${escapeHTML(formatLocalMoney(localAmount, currency))}</strong>
         <span>Local currency equivalent</span>
       </div>`
    : "";

  const photoHTML = photo
    ? `<img src="${escapeHTML(photo)}"
            alt="${escapeHTML(name)}"
            class="applicant-photo"
            loading="lazy">`
    : `<div class="applicant-photo applicant-photo-placeholder">
         <span>IAWBEG</span>
       </div>`;

  const viewLink = verificationURL
    ? `<a class="applicant-verify-link"
          href="${escapeHTML(verificationURL)}">
          View approved status
       </a>`
    : "";

  return `
    <article class="applicant-card">
      <div class="applicant-card-image">
        ${photoHTML}
        <span class="approved-badge">APPROVED</span>
      </div>

      <div class="applicant-card-content">
        <h3>${escapeHTML(name)}</h3>

        ${location
          ? `<p class="applicant-location">${location}</p>`
          : ""}

        <div class="applicant-grants">
          ${grantGBP}
          ${grantLocal}
        </div>

        ${encouragement
          ? `<p class="applicant-message">
               ${escapeHTML(encouragement)}
             </p>`
          : ""}

        ${viewLink}
      </div>
    </article>
  `;
}

function updateApplicantDots() {
  if (!applicantsDots || !applicantsContainer) return;

  const cards = Array.from(
    applicantsContainer.querySelectorAll(".applicant-card")
  );

  if (!cards.length) {
    applicantsDots.innerHTML = "";
    return;
  }

  applicantsDots.innerHTML = cards.map((_, index) => `
    <button
      type="button"
      class="applicant-dot ${index === 0 ? "active" : ""}"
      aria-label="Go to applicant ${index + 1}"
      data-index="${index}">
    </button>
  `).join("");

  applicantsDots.querySelectorAll(".applicant-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      const index = Number(dot.dataset.index);
      const card = cards[index];

      if (card) {
        card.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "start"
        });
      }
    });
  });
}

function setupApplicantSlider() {
  const previous = $("#applicantsPrev");
  const next = $("#applicantsNext");

  if (!applicantsContainer) return;

  if (previous) {
    previous.addEventListener("click", () => {
      applicantsContainer.scrollBy({
        left: -applicantsContainer.clientWidth,
        behavior: "smooth"
      });
    });
  }

  if (next) {
    next.addEventListener("click", () => {
      applicantsContainer.scrollBy({
        left: applicantsContainer.clientWidth,
        behavior: "smooth"
      });
    });
  }

  applicantsContainer.addEventListener("scroll", () => {
    if (!applicantsDots) return;

    const cards = Array.from(
      applicantsContainer.querySelectorAll(".applicant-card")
    );

    if (!cards.length) return;

    const currentIndex = Math.round(
      applicantsContainer.scrollLeft /
      Math.max(cards[0].offsetWidth + 20, 1)
    );

    applicantsDots.querySelectorAll(".applicant-dot").forEach((dot, index) => {
      dot.classList.toggle("active", index === currentIndex);
    });
  });
}

function renderApplicants(records) {
  if (!applicantsContainer) return;

  if (!records.length) {
    applicantsContainer.innerHTML = `
      <div class="homepage-empty-state">
        <p>Approved applicant announcements will appear here.</p>
      </div>
    `;

    if (applicantsDots) applicantsDots.innerHTML = "";
    return;
  }

  applicantsContainer.innerHTML = records
    .map((record) => getApplicantCard(record))
    .join("");

  updateApplicantDots();
}

/* =========================================================
   5. PUBLIC STORIES
   ========================================================= */

const storiesContainer = $("#publicStoriesList");

function getStoryCard(data) {
  const title = getValue(data, [
    "title",
    "headline"
  ], "IAWBEG Update");

  const description = getValue(data, [
    "description",
    "content",
    "message",
    "story"
  ]);

  const image = validImageURL(getValue(data, [
    "imageURL",
    "imageUrl",
    "photoURL",
    "photoUrl",
    "image"
  ]));

  const date = formatDate(getValue(data, [
    "createdAt",
    "publishedAt",
    "date"
  ]));

  const imageHTML = image
    ? `<img src="${escapeHTML(image)}"
            alt="${escapeHTML(title)}"
            loading="lazy">`
    : "";

  return `
    <article class="public-story-card">
      ${imageHTML}

      <div class="public-story-content">
        ${date ? `<span class="story-date">${escapeHTML(date)}</span>` : ""}

        <h3>${escapeHTML(title)}</h3>

        ${description
          ? `<p>${escapeHTML(description)}</p>`
          : ""}
      </div>
    </article>
  `;
}

function renderStories(records) {
  if (!storiesContainer) return;

  if (!records.length) {
    storiesContainer.innerHTML = `
      <div class="homepage-empty-state">
        <p>New IAWBEG stories and updates will appear here.</p>
      </div>
    `;
    return;
  }

  storiesContainer.innerHTML = records
    .map((record) => getStoryCard(record))
    .join("");
}

/* =========================================================
   6. LIVE FIRESTORE HOMEPAGE CONTENT
   ========================================================= */

function showHomepageError(message) {
  const containers = [
    applicantsContainer,
    storiesContainer
  ].filter(Boolean);

  containers.forEach((container) => {
    container.innerHTML = `
      <div class="homepage-error-state">
        <p>${escapeHTML(message)}</p>
      </div>
    `;
  });
}

function loadHomepageContent() {
  const publicStoriesQuery = query(
    collection(db, "publicStories"),
    where("published", "==", true)
  );

  onSnapshot(
    publicStoriesQuery,
    (snapshot) => {
      const records = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data()
      }));

      records.sort((a, b) => {
        const dateA = getValue(a, ["publishedAt", "createdAt"]);
        const dateB = getValue(b, ["publishedAt", "createdAt"]);

        const timeA = dateA?.toMillis
          ? dateA.toMillis()
          : new Date(dateA || 0).getTime();

        const timeB = dateB?.toMillis
          ? dateB.toMillis()
          : new Date(dateB || 0).getTime();

        return timeB - timeA;
      });

      const applicantAnnouncements = records.filter(
        isApplicantAnnouncement
      );

      const publicStories = records.filter(
        (record) => !isApplicantAnnouncement(record)
      );

      renderApplicants(applicantAnnouncements);
      renderStories(publicStories);
    },
    () => {
      showHomepageError(
        "We could not load homepage updates right now. Please refresh the page."
      );
    }
  );
}

/* =========================================================
   7. AUTOMATIC APPLICANT SLIDING
   ========================================================= */

function startApplicantAutoSlide() {
  if (!applicantsContainer) return;

  if (applicantRefreshTimer) {
    clearInterval(applicantRefreshTimer);
  }

  applicantRefreshTimer = setInterval(() => {
    const cards = applicantsContainer.querySelectorAll(".applicant-card");

    if (cards.length < 2) return;

    if (
      applicantsContainer.matches(":hover") ||
      applicantsContainer.contains(document.activeElement)
    ) {
      return;
    }

    const atEnd =
      applicantsContainer.scrollLeft +
      applicantsContainer.clientWidth >=
      applicantsContainer.scrollWidth - 10;

    if (atEnd) {
      applicantsContainer.scrollTo({
        left: 0,
        behavior: "smooth"
      });
    } else {
      applicantsContainer.scrollBy({
        left: applicantsContainer.clientWidth,
        behavior: "smooth"
      });
    }
  }, 5000);
}

/* =========================================================
   8. SMOOTH PAGE LINKS
   ========================================================= */

function setupSmoothLinks() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetID = link.getAttribute("href");

      if (!targetID || targetID === "#") return;

      const target = document.querySelector(targetID);

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });
}

/* =========================================================
   9. INITIALIZE PUBLIC WEBSITE
   ========================================================= */

function initializeHomepage() {
  setupNavigation();
  setupSmoothLinks();
  setupApplicantSlider();

  loadHomepageContent();

  startApplicantAutoSlide();
}

initializeHomepage();
