
/* ============================================================
   IAWBEG — PUBLIC APPLICANT VERIFICATION SYSTEM
   Firebase + Firestore + QR Verification
   Automatic Asian Country, Currency and Time Zone
   Google Translation + Grant Currency Conversion
   Applicant Photo + Print + Share

   Firebase project: grant-df006
   PUBLIC COLLECTION: publicVerifications/{programmeId}

   DEFAULT:
   Country: Indonesia
   Time zone: Asia/Jakarta
   Currency: IDR

   SECURITY:
   This public page reads ONLY publicVerifications.
   It never queries the private beneficiaries collection.
   ============================================================ */


/* ============================================================
   1. FIREBASE IMPORTS
   ============================================================ */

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

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

const db = getFirestore(app);


/* ============================================================
   3. GLOBAL VARIABLES
   ============================================================ */

const DEFAULT_COUNTRY = "ID";
const DEFAULT_TIMEZONE = "Asia/Jakarta";
const DEFAULT_CURRENCY = "IDR";
const BASE_CURRENCY = "GBP";

const EXCHANGE_RATE_URL =
  "https://open.er-api.com/v6/latest/GBP";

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
   5. COUNTRY NAME AND CODE NORMALIZATION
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

  const normalized = input.toLowerCase();

  return COUNTRY_ALIASES[normalized] || DEFAULT_COUNTRY;
}


/* ============================================================
   6. APPLY COUNTRY, TIME ZONE AND CURRENCY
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
   7. AUTOMATIC VISITOR LOCATION DETECTION
   ============================================================ */

async function detectVisitorLocation() {
  if (locationPromise) return locationPromise;

  locationPromise = (async () => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(
        () => controller.abort(),
        7000
      );

      const response = await fetch(
        "https://ipwho.is/",
        {
          cache: "no-store",
          signal: controller.signal
        }
      );

      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error("Location service unavailable.");
      }

      const data = await response.json();

      if (data.success === false) {
        throw new Error("Location detection was unsuccessful.");
      }

      const code = normalizeCountryCode(
        data.country_code || data.country
      );

      // Only Asian country configurations are accepted.
      const country =
        ASIAN_COUNTRIES[code] ||
        ASIAN_COUNTRIES[DEFAULT_COUNTRY];

      applyAsianCountry(code);

      console.log(
        "Visitor country detected:",
        country.name
      );

      return country;

    } catch (error) {
      console.warn(
        "Visitor location detection failed. Using Indonesia.",
        error
      );

      return applyAsianCountry(DEFAULT_COUNTRY);
    }
  })();

  return locationPromise;
}


/* ============================================================
   8. LANGUAGE CONFIGURATION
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
  return LANGUAGE_LOCALES[selectedLanguage] || visitorLocale;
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
      console.warn(
        "Language selector container was not found."
      );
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
      console.warn("Could not save language preference.", error);
    }

    applyGoogleTranslation(selectedLanguage);
    updateVisitorTime();
    updateConvertedGrant();
  });

  return selector;
}


/* ============================================================
   9. GOOGLE TRANSLATE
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
  if (document.getElementById("google-translate-script")) return;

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
   10. AUTOMATIC CURRENCY SELECTOR
   ============================================================ */

function populateCurrencySelector() {
  const selector = document.getElementById(
    "localCurrencySelect"
  );

  if (!selector) return;

  const currencyNames = {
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

  selector.innerHTML = "";

  const option = document.createElement("option");
  option.value = visitorCurrency;
  option.textContent =
    `${currencyNames[visitorCurrency] || visitorCurrency} (${visitorCurrency})`;

  selector.appendChild(option);
  selector.value = visitorCurrency;
  selector.disabled = true;
}


/* ============================================================
   11. LOAD EXCHANGE RATES
   ============================================================ */

async function loadExchangeRates() {
  try {
    const response = await fetch(
      EXCHANGE_RATE_URL,
      { cache: "no-store" }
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
        "Currency conversion is temporarily unavailable.";
    }
  }
}


/* ============================================================
   12. CURRENCY FORMATTING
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
   13. GRANT AMOUNT AND AUTOMATIC CONVERSION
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
    if (item === null || item === undefined || item === "") {
      continue;
    }

    const value = Number(
      String(item).replace(/[^0-9.-]/g, "")
    );

    if (Number.isFinite(value)) return value;
  }

  return null;
}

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
    if (originalElement) originalElement.textContent = "—";
    if (convertedElement) convertedElement.textContent = "—";
    return;
  }

  if (originalElement) {
    originalElement.textContent =
      formatCurrency(amount, BASE_CURRENCY);
  }

  const rate = visitorCurrency === BASE_CURRENCY
    ? 1
    : Number(exchangeRates[visitorCurrency]);

  if (!Number.isFinite(rate) || rate <= 0) {
    if (convertedElement) {
      convertedElement.textContent =
        "Conversion temporarily unavailable";
    }
    return;
  }

  const convertedAmount = amount * rate;

  if (convertedElement) {
    convertedElement.textContent =
      formatCurrency(convertedAmount, visitorCurrency);
  }

  if (rateElement) {
    rateElement.textContent =
      `1 GBP = ${rate.toLocaleString()} ${visitorCurrency}`;
  }
}


/* ============================================================
   14. DATE AND TIME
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
      { timeZone: DEFAULT_TIMEZONE }
    ).format(new Date());
  }
}

function startLiveClock() {
  if (clockInterval) clearInterval(clockInterval);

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

  if (Number.isNaN(date.getTime())) return "—";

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
   15. SAFE HTML ELEMENT HELPERS
   ============================================================ */

function setText(id, value) {
  const element = document.getElementById(id);

  if (!element) return;

  element.textContent =
    value === null ||
    value === undefined ||
    value === ""
      ? "—"
      : String(value);
}

function setDisplay(id, visible, displayValue = "block") {
  const element = document.getElementById(id);

  if (element) {
    element.style.display = visible
      ? displayValue
      : "none";
  }
}


/* ============================================================
   16. APPLICANT PHOTO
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

      if (/^https?:\/\//i.test(url)) return url;
    }

    if (candidate && typeof candidate === "object") {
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
  const image = document.getElementById("applicantPhoto");
  const placeholder = document.getElementById(
    "applicantPhotoPlaceholder"
  );

  if (!image) {
    console.error("HTML element applicantPhoto was not found.");
    return;
  }

  // Hide old image and show placeholder first.
  image.classList.add("hidden");
  image.style.display = "none";

  if (placeholder) {
    placeholder.classList.remove("hidden");
    placeholder.style.display = "flex";
  }

  const photoUrl = getApplicantPhotoUrl(record);

  if (!photoUrl) {
    console.warn(
      "The public verification record has no usable photo URL."
    );
    return;
  }

  image.onload = () => {
    image.classList.remove("hidden");
    image.style.display = "block";
    image.style.visibility = "visible";
    image.style.opacity = "1";
    image.style.width = "100%";
    image.style.height = "100%";
    image.style.objectFit = "cover";

    if (placeholder) {
      placeholder.classList.add("hidden");
      placeholder.style.display = "none";
    }
  };

  image.onerror = () => {
    image.classList.add("hidden");
    image.style.display = "none";

    if (placeholder) {
      placeholder.classList.remove("hidden");
      placeholder.style.display = "flex";
    }

    console.error("Applicant photo failed to load.");
  };

  image.alt = "Applicant photograph";
  image.src = photoUrl;

  // Cached images may already be loaded.
  if (image.complete && image.naturalWidth > 0) {
    image.onload();
  }
}


/* ============================================================
   17. APPROVAL VALIDATION
   ============================================================ */

function isApplicantApproved(record) {
  return (
    record.approved === true &&
    String(record.status || "").toUpperCase() === "APPROVED" &&
    String(record.grantStatus || "").toUpperCase() === "APPROVED" &&
    record.publiclyVerifiable === true
  );
}


/* ============================================================
   18. PROGRAMME ID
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
   19. DISPLAY APPLICANT INFORMATION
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
    record.programmeName ||
    record.programme ||
    record.grantProgramme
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

  displayApplicantPhoto(record);
  updateConvertedGrant();
}


/* ============================================================
   20. VERIFICATION LOADING AND RESULT DISPLAY
   ============================================================ */

function showLoading() {
  setDisplay("verificationLoading", true, "flex");
  setDisplay("verificationNotFound", false);
  setDisplay("verificationResult", false);
}

function showVerified() {
  setDisplay("verificationLoading", false);
  setDisplay("verificationNotFound", false);
  setDisplay("verificationResult", true);
}

function showNotVerified(message) {
  setDisplay("verificationLoading", false);
  setDisplay("verificationResult", false);
  setDisplay("verificationNotFound", true);

  const element = document.getElementById(
    "verificationNotFound"
  );

  if (element && message) {
    element.textContent = message;
  }
}


/* ============================================================
   21. FIRESTORE APPLICANT VERIFICATION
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

  try {
    const publicReference = doc(
      db,
      "publicVerifications",
      currentProgrammeId
    );

    const snapshot = await getDoc(publicReference);

    if (!snapshot.exists()) {
      showNotVerified(
        "No public verification record was found for this applicant."
      );
      return;
    }

    const record = snapshot.data();

    if (!isApplicantApproved(record)) {
      showNotVerified(
        "This applicant's approval could not be verified."
      );
      return;
    }

    displayApplicant(record);

    showVerified();

    generateVerificationQR();

  } catch (error) {
    console.error(
      "IAWBEG verification error:",
      error
    );

    showNotVerified(
      "Unable to load verification details. Please refresh and try again."
    );

  } finally {
    // This prevents the page from remaining stuck on loading.
    setDisplay("verificationLoading", false);
  }
}


/* ============================================================
   22. QR CODE GENERATION
   ============================================================ */

function generateVerificationQR() {
  const container =
    document.getElementById("verificationQRCode") ||
    document.getElementById("qrcode");

  if (!container) return;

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
   23. PRINT VERIFICATION
   ============================================================ */

function printVerification() {
  window.print();
}


/* ============================================================
   24. SHARE VERIFICATION
   ============================================================ */

async function shareVerification() {
  const applicantName =
    applicantRecord?.beneficiaryName ||
    applicantRecord?.fullName ||
    "IAWBEG Applicant";

  const shareData = {
    title: "IAWBEG Applicant Verification",
    text:
      `${applicantName} — Official IAWBEG applicant verification.`,
    url: window.location.href
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(window.location.href);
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
   25. ACTION BUTTONS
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
   26. INITIALIZE VERIFICATION PAGE
   ============================================================ */

async function initializeVerificationPage() {
  showLoading();

  // Establish a valid default before any network request.
  applyAsianCountry(DEFAULT_COUNTRY);

  // Start default clock immediately.
  startLiveClock();

  // Initialize language and action buttons.
  createLanguageSelector();
  initializeActionButtons();

  // Load Google translation.
  loadGoogleTranslate();

  // Start independent network requests.
  const locationTask = detectVisitorLocation();
  const exchangeTask = loadExchangeRates();

  // Wait for location before final currency display.
  await locationTask;

  // Update language default only if no saved preference exists.
  if (!getSavedLanguage()) {
    selectedLanguage = visitorCountry?.language || "id";

    const selector = document.getElementById(
      "verificationLanguageSelector"
    );

    if (selector) {
      selector.value = selectedLanguage;
    }
  }

  updateVisitorTime();

  // Verify the applicant independently of exchange-rate loading.
  await verifyApplicant();

  // Exchange rates may still be loading.
  await exchangeTask;

  updateConvertedGrant();
}


/* ============================================================
   27. START APPLICATION SAFELY
   ============================================================ */

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeVerificationPage,
    { once: true }
  );
} else {
  initializeVerificationPage();
}


/* ============================================================
   END OF IAWBEG PUBLIC VERIFICATION SYSTEM
   ============================================================ */
