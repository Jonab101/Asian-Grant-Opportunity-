/* ============================================================
   IAWBEG — PUBLIC APPLICANT VERIFICATION SYSTEM
   Complete Updated JavaScript

   Firebase + Firestore + QR Verification
   Automatic Asian Country, Currency and Time Zone
   Google Translation + Grant Currency Conversion
   Applicant Photo + Professional Print + PDF + Share

   PROGRAMME NAME: IAWBEG Women Employment
   FIREBASE PROJECT: grant-df006
   PUBLIC COLLECTION: publicVerifications/{programmeId}

   UPDATED:
   - Uses the actual IAWBEG Font Awesome logo icon.
   - Professional print/PDF header.
   - Official programme name on print and PDF.
   - Prints original GBP and converted local currency.
   - Waits for exchange rates before printing.
   - Preserves applicant photo and QR code.
   - Improved print-only layout.
   - Correctly handles the CSS .hidden class.
   - Prevents endless loading.
   - Keeps Asian time zones only.
   - Defaults to Indonesia when location detection fails.
   ============================================================ */


/* ============================================================
   1. FIREBASE IMPORTS
   ============================================================ */

import {
  initializeApp,
  getApps
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getFirestore,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


/* ============================================================
   2. FIREBASE CONFIGURATION
   ============================================================ */

const firebaseConfig = {
  apiKey: "AIzaSyBzw7cxSITD3zVnI4oU6SiXTe_NHPJHpMY",
  authDomain: "grant-df006.firebaseapp.com",
  projectId: "grant-df006",
  storageBucket: "grant-df006.firebasestorage.app",
  messagingSenderId: "872639196824",
  appId: "1:872639196824:web:4ede52df00a34ccad72aed"
};

const existingApp = getApps().find(
  item => item.name === "[DEFAULT]"
);

const app = existingApp || initializeApp(firebaseConfig);
const db = getFirestore(app);


/* ============================================================
   3. GLOBAL CONFIGURATION
   ============================================================ */

const PROGRAMME_NAME = "IAWBEG Women Employment";

const DEFAULT_COUNTRY = "ID";
const DEFAULT_TIMEZONE = "Asia/Jakarta";
const DEFAULT_CURRENCY = "IDR";
const BASE_CURRENCY = "GBP";

const EXCHANGE_RATE_URL =
  "https://open.er-api.com/v6/latest/GBP";

const LOCATION_URL = "https://ipwho.is/";

const FIRESTORE_TIMEOUT = 15000;
const NETWORK_TIMEOUT = 8000;

let applicantRecord = null;
let visitorCountry = null;

let visitorTimezone = DEFAULT_TIMEZONE;
let visitorCurrency = DEFAULT_CURRENCY;
let visitorLocale = "id-ID";

let exchangeRates = {};
let selectedLanguage = "id";

let clockInterval = null;
let currentProgrammeId = null;
let locationPromise = null;


/* ============================================================
   4. ASIAN COUNTRY CONFIGURATION
   ============================================================ */

const ASIAN_COUNTRIES = {
  ID: {
    name: "Indonesia",
    timezone: "Asia/Jakarta",
    currency: "IDR",
    locale: "id-ID",
    language: "id"
  },
  MY: {
    name: "Malaysia",
    timezone: "Asia/Kuala_Lumpur",
    currency: "MYR",
    locale: "ms-MY",
    language: "ms"
  },
  SG: {
    name: "Singapore",
    timezone: "Asia/Singapore",
    currency: "SGD",
    locale: "en-SG",
    language: "en"
  },
  PH: {
    name: "Philippines",
    timezone: "Asia/Manila",
    currency: "PHP",
    locale: "fil-PH",
    language: "tl"
  },
  TH: {
    name: "Thailand",
    timezone: "Asia/Bangkok",
    currency: "THB",
    locale: "th-TH",
    language: "th"
  },
  VN: {
    name: "Vietnam",
    timezone: "Asia/Ho_Chi_Minh",
    currency: "VND",
    locale: "vi-VN",
    language: "vi"
  },
  KH: {
    name: "Cambodia",
    timezone: "Asia/Phnom_Penh",
    currency: "KHR",
    locale: "km-KH",
    language: "km"
  },
  LA: {
    name: "Laos",
    timezone: "Asia/Vientiane",
    currency: "LAK",
    locale: "lo-LA",
    language: "lo"
  },
  MM: {
    name: "Myanmar",
    timezone: "Asia/Yangon",
    currency: "MMK",
    locale: "my-MM",
    language: "my"
  },
  BN: {
    name: "Brunei",
    timezone: "Asia/Brunei",
    currency: "BND",
    locale: "ms-BN",
    language: "ms"
  },
  TL: {
    name: "Timor-Leste",
    timezone: "Asia/Dili",
    currency: "USD",
    locale: "en-TL",
    language: "en"
  },
  JP: {
    name: "Japan",
    timezone: "Asia/Tokyo",
    currency: "JPY",
    locale: "ja-JP",
    language: "ja"
  },
  KR: {
    name: "South Korea",
    timezone: "Asia/Seoul",
    currency: "KRW",
    locale: "ko-KR",
    language: "ko"
  },
  CN: {
    name: "China",
    timezone: "Asia/Shanghai",
    currency: "CNY",
    locale: "zh-CN",
    language: "zh-CN"
  },
  TW: {
    name: "Taiwan",
    timezone: "Asia/Taipei",
    currency: "TWD",
    locale: "zh-TW",
    language: "zh-TW"
  },
  HK: {
    name: "Hong Kong",
    timezone: "Asia/Hong_Kong",
    currency: "HKD",
    locale: "zh-HK",
    language: "zh-TW"
  },
  IN: {
    name: "India",
    timezone: "Asia/Kolkata",
    currency: "INR",
    locale: "en-IN",
    language: "hi"
  },
  PK: {
    name: "Pakistan",
    timezone: "Asia/Karachi",
    currency: "PKR",
    locale: "ur-PK",
    language: "ur"
  },
  BD: {
    name: "Bangladesh",
    timezone: "Asia/Dhaka",
    currency: "BDT",
    locale: "bn-BD",
    language: "bn"
  },
  NP: {
    name: "Nepal",
    timezone: "Asia/Kathmandu",
    currency: "NPR",
    locale: "ne-NP",
    language: "ne"
  },
  LK: {
    name: "Sri Lanka",
    timezone: "Asia/Colombo",
    currency: "LKR",
    locale: "si-LK",
    language: "si"
  },
  MV: {
    name: "Maldives",
    timezone: "Indian/Maldives",
    currency: "MVR",
    locale: "en-MV",
    language: "en"
  },
  BT: {
    name: "Bhutan",
    timezone: "Asia/Thimphu",
    currency: "BTN",
    locale: "en-BT",
    language: "en"
  },
  AF: {
    name: "Afghanistan",
    timezone: "Asia/Kabul",
    currency: "AFN",
    locale: "fa-AF",
    language: "fa"
  },
  IR: {
    name: "Iran",
    timezone: "Asia/Tehran",
    currency: "IRR",
    locale: "fa-IR",
    language: "fa"
  },
  IQ: {
    name: "Iraq",
    timezone: "Asia/Baghdad",
    currency: "IQD",
    locale: "ar-IQ",
    language: "ar"
  },
  SA: {
    name: "Saudi Arabia",
    timezone: "Asia/Riyadh",
    currency: "SAR",
    locale: "ar-SA",
    language: "ar"
  },
  AE: {
    name: "United Arab Emirates",
    timezone: "Asia/Dubai",
    currency: "AED",
    locale: "ar-AE",
    language: "ar"
  },
  QA: {
    name: "Qatar",
    timezone: "Asia/Qatar",
    currency: "QAR",
    locale: "ar-QA",
    language: "ar"
  },
  KW: {
    name: "Kuwait",
    timezone: "Asia/Kuwait",
    currency: "KWD",
    locale: "ar-KW",
    language: "ar"
  },
  BH: {
    name: "Bahrain",
    timezone: "Asia/Bahrain",
    currency: "BHD",
    locale: "ar-BH",
    language: "ar"
  },
  OM: {
    name: "Oman",
    timezone: "Asia/Muscat",
    currency: "OMR",
    locale: "ar-OM",
    language: "ar"
  },
  YE: {
    name: "Yemen",
    timezone: "Asia/Aden",
    currency: "YER",
    locale: "ar-YE",
    language: "ar"
  },
  JO: {
    name: "Jordan",
    timezone: "Asia/Amman",
    currency: "JOD",
    locale: "ar-JO",
    language: "ar"
  },
  LB: {
    name: "Lebanon",
    timezone: "Asia/Beirut",
    currency: "LBP",
    locale: "ar-LB",
    language: "ar"
  },
  IL: {
    name: "Israel",
    timezone: "Asia/Jerusalem",
    currency: "ILS",
    locale: "he-IL",
    language: "he"
  },
  TR: {
    name: "Turkey",
    timezone: "Europe/Istanbul",
    currency: "TRY",
    locale: "tr-TR",
    language: "tr"
  },
  KZ: {
    name: "Kazakhstan",
    timezone: "Asia/Almaty",
    currency: "KZT",
    locale: "kk-KZ",
    language: "kk"
  },
  UZ: {
    name: "Uzbekistan",
    timezone: "Asia/Tashkent",
    currency: "UZS",
    locale: "uz-UZ",
    language: "uz"
  },
  KG: {
    name: "Kyrgyzstan",
    timezone: "Asia/Bishkek",
    currency: "KGS",
    locale: "ky-KG",
    language: "ky"
  },
  TJ: {
    name: "Tajikistan",
    timezone: "Asia/Dushanbe",
    currency: "TJS",
    locale: "tg-TJ",
    language: "tg"
  },
  TM: {
    name: "Turkmenistan",
    timezone: "Asia/Ashgabat",
    currency: "TMT",
    locale: "tk-TM",
    language: "tk"
  },
  AZ: {
    name: "Azerbaijan",
    timezone: "Asia/Baku",
    currency: "AZN",
    locale: "az-AZ",
    language: "az"
  },
  GE: {
    name: "Georgia",
    timezone: "Asia/Tbilisi",
    currency: "GEL",
    locale: "ka-GE",
    language: "ka"
  },
  AM: {
    name: "Armenia",
    timezone: "Asia/Yerevan",
    currency: "AMD",
    locale: "hy-AM",
    language: "hy"
  },
  PS: {
    name: "Palestine",
    timezone: "Asia/Gaza",
    currency: "ILS",
    locale: "ar-PS",
    language: "ar"
  }
};


/* ============================================================
   5. COUNTRY NORMALIZATION
   ============================================================ */

const COUNTRY_ALIASES = {
  indonesia: "ID",
  malaysia: "MY",
  singapore: "SG",
  philippines: "PH",
  thailand: "TH",
  vietnam: "VN",
  cambodia: "KH",
  laos: "LA",
  myanmar: "MM",
  burma: "MM",
  brunei: "BN",
  "timor-leste": "TL",
  "east timor": "TL",
  japan: "JP",
  "south korea": "KR",
  "korea, republic of": "KR",
  china: "CN",
  taiwan: "TW",
  "hong kong": "HK",
  india: "IN",
  pakistan: "PK",
  bangladesh: "BD",
  nepal: "NP",
  "sri lanka": "LK",
  maldives: "MV",
  bhutan: "BT",
  afghanistan: "AF",
  iran: "IR",
  iraq: "IQ",
  "saudi arabia": "SA",
  "united arab emirates": "AE",
  uae: "AE",
  qatar: "QA",
  kuwait: "KW",
  bahrain: "BH",
  oman: "OM",
  yemen: "YE",
  jordan: "JO",
  lebanon: "LB",
  israel: "IL",
  turkey: "TR",
  türkiye: "TR",
  kazakhstan: "KZ",
  uzbekistan: "UZ",
  kyrgyzstan: "KG",
  tajikistan: "TJ",
  turkmenistan: "TM",
  azerbaijan: "AZ",
  georgia: "GE",
  armenia: "AM",
  palestine: "PS"
};

function normalizeCountryCode(value) {
  if (!value) return DEFAULT_COUNTRY;

  const input = String(value).trim();
  const upper = input.toUpperCase();

  if (ASIAN_COUNTRIES[upper]) return upper;

  return COUNTRY_ALIASES[input.toLowerCase()] ||
    DEFAULT_COUNTRY;
}


/* ============================================================
   6. COUNTRY, TIMEZONE AND CURRENCY
   ============================================================ */

function applyAsianCountry(countryCode) {
  const code = normalizeCountryCode(countryCode);

  const country =
    ASIAN_COUNTRIES[code] ||
    ASIAN_COUNTRIES[DEFAULT_COUNTRY];

  visitorCountry = country;
  visitorTimezone = country.timezone;
  visitorCurrency = country.currency;
  visitorLocale = country.locale;

  populateCurrencySelector();
  updateVisitorTime();
  updateConvertedGrant();

  return country;
}


/* ============================================================
   7. NETWORK TIMEOUT HELPER
   ============================================================ */

function fetchWithTimeout(
  url,
  options = {},
  timeout = NETWORK_TIMEOUT
) {
  const controller = new AbortController();

  const timer = setTimeout(
    () => controller.abort(),
    timeout
  );

  return fetch(url, {
    ...options,
    signal: controller.signal
  }).finally(() => clearTimeout(timer));
}


/* ============================================================
   8. AUTOMATIC VISITOR LOCATION
   ============================================================ */

async function detectVisitorLocation() {
  if (locationPromise) return locationPromise;

  locationPromise = (async () => {
    try {
      const response = await fetchWithTimeout(
        LOCATION_URL,
        { cache: "no-store" },
        NETWORK_TIMEOUT
      );

      if (!response.ok) {
        throw new Error("Location service unavailable.");
      }

      const data = await response.json();

      if (data.success === false) {
        throw new Error("Location detection failed.");
      }

      const code = normalizeCountryCode(
        data.country_code || data.country
      );

      const country = applyAsianCountry(code);

      console.log("IAWBEG visitor country:", country.name);

      return country;

    } catch (error) {
      console.warn(
        "Using default Asian country: Indonesia.",
        error
      );

      return applyAsianCountry(DEFAULT_COUNTRY);
    }
  })();

  return locationPromise;
}


/* ============================================================
   9. LANGUAGE CONFIGURATION
   ============================================================ */

const LANGUAGES = [
  ["en", "English"],
  ["id", "Indonesian"],
  ["ms", "Malay"],
  ["tl", "Filipino"],
  ["th", "Thai"],
  ["vi", "Vietnamese"],
  ["km", "Khmer"],
  ["lo", "Lao"],
  ["my", "Burmese"],
  ["ja", "Japanese"],
  ["ko", "Korean"],
  ["zh-CN", "Chinese Simplified"],
  ["zh-TW", "Chinese Traditional"],
  ["hi", "Hindi"],
  ["bn", "Bengali"],
  ["ur", "Urdu"],
  ["ta", "Tamil"],
  ["te", "Telugu"],
  ["ml", "Malayalam"],
  ["kn", "Kannada"],
  ["gu", "Gujarati"],
  ["mr", "Marathi"],
  ["pa", "Punjabi"],
  ["ne", "Nepali"],
  ["si", "Sinhala"],
  ["fa", "Persian"],
  ["ar", "Arabic"],
  ["he", "Hebrew"],
  ["tr", "Turkish"],
  ["kk", "Kazakh"],
  ["uz", "Uzbek"],
  ["ky", "Kyrgyz"],
  ["tg", "Tajik"],
  ["tk", "Turkmen"],
  ["az", "Azerbaijani"],
  ["ka", "Georgian"],
  ["hy", "Armenian"]
];

const LANGUAGE_LOCALES = {
  en: "en-GB",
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
  fa: "fa-IR",
  ar: "ar-SA",
  he: "he-IL",
  tr: "tr-TR",
  kk: "kk-KZ",
  uz: "uz-UZ",
  ky: "ky-KG",
  tg: "tg-TJ",
  tk: "tk-TM",
  az: "az-AZ",
  ka: "ka-GE",
  hy: "hy-AM"
};

function getLocale() {
  return LANGUAGE_LOCALES[selectedLanguage] ||
    visitorLocale;
}

function getSavedLanguage() {
  try {
    return localStorage.getItem(
      "iawbegVerificationLanguage"
    );
  } catch {
    return null;
  }
}


/* ============================================================
   10. LANGUAGE SELECTOR
   ============================================================ */

function createLanguageSelector() {
  let selector = document.getElementById(
    "verificationLanguageSelector"
  );

  if (!selector) {
    const container =
      document.querySelector(".verification-language") ||
      document.querySelector(".language-selector-container") ||
      document.querySelector(".verification-header");

    if (!container) {
      console.warn("Language selector container not found.");
      return null;
    }

    selector = document.createElement("select");
    selector.id = "verificationLanguageSelector";
    selector.className = "verification-language-selector";

    container.appendChild(selector);
  }

  selector.innerHTML = "";

  LANGUAGES.forEach(([code, name]) => {
    const option = document.createElement("option");

    option.value = code;
    option.textContent = name;

    selector.appendChild(option);
  });

  const saved = getSavedLanguage();

  selectedLanguage =
    saved ||
    visitorCountry?.language ||
    "id";

  if (!LANGUAGES.some(([code]) => code === selectedLanguage)) {
    selectedLanguage = "en";
  }

  selector.value = selectedLanguage;

  selector.addEventListener("change", () => {
    selectedLanguage = selector.value;

    try {
      localStorage.setItem(
        "iawbegVerificationLanguage",
        selectedLanguage
      );
    } catch (error) {
      console.warn("Language preference could not be saved.", error);
    }

    applyGoogleTranslation(selectedLanguage);
    updateVisitorTime();
    updateConvertedGrant();
  });

  return selector;
}


/* ============================================================
   11. GOOGLE TRANSLATION
   ============================================================ */

function applyGoogleTranslation(language) {
  const cookieValue = `/en/${language}`;

  if (language === "en") {
    document.cookie =
      "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";

    return;
  }

  document.cookie =
    `googtrans=${cookieValue}; path=/`;

  const combo = document.querySelector(".goog-te-combo");

  if (combo) {
    combo.value = language;
    combo.dispatchEvent(new Event("change"));
  }
}

window.googleTranslateElementInit = function () {
  if (!window.google?.translate?.TranslateElement) return;

  new window.google.translate.TranslateElement(
    {
      pageLanguage: "en",
      includedLanguages: LANGUAGES
        .map(([code]) => code)
        .join(","),
      autoDisplay: false
    },
    "google_translate_element"
  );

  setTimeout(() => {
    if (selectedLanguage !== "en") {
      applyGoogleTranslation(selectedLanguage);
    }
  }, 1000);
};

function loadGoogleTranslate() {
  if (document.getElementById("google-translate-script")) {
    return;
  }

  let container = document.getElementById(
    "google_translate_element"
  );

  if (!container) {
    container = document.createElement("div");
    container.id = "google_translate_element";
    container.style.display = "none";

    document.body.appendChild(container);
  }

  const script = document.createElement("script");

  script.id = "google-translate-script";
  script.src =
    "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  script.async = true;

  document.head.appendChild(script);
}


/* ============================================================
   12. AUTOMATIC CURRENCY SELECTOR
   ============================================================ */

const CURRENCY_NAMES = {
  IDR: "Indonesian Rupiah",
  MYR: "Malaysian Ringgit",
  SGD: "Singapore Dollar",
  PHP: "Philippine Peso",
  THB: "Thai Baht",
  VND: "Vietnamese Dong",
  KHR: "Cambodian Riel",
  LAK: "Lao Kip",
  MMK: "Myanmar Kyat",
  BND: "Brunei Dollar",
  USD: "US Dollar",
  JPY: "Japanese Yen",
  KRW: "South Korean Won",
  CNY: "Chinese Yuan",
  TWD: "Taiwan Dollar",
  HKD: "Hong Kong Dollar",
  INR: "Indian Rupee",
  PKR: "Pakistani Rupee",
  BDT: "Bangladeshi Taka",
  NPR: "Nepalese Rupee",
  LKR: "Sri Lankan Rupee",
  MVR: "Maldivian Rufiyaa",
  BTN: "Bhutanese Ngultrum",
  AFN: "Afghan Afghani",
  IRR: "Iranian Rial",
  IQD: "Iraqi Dinar",
  SAR: "Saudi Riyal",
  AED: "UAE Dirham",
  QAR: "Qatari Riyal",
  KWD: "Kuwaiti Dinar",
  BHD: "Bahraini Dinar",
  OMR: "Omani Rial",
  YER: "Yemeni Rial",
  JOD: "Jordanian Dinar",
  LBP: "Lebanese Pound",
  ILS: "Israeli Shekel",
  TRY: "Turkish Lira",
  KZT: "Kazakhstani Tenge",
  UZS: "Uzbekistani Som",
  KGS: "Kyrgyzstani Som",
  TJS: "Tajikistani Somoni",
  TMT: "Turkmenistani Manat",
  AZN: "Azerbaijani Manat",
  GEL: "Georgian Lari",
  AMD: "Armenian Dram"
};

function populateCurrencySelector() {
  const selector = document.getElementById(
    "localCurrencySelect"
  );

  if (!selector) return;

  selector.innerHTML = "";

  const option = document.createElement("option");

  option.value = visitorCurrency;
  option.textContent =
    `${CURRENCY_NAMES[visitorCurrency] || visitorCurrency} (${visitorCurrency})`;

  selector.appendChild(option);

  selector.value = visitorCurrency;
  selector.disabled = true;
}


/* ============================================================
   13. EXCHANGE RATE LOADING
   ============================================================ */

async function loadExchangeRates() {
  try {
    const response = await fetchWithTimeout(
      EXCHANGE_RATE_URL,
      { cache: "no-store" },
      NETWORK_TIMEOUT
    );

    if (!response.ok) {
      throw new Error("Exchange-rate service returned an error.");
    }

    const data = await response.json();

    if (data.result !== "success" || !data.rates) {
      throw new Error("Exchange-rate data is invalid.");
    }

    exchangeRates = data.rates;

    updateConvertedGrant();

  } catch (error) {
    console.error("Exchange-rate loading error:", error);

    const info = document.getElementById(
      "exchangeRateInformation"
    );

    if (info) {
      info.textContent =
        "Currency conversion is temporarily unavailable. Please try again later.";
    }
  }
}


/* ============================================================
   14. CURRENCY FORMATTING
   ============================================================ */

function formatCurrency(amount, currency) {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "—";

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


/* ============================================================
   15. GRANT AMOUNT
   ============================================================ */

function getGrantAmountGBP(record) {
  const possibleAmounts = [
    record?.grantAmountGBP,
    record?.amountGBP,
    record?.approvedAmountGBP,
    record?.grantAmount,
    record?.grant,
    record?.approvedAmount,
    record?.amount
  ];

  for (const item of possibleAmounts) {
    if (
      item === null ||
      item === undefined ||
      item === ""
    ) {
      continue;
    }

    const value = Number(
      String(item).replace(/[^0-9.-]/g, "")
    );

    if (Number.isFinite(value)) {
      return value;
    }
  }

  return null;
}


/* ============================================================
   16. PROFESSIONAL IAWBEG PRINT HEADER
   Uses the actual Font Awesome logo icon from the HTML.
   ============================================================ */

function createPrintHeader() {
  const result = document.getElementById(
    "verificationResult"
  );

  if (!result) return;

  let header = document.getElementById(
    "verificationPrintHeader"
  );

  if (!header) {
    header = document.createElement("div");
    header.id = "verificationPrintHeader";
    header.className = "verification-print-header";

    const logoArea = document.createElement("div");
    logoArea.className = "verification-print-logo-area";

    const logoIcon = document.createElement("i");
    logoIcon.className =
      "fa-solid fa-hands-holding-circle verification-print-logo-icon";
    logoIcon.setAttribute("aria-hidden", "true");

    logoArea.appendChild(logoIcon);

    const headingArea = document.createElement("div");
    headingArea.className = "verification-print-heading";

    const organisation = document.createElement("p");
    organisation.className = "verification-print-organisation";
    organisation.textContent = "IAWBEG";

    const programme = document.createElement("h2");
    programme.className = "verification-print-programme-title";
    programme.textContent = PROGRAMME_NAME;

    const subtitle = document.createElement("p");
    subtitle.className = "verification-print-subtitle";
    subtitle.textContent = "PUBLIC APPLICANT VERIFICATION";

    headingArea.appendChild(organisation);
    headingArea.appendChild(programme);
    headingArea.appendChild(subtitle);

    header.appendChild(logoArea);
    header.appendChild(headingArea);

    result.insertBefore(header, result.firstChild);
  }

  const programmeTitle = header.querySelector(
    ".verification-print-programme-title"
  );

  if (programmeTitle) {
    programmeTitle.textContent = PROGRAMME_NAME;
  }
}


/* ============================================================
   17. PRINT PROGRAMME DETAILS
   ============================================================ */

function updatePrintProgrammeDetails() {
  const result = document.getElementById(
    "verificationResult"
  );

  if (!result) return;

  let programme = document.getElementById(
    "verificationPrintProgramme"
  );

  if (!programme) {
    programme = document.createElement("div");
    programme.id = "verificationPrintProgramme";
    programme.className = "verification-print-programme";

    const label = document.createElement("strong");
    label.textContent = "Programme: ";

    const value = document.createElement("span");
    value.id = "verificationPrintProgrammeName";
    value.textContent = PROGRAMME_NAME;

    programme.appendChild(label);
    programme.appendChild(value);

    const header = document.getElementById(
      "verificationPrintHeader"
    );

    if (header?.nextSibling) {
      result.insertBefore(programme, header.nextSibling);
    } else {
      result.appendChild(programme);
    }
  }

  const name = document.getElementById(
    "verificationPrintProgrammeName"
  );

  if (name) {
    name.textContent = PROGRAMME_NAME;
  }
}


/* ============================================================
   18. PRINT CURRENCY SUMMARY
   Displays BOTH GBP and converted Asian currency.
   ============================================================ */

function updatePrintCurrencySummary() {
  const result = document.getElementById(
    "verificationResult"
  );

  if (!result || !applicantRecord) return;

  let summary = document.getElementById(
    "printCurrencySummary"
  );

  if (!summary) {
    summary = document.createElement("section");

    summary.id = "printCurrencySummary";
    summary.className = "print-currency-summary";

    const heading = document.createElement("h3");
    heading.textContent = "GRANT AMOUNT DETAILS";

    const originalLabel = document.createElement("p");
    originalLabel.className = "print-original-label";

    const convertedLabel = document.createElement("p");
    convertedLabel.className = "print-converted-label";

    const rateLabel = document.createElement("p");
    rateLabel.className = "print-exchange-rate-label";

    summary.appendChild(heading);
    summary.appendChild(originalLabel);
    summary.appendChild(convertedLabel);
    summary.appendChild(rateLabel);

    result.appendChild(summary);
  }

  const amount = getGrantAmountGBP(applicantRecord);

  const originalLabel = summary.querySelector(
    ".print-original-label"
  );

  const convertedLabel = summary.querySelector(
    ".print-converted-label"
  );

  const rateLabel = summary.querySelector(
    ".print-exchange-rate-label"
  );

  if (amount === null) {
    originalLabel.textContent =
      "Original grant amount (GBP): Unavailable";

    convertedLabel.textContent =
      "Converted grant amount: Unavailable";

    rateLabel.textContent = "";

    return;
  }

  const originalMoney = formatCurrency(
    amount,
    BASE_CURRENCY
  );

  originalLabel.textContent =
    `Original grant amount (GBP): ${originalMoney}`;

  const rate = visitorCurrency === BASE_CURRENCY
    ? 1
    : Number(exchangeRates[visitorCurrency]);

  if (!Number.isFinite(rate) || rate <= 0) {
    convertedLabel.textContent =
      `Converted grant amount (${visitorCurrency}): Conversion unavailable`;

    rateLabel.textContent =
      "Exchange rate: Temporarily unavailable";

    return;
  }

  const convertedMoney = formatCurrency(
    amount * rate,
    visitorCurrency
  );

  convertedLabel.textContent =
    `Converted grant amount (${visitorCurrency}): ${convertedMoney}`;

  rateLabel.textContent =
    `Exchange rate: 1 GBP = ${rate.toLocaleString()} ${visitorCurrency}`;
}


/* ============================================================
   19. PRINT STYLES
   Professional A4 print and PDF layout.
   ============================================================ */

function installVerificationPrintStyles() {
  if (document.getElementById("iawbeg-print-styles")) {
    return;
  }

  const style = document.createElement("style");

  style.id = "iawbeg-print-styles";

  style.textContent = `
    #verificationPrintHeader,
    #verificationPrintProgramme,
    #printCurrencySummary {
      display: none;
    }

    @media print {

      @page {
        size: A4;
        margin: 15mm;
      }

      html,
      body {
        background: #ffffff !important;
        color: #111111 !important;
        margin: 0 !important;
        padding: 0 !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }

      /*
        Hide the rest of the webpage.
        Only the verification result will be printed.
      */

      body * {
        visibility: hidden !important;
      }

      #verificationResult,
      #verificationResult * {
        visibility: visible !important;
      }

      #verificationResult {
        display: block !important;
        position: absolute !important;
        top: 0 !important;
        left: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
        color: #111111 !important;
        box-shadow: none !important;
        border: none !important;
        overflow: visible !important;
      }

      /*
        Official IAWBEG print header.
      */

      #verificationPrintHeader {
        display: flex !important;
        visibility: visible !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 20px !important;
        width: 100% !important;
        padding: 0 0 16px 0 !important;
        margin: 0 0 17px 0 !important;
        border-bottom: 3px solid #542078 !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      .verification-print-logo-area {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        flex: 0 0 76px !important;
        width: 76px !important;
        height: 76px !important;
        border-radius: 50% !important;
        background: #542078 !important;
        color: #ffffff !important;
      }

      .verification-print-logo-icon {
        display: inline-block !important;
        visibility: visible !important;
        font-family: "Font Awesome 6 Free" !important;
        font-weight: 900 !important;
        font-size: 35px !important;
        line-height: 1 !important;
        color: #ffffff !important;
      }

      .verification-print-heading {
        display: block !important;
        flex: 1 !important;
        text-align: left !important;
      }

      .verification-print-organisation {
        font-size: 12px !important;
        font-weight: 800 !important;
        letter-spacing: 2px !important;
        color: #542078 !important;
        margin: 0 0 4px 0 !important;
      }

      .verification-print-programme-title {
        font-size: 21px !important;
        font-weight: 800 !important;
        line-height: 1.25 !important;
        color: #35104f !important;
        margin: 0 0 5px 0 !important;
      }

      .verification-print-subtitle {
        font-size: 10px !important;
        font-weight: 700 !important;
        letter-spacing: 1.5px !important;
        color: #555555 !important;
        margin: 0 !important;
      }

      /*
        Programme name section.
      */

      #verificationPrintProgramme {
        display: block !important;
        visibility: visible !important;
        margin: 0 0 16px 0 !important;
        padding: 10px 12px !important;
        background: #f5eff9 !important;
        border-left: 4px solid #542078 !important;
        color: #222222 !important;
        font-size: 12px !important;
        page-break-inside: avoid !important;
      }

      /*
        Grant currency summary.
        Both GBP and local currency appear here.
      */

      #printCurrencySummary {
        display: block !important;
        visibility: visible !important;
        margin: 18px 0 !important;
        padding: 15px !important;
        background: #ffffff !important;
        border: 1px solid #b8a8c5 !important;
        border-left: 4px solid #542078 !important;
        border-radius: 5px !important;
        color: #111111 !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      #printCurrencySummary h3 {
        color: #35104f !important;
        font-size: 13px !important;
        margin: 0 0 12px 0 !important;
        font-weight: 800 !important;
      }

      #printCurrencySummary p {
        color: #111111 !important;
        font-size: 12px !important;
        margin: 7px 0 !important;
        font-weight: 600 !important;
      }

      /*
        Applicant photograph.
      */

      #applicantPhoto {
        display: block !important;
        visibility: visible !important;
        max-width: 150px !important;
        max-height: 190px !important;
        height: auto !important;
        object-fit: cover !important;
        page-break-inside: avoid !important;
      }

      #applicantPhotoPlaceholder {
        display: none !important;
      }

      /*
        QR code.
      */

      #verificationQRCode,
      #qrcode {
        visibility: visible !important;
      }

      #verificationQRCode img,
      #qrcode img,
      #verificationQRCode canvas {
        display: block !important;
        visibility: visible !important;
        max-width: 160px !important;
        max-height: 160px !important;
      }

      /*
        Hide interactive controls and loading states.
      */

      button,
      .no-print,
      #printVerification,
      #shareVerification,
      #verificationLoading,
      #verificationNotFound,
      #verificationLanguageSelector,
      #google_translate_element {
        display: none !important;
      }

      /*
        Keep result images printable.
      */

      #verificationResult img {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }

      #verificationResult,
      #printCurrencySummary,
      #verificationPrintHeader {
        break-inside: avoid;
      }

      a {
        color: #111111 !important;
        text-decoration: none !important;
      }
    }
  `;

  document.head.appendChild(style);
}


/* ============================================================
   20. PREPARE PRINT CONTENT
   ============================================================ */

function prepareVerificationForPrint() {
  createPrintHeader();
  updatePrintProgrammeDetails();
  updatePrintCurrencySummary();
  installVerificationPrintStyles();
}


/* ============================================================
   21. AUTOMATIC CURRENCY CONVERSION
   ============================================================ */

function updateConvertedGrant() {
  if (!applicantRecord) return;

  const originalElement = document.getElementById(
    "grantAmountGBP"
  );

  const convertedElement = document.getElementById(
    "convertedGrantAmount"
  );

  const rateElement = document.getElementById(
    "exchangeRateInformation"
  );

  const amount = getGrantAmountGBP(applicantRecord);

  if (amount === null) {
    if (originalElement) {
      originalElement.textContent = "—";
    }

    if (convertedElement) {
      convertedElement.textContent = "—";
    }

    updatePrintCurrencySummary();
    return;
  }

  const originalAmount = formatCurrency(
    amount,
    BASE_CURRENCY
  );

  if (originalElement) {
    originalElement.textContent = originalAmount;
  }

  const rate = visitorCurrency === BASE_CURRENCY
    ? 1
    : Number(exchangeRates[visitorCurrency]);

  if (!Number.isFinite(rate) || rate <= 0) {
    if (convertedElement) {
      convertedElement.textContent =
        "Conversion temporarily unavailable";
    }

    if (rateElement) {
      rateElement.textContent =
        "Exchange rate temporarily unavailable";
    }

    updatePrintCurrencySummary();
    return;
  }

  const convertedAmount = amount * rate;

  const convertedMoney = formatCurrency(
    convertedAmount,
    visitorCurrency
  );

  if (convertedElement) {
    convertedElement.textContent = convertedMoney;
  }

  if (rateElement) {
    rateElement.textContent =
      `1 GBP = ${rate.toLocaleString()} ${visitorCurrency}`;
  }

  updatePrintCurrencySummary();
}


/* ============================================================
   22. ASIAN DATE AND TIME
   ============================================================ */

function updateVisitorTime() {
  const element = document.getElementById(
    "verificationTimestamp"
  );

  if (!element) return;

  try {
    element.textContent = new Intl.DateTimeFormat(
      getLocale(),
      {
        timeZone: visitorTimezone,
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      }
    ).format(new Date());

  } catch (error) {
    console.error("Time display error:", error);

    element.textContent = new Intl.DateTimeFormat(
      "id-ID",
      {
        timeZone: DEFAULT_TIMEZONE
      }
    ).format(new Date());
  }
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

function formatDate(value) {
  if (!value) return "—";

  let date;

  if (typeof value?.toDate === "function") {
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
    return "—";
  }

  return new Intl.DateTimeFormat(
    getLocale(),
    {
      timeZone: visitorTimezone,
      year: "numeric",
      month: "long",
      day: "numeric"
    }
  ).format(date);
}


/* ============================================================
   23. HTML ELEMENT HELPERS
   ============================================================ */

function setText(id, value) {
  const element = document.getElementById(id);

  if (!element) {
    console.warn("Missing HTML element:", id);
    return;
  }

  element.textContent =
    value === null ||
    value === undefined ||
    value === ""
      ? "—"
      : String(value);
}

function setDisplay(
  id,
  visible,
  displayValue = "block"
) {
  const element = document.getElementById(id);

  if (!element) {
    console.warn("Missing HTML element:", id);
    return;
  }

  if (visible) {
    element.classList.remove("hidden");
    element.style.removeProperty("display");

    element.style.setProperty(
      "display",
      displayValue
    );

  } else {
    element.classList.add("hidden");

    element.style.setProperty(
      "display",
      "none",
      "important"
    );
  }
}


/* ============================================================
   24. APPLICANT PHOTO
   ============================================================ */

function getApplicantPhotoUrl(record) {
  const candidates = [
    record?.photo,
    record?.photoURL,
    record?.photoUrl,
    record?.applicantPhoto,
    record?.profileImage,
    record?.profileImageUrl,
    record?.image,
    record?.imageUrl,
    record?.cloudinaryUrl
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "string") {
      const url = candidate.trim();

      if (/^https?:\/\//i.test(url)) {
        return url;
      }
    }

    if (
      candidate &&
      typeof candidate === "object"
    ) {
      const nested =
        candidate.secure_url ||
        candidate.url ||
        candidate.downloadURL;

      if (
        typeof nested === "string" &&
        /^https?:\/\//i.test(nested)
      ) {
        return nested;
      }
    }
  }

  return "";
}

function displayApplicantPhoto(record) {
  const image = document.getElementById(
    "applicantPhoto"
  );

  const placeholder = document.getElementById(
    "applicantPhotoPlaceholder"
  );

  if (!image) {
    console.error(
      "Applicant photo HTML element was not found."
    );

    return;
  }

  image.classList.add("hidden");

  image.style.setProperty(
    "display",
    "none",
    "important"
  );

  if (placeholder) {
    placeholder.classList.remove("hidden");
    placeholder.style.removeProperty("display");
  }

  const photoUrl = getApplicantPhotoUrl(record);

  if (!photoUrl) {
    console.warn(
      "No valid applicant photo URL exists in this public record.",
      record?.programmeId
    );

    return;
  }

  image.onload = () => {
    image.classList.remove("hidden");

    image.style.removeProperty("display");
    image.style.display = "block";
    image.style.visibility = "visible";
    image.style.opacity = "1";
    image.style.width = "100%";
    image.style.height = "100%";
    image.style.objectFit = "cover";

    if (placeholder) {
      placeholder.classList.add("hidden");

      placeholder.style.setProperty(
        "display",
        "none",
        "important"
      );
    }

    console.log("Applicant photo loaded successfully.");
  };

  image.onerror = () => {
    image.classList.add("hidden");

    image.style.setProperty(
      "display",
      "none",
      "important"
    );

    if (placeholder) {
      placeholder.classList.remove("hidden");
      placeholder.style.removeProperty("display");
    }

    console.error(
      "Applicant photo could not be loaded:",
      photoUrl
    );
  };

  image.alt = "Applicant photograph";
  image.removeAttribute("src");
  image.src = photoUrl;

  if (image.complete && image.naturalWidth > 0) {
    image.onload();
  }
}


/* ============================================================
   25. APPROVAL VALIDATION
   ============================================================ */

function isApplicantApproved(record) {
  if (!record || typeof record !== "object") {
    return false;
  }

  return (
    record.approved === true &&
    String(record.status || "").toUpperCase() === "APPROVED" &&
    String(record.grantStatus || "").toUpperCase() === "APPROVED" &&
    record.publiclyVerifiable === true
  );
}


/* ============================================================
   26. PROGRAMME ID
   ============================================================ */

function getProgrammeId() {
  const params = new URLSearchParams(
    window.location.search
  );

  return (
    params.get("id") ||
    params.get("programmeId") ||
    params.get("verificationId") ||
    ""
  ).trim();
}


/* ============================================================
   27. PROGRAMME NAME
   ============================================================ */

function getProgrammeName() {
  return PROGRAMME_NAME;
}


/* ============================================================
   28. DISPLAY APPLICANT INFORMATION
   ============================================================ */

function displayApplicant(record) {
  applicantRecord = record;

  const fullName =
    record.beneficiaryName ||
    record.fullName ||
    record.applicantName ||
    record.name;

  setText("applicantName", fullName);

  setText(
    "applicantLocation",
    [
      record.stateProvince || record.state || "",
      record.country || ""
    ].filter(Boolean).join(", ")
  );

  setText(
    "applicantVerificationId",
    record.programmeId ||
    record.verificationId ||
    currentProgrammeId
  );

  setText(
    "applicantProgramme",
    PROGRAMME_NAME
  );

  setText(
    "applicantApprovalStatus",
    "APPROVED"
  );

  setText(
    "applicantCountry",
    record.country || visitorCountry?.name || "Indonesia"
  );

  setText(
    "applicantState",
    record.stateProvince || record.state
  );

  setText(
    "applicantVerificationDate",
    formatDate(
      record.issueDate ||
      record.approvalDate ||
      record.approvedAt ||
      record.createdAt
    )
  );

  setText(
    "applicantRecordReference",
    record.recordReference ||
    record.referenceNumber ||
    record.programmeId ||
    currentProgrammeId
  );

  setText(
    "verificationStatusTitle",
    "Applicant Successfully Verified"
  );

  setText(
    "verificationStatusDescription",
    "This applicant has an approved IAWBEG public verification record."
  );

  displayApplicantPhoto(record);

  prepareVerificationForPrint();

  updateConvertedGrant();
}


/* ============================================================
   29. VERIFICATION DISPLAY STATES
   ============================================================ */

function showLoading() {
  setDisplay("verificationLoading", true, "flex");
  setDisplay("verificationNotFound", false);
  setDisplay("verificationResult", false);
}

function showVerified() {
  setDisplay("verificationLoading", false);
  setDisplay("verificationNotFound", false);
  setDisplay("verificationErrorMessage", false);
  setDisplay("verificationResult", true, "block");
}

function showNotVerified(message) {
  setDisplay("verificationLoading", false);
  setDisplay("verificationResult", false);
  setDisplay("verificationNotFound", true, "block");

  const errorElement = document.getElementById(
    "verificationErrorMessage"
  );

  if (errorElement) {
    errorElement.textContent = message;

    setDisplay(
      "verificationErrorMessage",
      true,
      "block"
    );

  } else {
    const container = document.getElementById(
      "verificationNotFound"
    );

    const paragraph = container?.querySelector("p");

    if (paragraph) {
      paragraph.textContent = message;
    }
  }
}


/* ============================================================
   30. FIRESTORE VERIFICATION
   Reads ONLY publicVerifications.
   ============================================================ */

async function verifyApplicant() {
  currentProgrammeId = getProgrammeId();

  if (!currentProgrammeId) {
    showNotVerified(
      "Verification ID is missing. Please check the verification link."
    );

    return;
  }

  showLoading();

  let timeoutId;

  try {
    console.log(
      "Checking public applicant verification:",
      currentProgrammeId
    );

    const publicReference = doc(
      db,
      "publicVerifications",
      currentProgrammeId
    );

    const snapshotPromise = getDoc(publicReference);

    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(
          new Error("Verification request timed out.")
        );
      }, FIRESTORE_TIMEOUT);
    });

    const snapshot = await Promise.race([
      snapshotPromise,
      timeoutPromise
    ]);

    clearTimeout(timeoutId);

    if (!snapshot.exists()) {
      showNotVerified(
        "No public verification record was found for this applicant."
      );

      return;
    }

    const record = snapshot.data();

    if (
      String(record.programmeId || "").trim() !==
      currentProgrammeId
    ) {
      console.error(
        "Verification ID does not match the public record."
      );

      showNotVerified(
        "The verification record does not match this verification link."
      );

      return;
    }

    if (!isApplicantApproved(record)) {
      showNotVerified(
        "This applicant's approval could not be verified."
      );

      return;
    }

    displayApplicant(record);

    showVerified();

    generateVerificationQR();

    console.log(
      "Applicant verification successful:",
      currentProgrammeId
    );

  } catch (error) {
    console.error(
      "Applicant verification failed:",
      error
    );

    let message =
      "Unable to load verification details. Please refresh and try again.";

    if (error?.code === "permission-denied") {
      message =
        "Public verification access is currently unavailable. Please contact IAWBEG support.";
    }

    if (
      error?.message === "Verification request timed out."
    ) {
      message =
        "The verification service is taking too long to respond. Please refresh and try again.";
    }

    showNotVerified(message);

  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    setDisplay("verificationLoading", false);
  }
}


/* ============================================================
   31. QR CODE GENERATION
   ============================================================ */

function generateVerificationQR() {
  const container =
    document.getElementById("verificationQRCode") ||
    document.getElementById("qrcode");

  if (!container) {
    console.warn(
      "QR code container not found in verification HTML."
    );

    return;
  }

  const verificationUrl = window.location.href;

  container.innerHTML = "";

  if (typeof window.QRCode !== "undefined") {
    new window.QRCode(container, {
      text: verificationUrl,
      width: 160,
      height: 160,
      colorDark: "#000000",
      colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.H
    });

    return;
  }

  const image = document.createElement("img");

  image.alt = "Applicant verification QR code";
  image.width = 160;
  image.height = 160;

  image.src =
    "https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=" +
    encodeURIComponent(verificationUrl);

  container.appendChild(image);
}


/* ============================================================
   32. PRINT VERIFICATION
   ============================================================ */

async function printVerification() {
  if (!applicantRecord) {
    alert("Applicant verification details are not ready.");
    return;
  }

  const printButton = document.getElementById(
    "printVerification"
  );

  if (printButton) {
    printButton.disabled = true;
  }

  try {
    /*
      Wait for exchange rates when required.
      Both GBP and local currency will be printed.
    */

    if (
      visitorCurrency !== BASE_CURRENCY &&
      !Number(exchangeRates[visitorCurrency])
    ) {
      await loadExchangeRates();
    }

    prepareVerificationForPrint();

    updateConvertedGrant();
    updatePrintCurrencySummary();

    /*
      Wait for images to load.
    */

    const images = Array.from(
      document.querySelectorAll(
        "#verificationPrintHeader img, #applicantPhoto, #verificationQRCode img, #qrcode img"
      )
    );

    await Promise.all(
      images.map(image => {
        if (image.complete) {
          return Promise.resolve();
        }

        return new Promise(resolve => {
          image.addEventListener("load", resolve, { once: true });
          image.addEventListener("error", resolve, { once: true });
        });
      })
    );

    /*
      Wait for browser fonts, including Font Awesome.
    */

    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    if (document.fonts?.load) {
      try {
        await document.fonts.load(
          '900 35px "Font Awesome 6 Free"'
        );
      } catch (fontError) {
        console.warn(
          "Font Awesome print font could not be confirmed.",
          fontError
        );
      }
    }

    await new Promise(resolve => setTimeout(resolve, 400));

    window.print();

  } catch (error) {
    console.error("Print error:", error);

    prepareVerificationForPrint();
    updateConvertedGrant();
    updatePrintCurrencySummary();

    window.print();

  } finally {
    if (printButton) {
      printButton.disabled = false;
    }
  }
}


/* ============================================================
   33. SHARE VERIFICATION
   ============================================================ */

async function shareVerification() {
  const applicantName =
    applicantRecord?.beneficiaryName ||
    applicantRecord?.fullName ||
    applicantRecord?.applicantName ||
    "IAWBEG Applicant";

  const shareData = {
    title: "IAWBEG Applicant Verification",
    text:
      `${applicantName} — Official IAWBEG Women Employment verification.`,
    url: window.location.href
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);

    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(
        window.location.href
      );

      alert("Verification link copied successfully.");

    } else {
      window.prompt(
        "Copy this verification link:",
        window.location.href
      );
    }

  } catch (error) {
    if (error.name !== "AbortError") {
      console.error("Sharing error:", error);
    }
  }
}


/* ============================================================
   34. ACTION BUTTONS
   ============================================================ */

function initializeActionButtons() {
  const printButton = document.getElementById(
    "printVerification"
  );

  if (printButton) {
    printButton.addEventListener(
      "click",
      printVerification
    );
  }

  const shareButton = document.getElementById(
    "shareVerification"
  );

  if (shareButton) {
    shareButton.addEventListener(
      "click",
      shareVerification
    );
  }
}


/* ============================================================
   35. PRINT EVENT SUPPORT
   ============================================================ */

window.addEventListener("beforeprint", () => {
  if (!applicantRecord) return;

  prepareVerificationForPrint();

  updateConvertedGrant();
  updatePrintCurrencySummary();
});

window.addEventListener("afterprint", () => {
  console.log("IAWBEG verification print completed.");
});


/* ============================================================
   36. INITIALIZE VERIFICATION PAGE
   ============================================================ */

async function initializeVerificationPage() {
  console.log(
    "IAWBEG Public Verification System initializing..."
  );

  installVerificationPrintStyles();

  showLoading();

  // Apply Indonesia defaults immediately.
  applyAsianCountry(DEFAULT_COUNTRY);

  // Start the Asian live clock immediately.
  startLiveClock();

  // Initialize language and buttons.
  createLanguageSelector();
  initializeActionButtons();

  // Load translation.
  loadGoogleTranslate();

  /*
    Run independent requests simultaneously.

    Verification does not wait for exchange rates.
    Verification does not wait for visitor location.
  */

  const locationTask = detectVisitorLocation();
  const exchangeTask = loadExchangeRates();
  const verificationTask = verifyApplicant();

  await Promise.allSettled([locationTask]);

  if (!getSavedLanguage()) {
    selectedLanguage =
      visitorCountry?.language || "id";

    const selector = document.getElementById(
      "verificationLanguageSelector"
    );

    if (selector) {
      selector.value = selectedLanguage;
    }

    applyGoogleTranslation(selectedLanguage);
  }

  updateVisitorTime();

  await verificationTask;

  await Promise.allSettled([exchangeTask]);

  updateConvertedGrant();

  console.log(
    "IAWBEG Public Verification System initialized."
  );
}


/* ============================================================
   37. START APPLICATION
   ============================================================ */

function startVerificationApplication() {
  initializeVerificationPage().catch(error => {
    console.error(
      "Verification page initialization failed:",
      error
    );

    showNotVerified(
      "The verification page could not be initialized. Please refresh and try again."
    );

    setDisplay("verificationLoading", false);
  });
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    startVerificationApplication,
    { once: true }
  );

} else {
  startVerificationApplication();
}


/* ============================================================
   END OF IAWBEG PUBLIC VERIFICATION SYSTEM
   ============================================================ */
