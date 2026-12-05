
/* ============================================================
   IAWBEG — PUBLIC APPLICANT VERIFICATION SYSTEM
   Firebase + Firestore + QR Verification
   Asian Languages + Google Translation
   Automatic Country + Currency + Time Zone
   Grant Conversion + Print + Share

   PUBLIC RECORDS:
   publicVerifications/{programmeId}

   Private beneficiary records are never publicly queried.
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
// 3. GLOBAL VARIABLES
// ============================================================

const $ = id => document.getElementById(id);

let applicantRecord = null;
let exchangeRates = {};

let visitorCountry = "";
let visitorTimezone = "";
let visitorCurrency = "GBP";

let selectedCurrency = "GBP";


// ============================================================
// 4. SUPPORTED LANGUAGES
// ============================================================

const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English" },

  { code: "id", name: "Indonesian" },
  { code: "ms", name: "Malay (Malaysia)" },
  { code: "tl", name: "Filipino" },
  { code: "th", name: "Thai" },
  { code: "vi", name: "Vietnamese" },
  { code: "km", name: "Khmer (Cambodia)" },
  { code: "lo", name: "Lao" },
  { code: "my", name: "Burmese (Myanmar)" },

  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh-CN", name: "Chinese (Simplified)" },
  { code: "zh-TW", name: "Chinese (Traditional)" },
  { code: "mn", name: "Mongolian" },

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

  { code: "uz", name: "Uzbek" },
  { code: "kk", name: "Kazakh" },
  { code: "ky", name: "Kyrgyz" },
  { code: "tg", name: "Tajik" },
  { code: "tk", name: "Turkmen" },

  { code: "az", name: "Azerbaijani" },
  { code: "tr", name: "Turkish" },
  { code: "fa", name: "Persian" },
  { code: "ps", name: "Pashto" },
  { code: "ar", name: "Arabic" },
  { code: "he", name: "Hebrew" }
];


// ============================================================
// 5. COUNTRY LANGUAGE DATABASE
// ============================================================

const COUNTRY_LANGUAGE = {
  NG: "en",
  GH: "en",
  KE: "en",
  ZA: "en",
  GB: "en",
  US: "en",
  AU: "en",
  CA: "en",
  NZ: "en",

  ID: "id",
  MY: "ms",
  SG: "en",
  PH: "tl",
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
// 6. CURRENCY DATABASE
// ============================================================

const CURRENCY_NAMES = {
  GBP: "British Pound",
  NGN: "Nigerian Naira",
  USD: "US Dollar",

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
  TWD: "Taiwan Dollar",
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
  XOF: "West African CFA Franc",
  XAF: "Central African CFA Franc",

  EUR: "Euro",
  CAD: "Canadian Dollar",
  AUD: "Australian Dollar",
  NZD: "New Zealand Dollar"
};


// ============================================================
// 7. GENERAL FUNCTIONS
// ============================================================

function setText(id, value) {
  const element = $(id);

  if (element) {
    element.textContent = value ?? "";
  }
}

function showElement(id) {
  const element = $(id);

  if (element) {
    element.classList.remove("hidden");
  }
}

function hideElement(id) {
  const element = $(id);

  if (element) {
    element.classList.add("hidden");
  }
}

function getProgrammeId() {
  const params = new URLSearchParams(
    window.location.search
  );

  return (
    params.get("id") ||
    params.get("programmeId") ||
    ""
  ).trim();
}

function formatDate(value) {
  if (!value) return "Not available";

  let date;

  if (typeof value.toDate === "function") {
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
  hideElement("verificationResult");
}

function showNotFound(message) {
  hideElement("verificationLoading");
  hideElement("verificationResult");

  // Keep the message paragraph visible.
  showElement("verificationNotFound");

  const heading = $("verificationNotFound")
    ?.querySelector("h2");

  if (heading) {
    heading.textContent = "Record Not Found";
  }

  setText(
    "verificationErrorMessage",
    message ||
    "We could not locate an official applicant record associated with this verification link."
  );
}

function showError(message) {
  hideElement("verificationLoading");
  hideElement("verificationResult");

  // Display the message inside the visible parent.
  showElement("verificationNotFound");

  const heading = $("verificationNotFound")
    ?.querySelector("h2");

  if (heading) {
    heading.textContent = "Verification Temporarily Unavailable";
  }

  setText(
    "verificationErrorMessage",
    message ||
    "Unable to connect to the verification service. Please try again."
  );
}


// ============================================================
// 9. LOCATION AND TIME-ZONE DETECTION
// ============================================================

async function detectVisitorLocation() {
  try {
    const response = await fetch(
      "https://ipwho.is/",
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Location service unavailable");
    }

    const data = await response.json();

    if (data.success === false) {
      throw new Error("Location detection failed");
    }

    visitorCountry = data.country_code || "";

    visitorTimezone =
      data.timezone?.id || "";

    visitorCurrency =
      data.currency?.code || "GBP";

  } catch (error) {
    console.warn(
      "Automatic location detection unavailable:",
      error
    );

    visitorTimezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "";

    visitorCurrency = "GBP";
  }

  if (!CURRENCY_NAMES[visitorCurrency]) {
    visitorCurrency = "GBP";
  }

  selectedCurrency = visitorCurrency;

  updateVisitorTime();

  populateCurrencySelector();

  applyAutomaticLanguage();
}

function updateVisitorTime() {
  const now = new Date();

  let localTime;

  try {
    localTime = visitorTimezone
      ? now.toLocaleString("en-GB", {
          timeZone: visitorTimezone
        })
      : now.toLocaleString("en-GB");
  } catch {
    localTime = now.toLocaleString("en-GB");
  }

  setText(
    "verificationTimestamp",
    `Your local time: ${localTime}` +
    (visitorTimezone ? ` (${visitorTimezone})` : "")
  );
}


// ============================================================
// 10. LANGUAGE PREFERENCE
// ============================================================

function getSavedLanguage() {
  try {
    return localStorage.getItem(
      "iawbeg_preferred_language"
    );
  } catch {
    return null;
  }
}

function getAutomaticLanguage() {
  if (
    visitorCountry &&
    COUNTRY_LANGUAGE[visitorCountry]
  ) {
    return COUNTRY_LANGUAGE[visitorCountry];
  }

  const browserLanguage =
    navigator.language || "en";

  const languageCode =
    browserLanguage.split("-")[0].toLowerCase();

  const match = SUPPORTED_LANGUAGES.find(
    language =>
      language.code.toLowerCase().split("-")[0] ===
      languageCode
  );

  return match?.code || "en";
}

function getPreferredLanguage() {
  const saved = getSavedLanguage();

  if (
    saved &&
    SUPPORTED_LANGUAGES.some(
      language => language.code === saved
    )
  ) {
    return saved;
  }

  return getAutomaticLanguage();
}


// ============================================================
// 11. GOOGLE TRANSLATE COOKIE MANAGEMENT
// ============================================================

function getTranslateCookie() {
  const match = document.cookie.match(
    /(?:^|;\s*)googtrans=([^;]+)/
  );

  if (!match) return "";

  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function setTranslateCookie(language) {
  const value = language === "en"
    ? ""
    : `/en/${language}`;

  const maxAge = language === "en"
    ? 0
    : 31536000;

  const secure = location.protocol === "https:"
    ? "; Secure"
    : "";

  document.cookie =
    `googtrans=${value}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;

  const hostname = location.hostname;

  if (
    hostname &&
    hostname !== "localhost" &&
    hostname.includes(".")
  ) {
    const parts = hostname.split(".");

    const parentDomain = "." +
      parts.slice(-2).join(".");

    document.cookie =
      `googtrans=${value}; path=/; domain=${parentDomain}; max-age=${maxAge}; SameSite=Lax${secure}`;
  }
}

function applyAutomaticLanguage() {
  const language = getPreferredLanguage();

  createLanguageSelector();

  const selector = $("verificationLanguageSelector");

  if (selector) {
    selector.value = language;
  }

  const currentCookie = getTranslateCookie();

  const expectedCookie = language === "en"
    ? ""
    : `/en/${language}`;

  if (currentCookie !== expectedCookie) {
    setTranslateCookie(language);

    let reloadAlreadyAttempted = false;

    try {
      reloadAlreadyAttempted =
        sessionStorage.getItem(
          "iawbeg_language_reload"
        ) === language;
    } catch {
      reloadAlreadyAttempted = true;
    }

    if (!reloadAlreadyAttempted) {
      try {
        sessionStorage.setItem(
          "iawbeg_language_reload",
          language
        );
      } catch {
        // Continue without session storage.
      }

      window.location.reload();
      return;
    }
  }

  try {
    sessionStorage.removeItem(
      "iawbeg_language_reload"
    );
  } catch {
    // Session storage may be unavailable.
  }

  if (language !== "en") {
    translatePage(language);
  }
}


// ============================================================
// 12. LANGUAGE SELECTOR
// ============================================================

function createLanguageSelector() {
  if ($("verificationLanguageSelector")) {
    return;
  }

  const navigation =
    document.querySelector(
      ".verification-navigation"
    ) ||
    document.querySelector("nav") ||
    document.querySelector("header") ||
    document.body;

  const wrapper = document.createElement("div");

  wrapper.className =
    "verification-language-wrapper";

  const label = document.createElement("label");

  label.textContent = "Language";

  label.htmlFor =
    "verificationLanguageSelector";

  const selector = document.createElement("select");

  selector.id =
    "verificationLanguageSelector";

  selector.setAttribute(
    "aria-label",
    "Select verification page language"
  );

  SUPPORTED_LANGUAGES.forEach(language => {
    const option = document.createElement("option");

    option.value = language.code;
    option.textContent = language.name;

    selector.appendChild(option);
  });

  selector.value = getPreferredLanguage();

  selector.addEventListener("change", () => {
    const language = selector.value;

    try {
      localStorage.setItem(
        "iawbeg_preferred_language",
        language
      );
    } catch (error) {
      console.warn(
        "Language preference could not be saved:",
        error
      );
    }

    setTranslateCookie(language);

    window.location.reload();
  });

  wrapper.appendChild(label);
  wrapper.appendChild(selector);

  navigation.appendChild(wrapper);
}


// ============================================================
// 13. GOOGLE TRANSLATE INITIALIZATION
// ============================================================

window.googleTranslateElementInit = function () {
  if (
    !window.google ||
    !window.google.translate
  ) {
    return;
  }

  try {
    new window.google.translate.TranslateElement(
      {
        pageLanguage: "en",

        includedLanguages: SUPPORTED_LANGUAGES
          .map(language => language.code)
          .filter(code => code !== "en")
          .join(","),

        autoDisplay: false
      },
      "google_translate_element"
    );

    setTimeout(() => {
      const language = getPreferredLanguage();

      if (language !== "en") {
        translatePage(language);
      }
    }, 1500);

  } catch (error) {
    console.error(
      "Google Translate initialization failed:",
      error
    );
  }
};

function loadGoogleTranslate() {
  if (!$("google_translate_element")) {
    const container =
      document.createElement("div");

    container.id = "google_translate_element";
    container.style.display = "none";

    document.body.appendChild(container);
  }

  if (
    document.querySelector(
      'script[src*="translate.google.com/translate_a/element.js"]'
    )
  ) {
    return;
  }

  const script = document.createElement("script");

  script.src =
    "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";

  script.async = true;

  script.onerror = () => {
    console.error(
      "Google Translate could not be loaded. Check internet access or browser restrictions."
    );
  };

  document.body.appendChild(script);
}

function translatePage(language) {
  if (!language || language === "en") {
    return;
  }

  let attempts = 0;

  const tryTranslation = () => {
    const combo =
      document.querySelector(".goog-te-combo");

    if (combo) {
      combo.value = language;

      combo.dispatchEvent(
        new Event("change", { bubbles: true })
      );

      return;
    }

    attempts++;

    if (attempts < 10) {
      setTimeout(tryTranslation, 700);
    }
  };

  tryTranslation();
}


// ============================================================
// 14. CURRENCY SELECTOR
// ============================================================

function populateCurrencySelector() {
  const selector = $("localCurrencySelect");

  if (!selector) return;

  const existing = new Set(
    Array.from(selector.options).map(
      option => option.value
    )
  );

  Object.entries(CURRENCY_NAMES).forEach(
    ([code, name]) => {
      if (existing.has(code)) return;

      const option =
        document.createElement("option");

      option.value = code;
      option.textContent = `${code} — ${name}`;

      selector.appendChild(option);
    }
  );

  selectedCurrency =
    CURRENCY_NAMES[visitorCurrency]
      ? visitorCurrency
      : "GBP";

  selector.value = selectedCurrency;

  selector.onchange = () => {
    selectedCurrency = selector.value;
    updateConvertedGrant();
  };

  // Refresh conversion after automatic currency detection.
  updateConvertedGrant();
}


// ============================================================
// 15. EXCHANGE RATE API
// ============================================================

async function loadExchangeRates() {
  try {
    const response = await fetch(
      "https://open.er-api.com/v6/latest/GBP",
      { cache: "no-store" }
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
      "Indicative exchange rates. Last updated: " +
      (data.time_last_update_utc || "Latest available rate")
    );

  } catch (error) {
    console.warn(
      "Currency conversion unavailable:",
      error
    );

    setText(
      "exchangeRateInformation",
      "Currency conversion is temporarily unavailable."
    );
  }
}


// ============================================================
// 16. GRANT CURRENCY CONVERSION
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

  const rate = Number(
    exchangeRates[selectedCurrency]
  );

  if (!Number.isFinite(rate) || rate <= 0) {
    setText(
      "convertedGrantAmount",
      "Conversion unavailable"
    );

    return;
  }

  const convertedAmount = amount * rate;

  setText(
    "convertedGrantAmount",
    formatCurrency(
      convertedAmount,
      selectedCurrency
    )
  );
}


// ============================================================
// 17. APPROVAL VALIDATION
// ============================================================

function isApproved(record) {
  return (
    record.approved === true &&

    String(record.status || "").toUpperCase() ===
      "APPROVED" &&

    String(record.grantStatus || "").toUpperCase() ===
      "APPROVED" &&

    record.publiclyVerifiable === true
  );
}


// ============================================================
// 18. APPLICANT PHOTOGRAPH
// ============================================================

function displayApplicantPhoto(photo) {
  const image = $("applicantPhoto");

  const placeholder =
    $("applicantPhotoPlaceholder");

  if (!image) return;

  if (
    photo &&
    typeof photo === "string" &&
    /^https:\/\//i.test(photo)
  ) {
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

    image.src = photo;

    image.alt = "Applicant photograph";

  } else {
    image.removeAttribute("src");
    image.style.display = "none";

    if (placeholder) {
      placeholder.style.display = "flex";
    }
  }
}


// ============================================================
// 19. DISPLAY VERIFIED APPLICANT
// ============================================================

function displayApplicant(record) {
  applicantRecord = record;

  setText(
    "applicantName",
    record.beneficiaryName || "Not available"
  );

  const location = [
    record.stateProvince,
    record.country
  ].filter(Boolean).join(", ");

  setText(
    "applicantLocation",
    location || "Location not available"
  );

  setText(
    "applicantVerificationId",
    record.programmeId || "Not available"
  );

  setText(
    "applicantProgramme",
    "IAWBEG Approved Beneficiary Programme"
  );

  setText(
    "applicantApprovalStatus",
    "APPROVED"
  );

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

  showElement("verificationResult");
}


// ============================================================
// 20. FIRESTORE VERIFICATION
// ============================================================

async function verifyApplicant() {
  showLoading();

  const programmeId = getProgrammeId();

  if (!programmeId) {
    showNotFound(
      "No verification reference was provided. Please use the complete official verification link."
    );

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
      showNotFound(
        "We could not locate an official applicant record associated with this verification link."
      );

      return;
    }

    const record = snapshot.data();

    if (
      record.programmeId !== programmeId ||
      !isApproved(record)
    ) {
      showNotFound(
        "This record could not be verified. It may be unpublished, unapproved, or no longer publicly verifiable."
      );

      return;
    }

    displayApplicant(record);

  } catch (error) {
    console.error(
      "Applicant verification failed:",
      error
    );

    if (error.code === "permission-denied") {
      showError(
        "The verification service could not access this public record. Please contact IAWBEG or try again later."
      );
    } else {
      showError(
        "Unable to connect to the verification service. Please check your internet connection and try again."
      );
    }
  }
}


// ============================================================
// 21. PRINT VERIFICATION
// ============================================================

function setupPrintButton() {
  const button = $("printVerification");

  if (!button) return;

  button.addEventListener("click", () => {
    if (!applicantRecord) return;

    window.print();
  });
}


// ============================================================
// 22. SHARE VERIFICATION
// ============================================================

function setupShareButton() {
  const button = $("shareVerification");

  if (!button) return;

  button.addEventListener(
    "click",
    async () => {
      if (!applicantRecord) return;

      const url = window.location.href;

      const name =
        applicantRecord.beneficiaryName ||
        "IAWBEG Applicant";

      try {
        if (navigator.share) {
          await navigator.share({
            title: "IAWBEG Applicant Verification",

            text:
              `Verify the IAWBEG applicant record for ${name}.`,

            url
          });

        } else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url);

          const originalText = button.innerHTML;

          button.innerHTML =
            '<i class="fa-solid fa-check"></i> Link Copied';

          setTimeout(() => {
            button.innerHTML = originalText;
          }, 2500);

        } else {
          window.prompt(
            "Copy this verification link:",
            url
          );
        }

      } catch (error) {
        if (error.name !== "AbortError") {
          console.error(
            "Sharing failed:",
            error
          );
        }
      }
    }
  );
}


// ============================================================
// 23. CURRENT YEAR
// ============================================================

function updateCurrentYear() {
  setText(
    "currentYear",
    new Date().getFullYear()
  );
}


// ============================================================
// 24. INITIALIZE VERIFICATION PAGE
// ============================================================

async function initializeVerificationPage() {
  updateCurrentYear();

  setupPrintButton();
  setupShareButton();

  createLanguageSelector();
  loadGoogleTranslate();

  // Start external services without delaying verification.
  detectVisitorLocation().catch(error => {
    console.warn(
      "Location initialization failed:",
      error
    );
  });

  loadExchangeRates().catch(error => {
    console.warn(
      "Exchange rate initialization failed:",
      error
    );
  });

  // Retrieve the applicant record immediately.
  await verifyApplicant();
}


// ============================================================
// 25. START SYSTEM
// ============================================================

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeVerificationPage,
    { once: true }
  );
} else {
  initializeVerificationPage();
}
