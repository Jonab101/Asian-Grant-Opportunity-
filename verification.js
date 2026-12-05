
/* ============================================================
   IAWBEG — PUBLIC APPLICANT VERIFICATION SYSTEM
   Firebase + Firestore + QR Verification
   Asian Languages + Google Translation
   Automatic Asian Country + Currency + Time Zone
   Automatic Grant Currency Conversion
   Applicant Photograph Display
   Print + Share

   FIREBASE PROJECT:
   grant-df006

   PUBLIC RECORDS:
   publicVerifications/{programmeId}

   PRIVATE BENEFICIARY RECORDS ARE NEVER PUBLICLY QUERIED.

   TIME ZONE:
   Default: Asia/Jakarta (Indonesia)
   Asian country selection takes priority.
   No African time-zone detection.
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

let visitorCountry = "ID";
let visitorTimezone = "Asia/Jakarta";
let visitorCurrency = "IDR";

let selectedCurrency = "IDR";

let clockInterval = null;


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
// 6. ASIAN COUNTRY DATABASE
// ============================================================

const ASIAN_COUNTRIES = {

  ID: {
    name: "Indonesia",
    timezone: "Asia/Jakarta",
    currency: "IDR",
    language: "id"
  },

  MY: {
    name: "Malaysia",
    timezone: "Asia/Kuala_Lumpur",
    currency: "MYR",
    language: "ms"
  },

  SG: {
    name: "Singapore",
    timezone: "Asia/Singapore",
    currency: "SGD",
    language: "en"
  },

  PH: {
    name: "Philippines",
    timezone: "Asia/Manila",
    currency: "PHP",
    language: "tl"
  },

  TH: {
    name: "Thailand",
    timezone: "Asia/Bangkok",
    currency: "THB",
    language: "th"
  },

  VN: {
    name: "Vietnam",
    timezone: "Asia/Ho_Chi_Minh",
    currency: "VND",
    language: "vi"
  },

  KH: {
    name: "Cambodia",
    timezone: "Asia/Phnom_Penh",
    currency: "KHR",
    language: "km"
  },

  LA: {
    name: "Laos",
    timezone: "Asia/Vientiane",
    currency: "LAK",
    language: "lo"
  },

  MM: {
    name: "Myanmar",
    timezone: "Asia/Yangon",
    currency: "MMK",
    language: "my"
  },

  BN: {
    name: "Brunei",
    timezone: "Asia/Brunei",
    currency: "BND",
    language: "ms"
  },

  JP: {
    name: "Japan",
    timezone: "Asia/Tokyo",
    currency: "JPY",
    language: "ja"
  },

  KR: {
    name: "South Korea",
    timezone: "Asia/Seoul",
    currency: "KRW",
    language: "ko"
  },

  KP: {
    name: "North Korea",
    timezone: "Asia/Pyongyang",
    currency: "KPW",
    language: "ko"
  },

  CN: {
    name: "China",
    timezone: "Asia/Shanghai",
    currency: "CNY",
    language: "zh-CN"
  },

  TW: {
    name: "Taiwan",
    timezone: "Asia/Taipei",
    currency: "TWD",
    language: "zh-TW"
  },

  MN: {
    name: "Mongolia",
    timezone: "Asia/Ulaanbaatar",
    currency: "MNT",
    language: "mn"
  },

  IN: {
    name: "India",
    timezone: "Asia/Kolkata",
    currency: "INR",
    language: "hi"
  },

  BD: {
    name: "Bangladesh",
    timezone: "Asia/Dhaka",
    currency: "BDT",
    language: "bn"
  },

  PK: {
    name: "Pakistan",
    timezone: "Asia/Karachi",
    currency: "PKR",
    language: "ur"
  },

  LK: {
    name: "Sri Lanka",
    timezone: "Asia/Colombo",
    currency: "LKR",
    language: "si"
  },

  NP: {
    name: "Nepal",
    timezone: "Asia/Kathmandu",
    currency: "NPR",
    language: "ne"
  },

  AF: {
    name: "Afghanistan",
    timezone: "Asia/Kabul",
    currency: "AFN",
    language: "ps"
  },

  UZ: {
    name: "Uzbekistan",
    timezone: "Asia/Tashkent",
    currency: "UZS",
    language: "uz"
  },

  KZ: {
    name: "Kazakhstan",
    timezone: "Asia/Almaty",
    currency: "KZT",
    language: "kk"
  },

  KG: {
    name: "Kyrgyzstan",
    timezone: "Asia/Bishkek",
    currency: "KGS",
    language: "ky"
  },

  TJ: {
    name: "Tajikistan",
    timezone: "Asia/Dushanbe",
    currency: "TJS",
    language: "tg"
  },

  TM: {
    name: "Turkmenistan",
    timezone: "Asia/Ashgabat",
    currency: "TMT",
    language: "tk"
  },

  AZ: {
    name: "Azerbaijan",
    timezone: "Asia/Baku",
    currency: "AZN",
    language: "az"
  },

  TR: {
    name: "Turkey",
    timezone: "Europe/Istanbul",
    currency: "TRY",
    language: "tr"
  },

  IR: {
    name: "Iran",
    timezone: "Asia/Tehran",
    currency: "IRR",
    language: "fa"
  },

  IL: {
    name: "Israel",
    timezone: "Asia/Jerusalem",
    currency: "ILS",
    language: "he"
  },

  SA: {
    name: "Saudi Arabia",
    timezone: "Asia/Riyadh",
    currency: "SAR",
    language: "ar"
  },

  AE: {
    name: "United Arab Emirates",
    timezone: "Asia/Dubai",
    currency: "AED",
    language: "ar"
  },

  QA: {
    name: "Qatar",
    timezone: "Asia/Qatar",
    currency: "QAR",
    language: "ar"
  },

  KW: {
    name: "Kuwait",
    timezone: "Asia/Kuwait",
    currency: "KWD",
    language: "ar"
  },

  BH: {
    name: "Bahrain",
    timezone: "Asia/Bahrain",
    currency: "BHD",
    language: "ar"
  },

  OM: {
    name: "Oman",
    timezone: "Asia/Muscat",
    currency: "OMR",
    language: "ar"
  },

  JO: {
    name: "Jordan",
    timezone: "Asia/Amman",
    currency: "JOD",
    language: "ar"
  },

  IQ: {
    name: "Iraq",
    timezone: "Asia/Baghdad",
    currency: "IQD",
    language: "ar"
  },

  YE: {
    name: "Yemen",
    timezone: "Asia/Aden",
    currency: "YER",
    language: "ar"
  },

  LB: {
    name: "Lebanon",
    timezone: "Asia/Beirut",
    currency: "LBP",
    language: "ar"
  }
};


// ============================================================
// 7. COUNTRY NAME ALIASES
// ============================================================

const COUNTRY_ALIASES = {
  "INDONESIA": "ID",
  "MALAYSIA": "MY",
  "SINGAPORE": "SG",
  "PHILIPPINES": "PH",
  "THAILAND": "TH",
  "VIETNAM": "VN",
  "CAMBODIA": "KH",
  "LAOS": "LA",
  "LAO PDR": "LA",
  "MYANMAR": "MM",
  "BURMA": "MM",
  "BRUNEI": "BN",
  "BRUNEI DARUSSALAM": "BN",

  "JAPAN": "JP",
  "SOUTH KOREA": "KR",
  "REPUBLIC OF KOREA": "KR",
  "NORTH KOREA": "KP",
  "CHINA": "CN",
  "TAIWAN": "TW",
  "MONGOLIA": "MN",

  "INDIA": "IN",
  "BANGLADESH": "BD",
  "PAKISTAN": "PK",
  "SRI LANKA": "LK",
  "NEPAL": "NP",
  "AFGHANISTAN": "AF",

  "UZBEKISTAN": "UZ",
  "KAZAKHSTAN": "KZ",
  "KYRGYZSTAN": "KG",
  "KYRGYZ REPUBLIC": "KG",
  "TAJIKISTAN": "TJ",
  "TURKMENISTAN": "TM",
  "AZERBAIJAN": "AZ",
  "TURKEY": "TR",
  "TÜRKIYE": "TR",

  "IRAN": "IR",
  "ISRAEL": "IL",
  "SAUDI ARABIA": "SA",
  "UNITED ARAB EMIRATES": "AE",
  "UAE": "AE",
  "QATAR": "QA",
  "KUWAIT": "KW",
  "BAHRAIN": "BH",
  "OMAN": "OM",
  "JORDAN": "JO",
  "IRAQ": "IQ",
  "YEMEN": "YE",
  "LEBANON": "LB"
};


// ============================================================
// 8. CURRENCY DATABASE
// ============================================================

const CURRENCY_NAMES = {
  GBP: "British Pound",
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
  KPW: "North Korean Won",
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
  YER: "Yemeni Rial",
  LBP: "Lebanese Pound",

  EUR: "Euro",
  CAD: "Canadian Dollar",
  AUD: "Australian Dollar",
  NZD: "New Zealand Dollar"
};


// ============================================================
// 9. GENERAL FUNCTIONS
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

function getCurrentLanguage() {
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

function getLocale() {
  const language = getCurrentLanguage();

  const localeMap = {
    id: "id-ID",
    ms: "ms-MY",
    tl: "fil-PH",
    th: "th-TH",
    vi: "vi-VN",
    km: "km-KH",
    lo: "lo-LA",
    my: "my-MM",

    ja: "ja-JP",
    ko: "ko-KR",
    "zh-CN": "zh-CN",
    "zh-TW": "zh-TW",
    mn: "mn-MN",

    hi: "hi-IN",
    bn: "bn-BD",
    ur: "ur-PK",
    ta: "ta-IN",
    te: "te-IN",
    ml: "ml-IN",
    kn: "kn-IN",
    gu: "gu-IN",
    mr: "mr-IN",
    pa: "pa-IN",
    ne: "ne-NP",
    si: "si-LK",

    uz: "uz-UZ",
    kk: "kk-KZ",
    ky: "ky-KG",
    tg: "tg-TJ",
    tk: "tk-TM",

    az: "az-AZ",
    tr: "tr-TR",
    fa: "fa-IR",
    ps: "ps-AF",
    ar: "ar-SA",
    he: "he-IL",

    en: "en-GB"
  };

  return localeMap[language] || "en-GB";
}

function formatDate(value) {
  if (!value) return "Not available";

  let date;

  if (typeof value.toDate === "function") {
    date = value.toDate();
  } else if (
    typeof value === "object" &&
    typeof value.seconds === "number"
  ) {
    date = new Date(value.seconds * 1000);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  try {
    return new Intl.DateTimeFormat(
      getLocale(),
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: visitorTimezone
      }
    ).format(date);
  } catch {
    return new Intl.DateTimeFormat(
      "en-GB",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta"
      }
    ).format(date);
  }
}

function formatCurrency(amount, currency) {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return "Not available";
  }

  try {
    return new Intl.NumberFormat(
      getLocale(),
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
// 10. VERIFICATION PAGE STATES
// ============================================================

function showLoading() {
  showElement("verificationLoading");

  hideElement("verificationNotFound");
  hideElement("verificationResult");
}

function showNotFound(message) {
  hideElement("verificationLoading");
  hideElement("verificationResult");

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

  showElement("verificationNotFound");

  const heading = $("verificationNotFound")
    ?.querySelector("h2");

  if (heading) {
    heading.textContent =
      "Verification Temporarily Unavailable";
  }

  setText(
    "verificationErrorMessage",
    message ||
    "Unable to connect to the verification service. Please try again."
  );
}


// ============================================================
// 11. COUNTRY DETECTION FROM APPLICANT RECORD
// ============================================================

function normalizeCountry(value) {
  if (!value) return "";

  const country = String(value)
    .trim()
    .toUpperCase();

  if (ASIAN_COUNTRIES[country]) {
    return country;
  }

  return COUNTRY_ALIASES[country] || "";
}

function getApplicantCountryCode() {
  if (!applicantRecord) return "";

  const possibleValues = [
    applicantRecord.countryCode,
    applicantRecord.country_code,
    applicantRecord.country,
    applicantRecord.nationality
  ];

  for (const value of possibleValues) {
    const code = normalizeCountry(value);

    if (code) return code;
  }

  return "";
}

function applyAsianCountry(countryCode) {
  const country =
    ASIAN_COUNTRIES[countryCode] ||
    ASIAN_COUNTRIES.ID;

  visitorCountry =
    ASIAN_COUNTRIES[countryCode]
      ? countryCode
      : "ID";

  visitorTimezone = country.timezone;
  visitorCurrency = country.currency;

  selectedCurrency = country.currency;

  updateVisitorTime();
  populateCurrencySelector();
}


// ============================================================
// 12. TIME-ZONE AND LIVE CLOCK
// ============================================================

function updateVisitorTime() {
  const now = new Date();

  let localTime;

  try {
    localTime = new Intl.DateTimeFormat(
      getLocale(),
      {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: visitorTimezone
      }
    ).format(now);

  } catch (error) {
    console.warn(
      "Time formatting fallback:",
      error
    );

    localTime = new Intl.DateTimeFormat(
      "id-ID",
      {
        dateStyle: "full",
        timeStyle: "medium",
        timeZone: "Asia/Jakarta"
      }
    ).format(now);
  }

  setText(
    "verificationTimestamp",
    `Local time: ${localTime} (${visitorTimezone})`
  );
}

function startLiveClock() {
  if (clockInterval) {
    clearInterval(clockInterval);
  }

  updateVisitorTime();

  clockInterval = setInterval(
    updateVisitorTime,
    1000
  );
}


// ============================================================
// 13. LANGUAGE PREFERENCE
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
  const countryCode = getApplicantCountryCode();

  if (
    countryCode &&
    COUNTRY_LANGUAGE[countryCode]
  ) {
    return COUNTRY_LANGUAGE[countryCode];
  }

  // Indonesia is the default Asian language.
  return "id";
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
// 14. GOOGLE TRANSLATE COOKIE MANAGEMENT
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
// 15. LANGUAGE SELECTOR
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
// 16. GOOGLE TRANSLATE INITIALIZATION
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
// 17. AUTOMATIC CURRENCY DISPLAY
// ============================================================

function populateCurrencySelector() {
  const selector = $("localCurrencySelect");

  if (!selector) {
    updateConvertedGrant();
    return;
  }

  // Keep the automatically selected currency.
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
    visitorCurrency || "IDR";

  selector.value = selectedCurrency;

  // Visitors do not need to select a currency manually.
  selector.disabled = true;
  selector.setAttribute(
    "aria-label",
    "Automatically detected applicant currency"
  );

  selector.title =
    "Currency is selected automatically from the applicant's country.";

  updateConvertedGrant();
}


// ============================================================
// 18. EXCHANGE RATE API
// ============================================================

async function loadExchangeRates() {
  try {
    const response = await fetch(
      "https://open.er-api.com/v6/latest/GBP",
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error(
        "Exchange rate service unavailable"
      );
    }

    const data = await response.json();

    if (data.result !== "success") {
      throw new Error(
        "Exchange rate request failed"
      );
    }

    exchangeRates = data.rates || {};

    updateConvertedGrant();

    setText(
      "exchangeRateInformation",
      "Indicative exchange rates. Last updated: " +
      (data.time_last_update_utc ||
        "Latest available rate")
    );

  } catch (error) {
    console.warn(
      "Currency conversion unavailable:",
      error
    );

    setText(
      "exchangeRateInformation",
      "Currency conversion is temporarily unavailable. Please try again later."
    );

    updateConvertedGrant();
  }
}


// ============================================================
// 19. GRANT CURRENCY CONVERSION
// ============================================================

function updateConvertedGrant() {
  if (!applicantRecord) return;

  const amount = Number(
    applicantRecord.grantAmountGBP
  );

  const baseAmount = Number.isFinite(amount)
    ? amount
    : 0;

  const baseCurrency = $("baseCurrency");

  if (baseCurrency) {
    baseCurrency.value = "GBP";
  }

  setText(
    "grantAmountGBP",
    formatCurrency(baseAmount, "GBP")
  );

  const currency =
    selectedCurrency || "IDR";

  if (currency === "GBP") {
    setText(
      "convertedGrantAmount",
      formatCurrency(baseAmount, "GBP")
    );

    return;
  }

  const rate = Number(
    exchangeRates[currency]
  );

  if (!Number.isFinite(rate) || rate <= 0) {
    setText(
      "convertedGrantAmount",
      "Conversion temporarily unavailable"
    );

    return;
  }

  const convertedAmount =
    baseAmount * rate;

  setText(
    "convertedGrantAmount",
    formatCurrency(
      convertedAmount,
      currency
    )
  );

  setText(
    "convertedGrantCurrency",
    CURRENCY_NAMES[currency] || currency
  );
}


// ============================================================
// 20. APPROVAL VALIDATION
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
// 21. APPLICANT PHOTOGRAPH
// ============================================================

function getApplicantPhotoUrl(record) {
  if (!record) return "";

  // Support different image field names that may
  // exist in the public verification document.

  const possiblePhotos = [
    record.photo,
    record.photoURL,
    record.photoUrl,
    record.applicantPhoto,
    record.applicantPhotoURL,
    record.applicantPhotoUrl,
    record.profileImage,
    record.profileImageURL,
    record.profileImageUrl,
    record.image,
    record.imageURL,
    record.imageUrl,
    record.image_url,
    record.photo_url,
    record.cloudinaryUrl,
    record.cloudinaryURL
  ];

  for (const item of possiblePhotos) {
    if (typeof item === "string" && item.trim()) {
      return item.trim();
    }

    if (
      item &&
      typeof item === "object"
    ) {
      const nestedUrl =
        item.url ||
        item.secure_url ||
        item.downloadURL;

      if (
        typeof nestedUrl === "string" &&
        nestedUrl.trim()
      ) {
        return nestedUrl.trim();
      }
    }
  }

  return "";
}

function displayApplicantPhoto(record) {
  const image = $("applicantPhoto");

  const placeholder =
    $("applicantPhotoPlaceholder");

  if (!image) {
    console.warn(
      "Applicant image element #applicantPhoto was not found in the HTML."
    );

    return;
  }

  const photoUrl =
    getApplicantPhotoUrl(record);

  if (
    !photoUrl ||
    !/^https?:\/\//i.test(photoUrl)
  ) {
    image.removeAttribute("src");
    image.style.display = "none";

    if (placeholder) {
      placeholder.style.display = "flex";
    }

    return;
  }

  image.onload = () => {
    image.style.display = "block";
    image.style.visibility = "visible";
    image.style.objectFit = "cover";

    if (placeholder) {
      placeholder.style.display = "none";
    }
  };

  image.onerror = () => {
    console.error(
      "Applicant photograph could not be loaded:",
      photoUrl
    );

    image.removeAttribute("src");
    image.style.display = "none";

    if (placeholder) {
      placeholder.style.display = "flex";
    }
  };

  image.alt = "Applicant photograph";
  image.style.objectFit = "cover";

  image.style.maxWidth = "100%";

  image.src = photoUrl;
}


// ============================================================
// 22. DISPLAY VERIFIED APPLICANT
// ============================================================

function displayApplicant(record) {
  applicantRecord = record;

  // Determine the applicant's Asian country first.
  const countryCode =
    getApplicantCountryCode();

  applyAsianCountry(countryCode || "ID");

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

  // Display the applicant's uploaded photograph.
  displayApplicantPhoto(record);

  // Automatically update the grant conversion.
  updateConvertedGrant();

  // Start the Asian local clock.
  startLiveClock();

  hideElement("verificationLoading");
  hideElement("verificationNotFound");

  showElement("verificationResult");

  // Reapply the selected language after applicant data loads.
  const selector = $("verificationLanguageSelector");

  if (selector) {
    selector.value = getPreferredLanguage();
  }
}


// ============================================================
// 23. FIRESTORE VERIFICATION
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
// 24. PRINT VERIFICATION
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
// 25. SHARE VERIFICATION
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
// 26. CURRENT YEAR
// ============================================================

function updateCurrentYear() {
  setText(
    "currentYear",
    new Date().getFullYear()
  );
}


// ============================================================
// 27. INITIALIZE VERIFICATION PAGE
// ============================================================

async function initializeVerificationPage() {
  updateCurrentYear();

  setupPrintButton();
  setupShareButton();

  // Indonesia is the initial Asian default.
  applyAsianCountry("ID");

  createLanguageSelector();
  loadGoogleTranslate();

  // Load exchange rates without delaying verification.
  loadExchangeRates().catch(error => {
    console.warn(
      "Exchange rate initialization failed:",
      error
    );
  });

  // Retrieve the applicant record immediately.
  await verifyApplicant();

  // Apply the language after the applicant's country
  // has been identified.
  if (applicantRecord) {
    applyAutomaticLanguage();
  }
}


// ============================================================
// 28. START SYSTEM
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
