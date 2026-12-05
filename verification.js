
/* ============================================================
   IAWBEG — COMPLETE PUBLIC VERIFICATION SYSTEM
   Firebase + Firestore + QR Verification
   Asian Languages + Automatic Location Detection
   Currency Conversion + Print + Share
   ============================================================ */

// ============================================================
// 1. FIREBASE IMPORTS
// ============================================================

import {
  initializeApp,
  getApps,
  getApp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getFirestore,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ============================================================
// 2. FIREBASE CONFIGURATION
// ============================================================

const firebaseConfig = {
  apiKey: "AIzaSyBzw7cxSITD3zVnI4oU6SiXTe_NHPJHpMY",
  authDomain: "grant-df006.firebaseapp.com",
  projectId: "grant-df006",
  storageBucket: "grant-df006.firebasestorage.app",
  messagingSenderId: "872639196824",
  appId: "1:872639196824:web:4ede52df00a34ccad72aed"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

const db = getFirestore(app);

// ============================================================
// 3. ELEMENT HELPER
// ============================================================

const $ = id => document.getElementById(id);

let applicantRecord = null;
let exchangeRates = {};
let visitorCountry = "";
let visitorTimezone = "";
let visitorCurrency = "GBP";
let selectedCurrency = "GBP";

// ============================================================
// 4. ASIAN LANGUAGE SUPPORT
// ============================================================

const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English" },

  // Southeast Asia
  { code: "id", name: "Indonesian" },
  { code: "ms", name: "Malay (Malaysia)" },
  { code: "fil", name: "Filipino" },
  { code: "th", name: "Thai" },
  { code: "vi", name: "Vietnamese" },
  { code: "km", name: "Khmer (Cambodia)" },
  { code: "lo", name: "Lao" },
  { code: "my", name: "Burmese (Myanmar)" },

  // East Asia
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh-CN", name: "Chinese (Simplified)" },
  { code: "zh-TW", name: "Chinese (Traditional)" },
  { code: "mn", name: "Mongolian" },

  // South Asia
  { code: "hi", name: "Hindi" },
  { code: "bn", name: "Bengali" },
  { code: "ur", name: "Urdu" },
  { code: "ta", name: "Tamil" },
  { code: "te", name: "Telugu" },
  { code: "ml", name: "Malayalam" },
  { code: "kn", name: "Kannada" },
  { code: "gu", name: "Gujarati" },
  { code: "mr", name: "Marathi" },
  { code: "pa", name: "Punjabi" },
  { code: "ne", name: "Nepali" },
  { code: "si", name: "Sinhala" },
  { code: "ps", name: "Pashto" },
  { code: "fa", name: "Persian" },

  // Central and West Asia
  { code: "uz", name: "Uzbek" },
  { code: "kk", name: "Kazakh" },
  { code: "ky", name: "Kyrgyz" },
  { code: "tg", name: "Tajik" },
  { code: "tk", name: "Turkmen" },
  { code: "az", name: "Azerbaijani" },
  { code: "tr", name: "Turkish" },
  { code: "ar", name: "Arabic" },
  { code: "he", name: "Hebrew" }
];

// ============================================================
// 5. COUNTRY TO LANGUAGE MAPPING
// ============================================================

const COUNTRY_LANGUAGE = {
  NG: "en",
  GH: "en",
  KE: "en",
  ZA: "en",
  GB: "en",
  US: "en",
  AU: "en",

  ID: "id",
  MY: "ms",
  SG: "en",
  PH: "fil",
  TH: "th",
  VN: "vi",
  KH: "km",
  LA: "lo",
  MM: "my",
  BN: "ms",

  JP: "ja",
  KR: "ko",
  KP: "ko",
  CN: "zh-CN",
  TW: "zh-TW",
  MN: "mn",

  IN: "hi",
  BD: "bn",
  PK: "ur",
  LK: "si",
  NP: "ne",
  AF: "ps",

  UZ: "uz",
  KZ: "kk",
  KG: "ky",
  TJ: "tg",
  TM: "tk",
  AZ: "az",
  TR: "tr",

  IR: "fa",
  IL: "he",
  SA: "ar",
  AE: "ar",
  QA: "ar",
  KW: "ar",
  BH: "ar",
  OM: "ar",
  JO: "ar",
  IQ: "ar",
  YE: "ar",
  LB: "ar"
};

// ============================================================
// 6. CURRENCY NAMES
// ============================================================

const CURRENCY_NAMES = {
  GBP: "British Pound",
  NGN: "Nigerian Naira",
  USD: "US Dollar",
  EUR: "Euro",
  IDR: "Indonesian Rupiah",
  MYR: "Malaysian Ringgit",
  PHP: "Philippine Peso",
  THB: "Thai Baht",
  VND: "Vietnamese Dong",
  SGD: "Singapore Dollar",
  BND: "Brunei Dollar",
  MMK: "Myanmar Kyat",
  KHR: "Cambodian Riel",
  LAK: "Lao Kip",
  JPY: "Japanese Yen",
  KRW: "South Korean Won",
  CNY: "Chinese Yuan",
  TWD: "New Taiwan Dollar",
  MNT: "Mongolian Tugrik",
  INR: "Indian Rupee",
  BDT: "Bangladeshi Taka",
  PKR: "Pakistani Rupee",
  LKR: "Sri Lankan Rupee",
  NPR: "Nepalese Rupee",
  AFN: "Afghan Afghani",
  UZS: "Uzbekistani Som",
  KZT: "Kazakhstani Tenge",
  KGS: "Kyrgyzstani Som",
  TJS: "Tajikistani Somoni",
  TMT: "Turkmenistani Manat",
  AZN: "Azerbaijani Manat",
  TRY: "Turkish Lira",
  IRR: "Iranian Rial",
  ILS: "Israeli Shekel",
  AED: "UAE Dirham",
  SAR: "Saudi Riyal",
  QAR: "Qatari Riyal",
  KWD: "Kuwaiti Dinar",
  BHD: "Bahraini Dinar",
  OMR: "Omani Rial",
  JOD: "Jordanian Dinar",
  IQD: "Iraqi Dinar",
  GHS: "Ghanaian Cedi",
  KES: "Kenyan Shilling",
  ZAR: "South African Rand",
  CAD: "Canadian Dollar",
  AUD: "Australian Dollar",
  NZD: "New Zealand Dollar"
};

// ============================================================
// 7. GENERAL HELPERS
// ============================================================

function setText(id, value) {
  const element = $(id);
  if (element) element.textContent = value ?? "";
}

function showElement(id) {
  const element = $(id);
  if (element) element.classList.remove("hidden");
}

function hideElement(id) {
  const element = $(id);
  if (element) element.classList.add("hidden");
}

function getProgrammeId() {
  const params = new URLSearchParams(location.search);

  return (
    params.get("id") ||
    params.get("programmeId") ||
    ""
  ).trim();
}

function formatDate(value) {
  if (!value) return "Not available";

  let date;

  if (value?.toDate) {
    date = value.toDate();
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat(
    navigator.language || "en-GB",
    {
      day: "2-digit",
      month: "long",
      year: "numeric"
    }
  ).format(date);
}

function formatCurrency(amount, currency) {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return "Not available";
  }

  try {
    return new Intl.NumberFormat(
      navigator.language || "en-GB",
      {
        style: "currency",
        currency,
        maximumFractionDigits: 2
      }
    ).format(value);
  } catch {
    return `${currency} ${value.toLocaleString()}`;
  }
}

// ============================================================
// 8. VERIFICATION PAGE STATES
// ============================================================

function showLoading() {
  showElement("verificationLoading");
  hideElement("verificationNotFound");
  hideElement("verificationErrorMessage");
  hideElement("verificationResult");
}

function showNotFound() {
  hideElement("verificationLoading");
  hideElement("verificationResult");
  hideElement("verificationErrorMessage");
  showElement("verificationNotFound");
}

function showError(message) {
  hideElement("verificationLoading");
  hideElement("verificationResult");
  hideElement("verificationNotFound");
  showElement("verificationErrorMessage");

  setText("verificationErrorMessage", message);
}

// ============================================================
// 9. AUTOMATIC COUNTRY AND TIME-ZONE DETECTION
// ============================================================

async function detectVisitorLocation() {
  try {
    const response = await fetch("https://ipwho.is/");

    if (!response.ok) {
      throw new Error("Location service unavailable");
    }

    const data = await response.json();

    if (data.success === false) {
      throw new Error("Location detection failed");
    }

    visitorCountry = data.country_code || "";
    visitorTimezone = data.timezone?.id || "";
    visitorCurrency = data.currency?.code || "GBP";

  } catch (error) {
    console.warn("Location detection:", error);

    visitorTimezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "";

    visitorCurrency = "GBP";
  }

  if (!visitorCurrency) visitorCurrency = "GBP";

  selectedCurrency = visitorCurrency;

  updateVisitorTime();
  populateCurrencySelector();
  updateAutomaticLanguage();
}

function updateVisitorTime() {
  const now = new Date();

  const localTime = visitorTimezone
    ? now.toLocaleString("en-GB", {
        timeZone: visitorTimezone
      })
    : now.toLocaleString();

  setText(
    "verificationTimestamp",
    `Your local time: ${localTime}${visitorTimezone ? ` (${visitorTimezone})` : ""}`
  );
}

// ============================================================
// 10. AUTOMATIC LANGUAGE SELECTION
// ============================================================

function getPreferredLanguage() {
  const saved = localStorage.getItem(
    "iawbeg_preferred_language"
  );

  if (
    saved &&
    SUPPORTED_LANGUAGES.some(item => item.code === saved)
  ) {
    return saved;
  }

  if (visitorCountry && COUNTRY_LANGUAGE[visitorCountry]) {
    return COUNTRY_LANGUAGE[visitorCountry];
  }

  const browserLanguage = navigator.language || "en";

  const match = SUPPORTED_LANGUAGES.find(item =>
    browserLanguage.toLowerCase().startsWith(
      item.code.toLowerCase().split("-")[0]
    )
  );

  return match?.code || "en";
}

// ============================================================
// 11. LANGUAGE SELECTOR
// ============================================================

function createLanguageSelector() {
  const navigation = document.querySelector(
    ".verification-navigation"
  );

  if (!navigation || $("verificationLanguageSelector")) {
    return;
  }

  const wrapper = document.createElement("div");

  wrapper.className = "verification-language-wrapper";

  const label = document.createElement("label");

  label.textContent = "Language";
  label.htmlFor = "verificationLanguageSelector";

  const selector = document.createElement("select");

  selector.id = "verificationLanguageSelector";
  selector.setAttribute("aria-label", "Choose language");

  SUPPORTED_LANGUAGES.forEach(language => {
    const option = document.createElement("option");

    option.value = language.code;
    option.textContent = language.name;

    selector.appendChild(option);
  });

  selector.value = getPreferredLanguage();

  selector.addEventListener("change", () => {
    const language = selector.value;

    localStorage.setItem(
      "iawbeg_preferred_language",
      language
    );

    translatePage(language);
  });

  wrapper.appendChild(label);
  wrapper.appendChild(selector);

  navigation.appendChild(wrapper);
}

function updateAutomaticLanguage() {
  createLanguageSelector();

  const selector = $("verificationLanguageSelector");

  if (selector) {
    selector.value = getPreferredLanguage();
  }

  translatePage(getPreferredLanguage());
}

// ============================================================
// 12. GOOGLE TRANSLATE
// ============================================================

window.googleTranslateElementInit = function () {
  if (!window.google?.translate) return;

  new window.google.translate.TranslateElement(
    {
      pageLanguage: "en",
      includedLanguages: [
        "en", "id", "ms", "fil", "th", "vi",
        "km", "lo", "my", "ja", "ko", "zh-CN",
        "zh-TW", "mn", "hi", "bn", "ur", "ta",
        "te", "ml", "kn", "gu", "mr", "pa",
        "ne", "si", "ps", "fa", "uz", "kk",
        "ky", "tg", "tk", "az", "tr", "ar", "he"
      ].join(","),
      autoDisplay: false
    },
    "google_translate_element"
  );

  setTimeout(() => {
    translatePage(getPreferredLanguage());
  }, 1200);
};

function loadGoogleTranslate() {
  if (!$("google_translate_element")) {
    const container = document.createElement("div");

    container.id = "google_translate_element";
    container.style.display = "none";

    document.body.appendChild(container);
  }

  if (
    document.querySelector(
      'script[src*="translate.google.com/translate_a/element.js"]'
    )
  ) return;

  const script = document.createElement("script");

  script.src =
    "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";

  script.async = true;

  document.body.appendChild(script);
}

function translatePage(language) {
  if (!language) return;

  const attempt = () => {
    const combo = document.querySelector(".goog-te-combo");

    if (!combo) return false;

    combo.value = language;
    combo.dispatchEvent(new Event("change"));

    return true;
  };

  if (!attempt()) {
    setTimeout(attempt, 1000);
    setTimeout(attempt, 2500);
  }
}

// ============================================================
// 13. CURRENCY SELECTOR
// ============================================================

function populateCurrencySelector() {
  const selector = $("localCurrencySelect");

  if (!selector) return;

  const existing = new Set(
    Array.from(selector.options).map(option => option.value)
  );

  Object.entries(CURRENCY_NAMES).forEach(([code, name]) => {
    if (existing.has(code)) return;

    const option = document.createElement("option");

    option.value = code;
    option.textContent = `${code} — ${name}`;

    selector.appendChild(option);
  });

  selectedCurrency = CURRENCY_NAMES[visitorCurrency]
    ? visitorCurrency
    : "GBP";

  selector.value = selectedCurrency;

  selector.onchange = () => {
    selectedCurrency = selector.value;
    updateConvertedGrant();
  };
}

// ============================================================
// 14. EXCHANGE RATE SERVICE
// ============================================================

async function loadExchangeRates() {
  try {
    const response = await fetch(
      "https://open.er-api.com/v6/latest/GBP"
    );

    if (!response.ok) {
      throw new Error("Exchange rate service unavailable");
    }

    const data = await response.json();

    if (data.result !== "success") {
      throw new Error("Exchange rate request failed");
    }

    exchangeRates = data.rates || {};

    updateConvertedGrant();

    setText(
      "exchangeRateInformation",
      `Indicative exchange rates. Last updated: ${data.time_last_update_utc || "Latest available rate"}`
    );

  } catch (error) {
    console.warn("Exchange rate error:", error);

    setText(
      "exchangeRateInformation",
      "Currency conversion is temporarily unavailable."
    );
  }
}

// ============================================================
// 15. DISPLAY CONVERTED GRANT
// ============================================================

function updateConvertedGrant() {
  if (!applicantRecord) return;

  const amount =
    Number(applicantRecord.grantAmountGBP) || 0;

  const baseCurrency = $("baseCurrency");

  if (baseCurrency) {
    baseCurrency.value = "GBP";
  }

  setText(
    "grantAmountGBP",
    formatCurrency(amount, "GBP")
  );

  if (selectedCurrency === "GBP") {
    setText(
      "convertedGrantAmount",
      formatCurrency(amount, "GBP")
    );

    return;
  }

  const rate = Number(exchangeRates[selectedCurrency]);

  if (!Number.isFinite(rate) || rate <= 0) {
    setText(
      "convertedGrantAmount",
      "Conversion unavailable"
    );

    return;
  }

  setText(
    "convertedGrantAmount",
    formatCurrency(amount * rate, selectedCurrency)
  );
}

// ============================================================
// 16. APPROVAL VALIDATION
// ============================================================

function isApproved(record) {
  return (
    record.approved === true &&
    String(record.status || "").toUpperCase() === "APPROVED" &&
    String(record.grantStatus || "").toUpperCase() === "APPROVED" &&
    record.publiclyVerifiable === true
  );
}

// ============================================================
// 17. APPLICANT PHOTO
// ============================================================

function displayApplicantPhoto(photo) {
  const image = $("applicantPhoto");
  const placeholder = $("applicantPhotoPlaceholder");

  if (!image) return;

  if (photo && typeof photo === "string") {
    image.src = photo;
    image.alt = "Applicant photograph";

    image.onload = () => {
      image.style.display = "block";

      if (placeholder) {
        placeholder.style.display = "none";
      }
    };

    image.onerror = () => {
      image.style.display = "none";

      if (placeholder) {
        placeholder.style.display = "flex";
      }
    };

  } else {
    image.removeAttribute("src");
    image.style.display = "none";

    if (placeholder) {
      placeholder.style.display = "flex";
    }
  }
}

// ============================================================
// 18. DISPLAY APPLICANT INFORMATION
// ============================================================

function displayApplicant(record) {
  applicantRecord = record;

  setText(
    "applicantName",
    record.beneficiaryName || "Not available"
  );

  setText(
    "applicantLocation",
    [record.stateProvince, record.country]
      .filter(Boolean)
      .join(", ") || "Location not available"
  );

  setText(
    "applicantVerificationId",
    record.programmeId || "Not available"
  );

  setText(
    "applicantProgramme",
    "IAWBEG Approved Beneficiary Programme"
  );

  setText("applicantApprovalStatus", "APPROVED");

  setText(
    "applicantCountry",
    record.country || "Not available"
  );

  setText(
    "applicantState",
    record.stateProvince || "Not available"
  );

  setText(
    "applicantVerificationDate",
    formatDate(record.issueDate)
  );

  setText(
    "applicantRecordReference",
    record.programmeId || "Not available"
  );

  setText(
    "verificationStatusTitle",
    "Applicant Successfully Verified"
  );

  setText(
    "verificationStatusDescription",
    record.verificationMessage ||
    "This applicant has an approved record in the IAWBEG verification system."
  );

  displayApplicantPhoto(record.photo);

  updateConvertedGrant();

  hideElement("verificationLoading");
  hideElement("verificationNotFound");
  hideElement("verificationErrorMessage");
  showElement("verificationResult");
}

// ============================================================
// 19. FIRESTORE PUBLIC VERIFICATION
// ============================================================

async function verifyApplicant() {
  showLoading();

  const programmeId = getProgrammeId();

  if (!programmeId) {
    showNotFound();
    return;
  }

  try {
    const reference = doc(
      db,
      "publicVerifications",
      programmeId
    );

    const snapshot = await getDoc(reference);

    if (!snapshot.exists()) {
      showNotFound();
      return;
    }

    const record = snapshot.data();

    if (
      record.programmeId !== programmeId ||
      !isApproved(record)
    ) {
      showNotFound();
      return;
    }

    displayApplicant(record);

  } catch (error) {
    console.error("Applicant verification failed:", error);

    showError(
      "Unable to connect to the verification service. Please check your internet connection and try again."
    );
  }
}

// ============================================================
// 20. PRINT BUTTON
// ============================================================

function setupPrintButton() {
  const button = $("printVerification");

  if (!button) return;

  button.addEventListener("click", () => {
    window.print();
  });
}

// ============================================================
// 21. SHARE BUTTON
// ============================================================

function setupShareButton() {
  const button = $("shareVerification");

  if (!button) return;

  button.addEventListener("click", async () => {
    const url = window.location.href;

    const name =
      applicantRecord?.beneficiaryName ||
      "IAWBEG Applicant";

    try {
      if (navigator.share) {
        await navigator.share({
          title: "IAWBEG Applicant Verification",
          text: `Verify the IAWBEG applicant record for ${name}.`,
          url
        });

      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);

        const originalText = button.textContent;

        button.textContent = "Link Copied";

        setTimeout(() => {
          button.textContent = originalText;
        }, 2500);

      } else {
        window.prompt("Copy verification link:", url);
      }

    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Sharing failed:", error);
      }
    }
  });
}

// ============================================================
// 22. CURRENT YEAR
// ============================================================

function updateCurrentYear() {
  setText("currentYear", new Date().getFullYear());
}

// ============================================================
// 23. INITIALIZE VERIFICATION PAGE
// ============================================================

async function initializeVerificationPage() {
  updateCurrentYear();

  setupPrintButton();
  setupShareButton();

  createLanguageSelector();
  loadGoogleTranslate();

  await Promise.allSettled([
    detectVisitorLocation(),
    loadExchangeRates()
  ]);

  await verifyApplicant();
}

// ============================================================
// 24. START SYSTEM
// ============================================================

document.addEventListener(
  "DOMContentLoaded",
  initializeVerificationPage
);
