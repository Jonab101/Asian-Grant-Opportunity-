
/* =========================================================
   IAWBEG APPLICATION PORTAL
   - Fixed grant amount: £8,000 GBP
   - Automatic country and currency detection
   - Live exchange-rate conversion
   - Google Translate language selector
   - Existing application submission API preserved
========================================================= */

const form = document.getElementById("iawbegApplicationForm");
const submitButton = document.getElementById("submitApplication");
const message = document.getElementById("formMessage");
const languageSelector = document.getElementById("applicationLanguage");
const countryInput = document.getElementById("applicantCountry");
const localGrantAmount = document.getElementById("localGrantAmount");
const exchangeRateMessage = document.getElementById("exchangeRateMessage");

const FIXED_GRANT_GBP = 8000;
const EXCHANGE_RATE_URL = "https://open.er-api.com/v6/latest/GBP";
const COUNTRY_LOOKUP_URL = "https://ipwho.is/";

let detectedCurrency = "GBP";
let exchangeRates = null;

/* =========================================================
   COUNTRY TO CURRENCY FALLBACK
========================================================= */

const COUNTRY_CURRENCIES = {
  "nigeria": "NGN",
  "ghana": "GHS",
  "kenya": "KES",
  "south africa": "ZAR",
  "uganda": "UGX",
  "tanzania": "TZS",
  "rwanda": "RWF",
  "ethiopia": "ETB",
  "egypt": "EGP",

  "indonesia": "IDR",
  "philippines": "PHP",
  "thailand": "THB",
  "malaysia": "MYR",
  "singapore": "SGD",
  "vietnam": "VND",
  "india": "INR",
  "pakistan": "PKR",
  "bangladesh": "BDT",
  "sri lanka": "LKR",
  "nepal": "NPR",
  "japan": "JPY",
  "south korea": "KRW",
  "korea": "KRW",
  "china": "CNY",
  "taiwan": "TWD",
  "hong kong": "HKD",
  "macau": "MOP",
  "cambodia": "KHR",
  "laos": "LAK",
  "myanmar": "MMK",
  "brunei": "BND",
  "mongolia": "MNT",

  "united kingdom": "GBP",
  "uk": "GBP",
  "great britain": "GBP",
  "united states": "USD",
  "usa": "USD",
  "canada": "CAD",
  "australia": "AUD",
  "new zealand": "NZD",
  "france": "EUR",
  "germany": "EUR",
  "spain": "EUR",
  "italy": "EUR",
  "netherlands": "EUR",
  "ireland": "EUR",
  "portugal": "EUR",
  "belgium": "EUR",
  "austria": "EUR",
  "switzerland": "CHF",
  "sweden": "SEK",
  "norway": "NOK",
  "denmark": "DKK",
  "poland": "PLN",
  "turkey": "TRY",
  "united arab emirates": "AED",
  "uae": "AED",
  "saudi arabia": "SAR",
  "qatar": "QAR",
  "kuwait": "KWD",
  "bahrain": "BHD",
  "oman": "OMR",
  "israel": "ILS",
  "mexico": "MXN",
  "brazil": "BRL",
  "argentina": "ARS",
  "chile": "CLP",
  "colombia": "COP"
};

/* =========================================================
   CURRENCY DISPLAY
========================================================= */

function formatCurrency(amount, currency) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency,
      maximumFractionDigits: 2
    }).format(amount);
  } catch (error) {
    return `${currency} ${Number(amount).toLocaleString()}`;
  }
}

function showGrantAmount() {
  if (!localGrantAmount) return;

  if (!exchangeRates || !exchangeRates[detectedCurrency]) {
    localGrantAmount.textContent =
      detectedCurrency === "GBP"
        ? "£8,000.00"
        : `£8,000 GBP`;

    if (exchangeRateMessage) {
      exchangeRateMessage.textContent =
        "The local exchange rate is temporarily unavailable. The official grant amount remains £8,000 GBP.";
    }

    return;
  }

  const rate = exchangeRates[detectedCurrency];
  const convertedAmount = FIXED_GRANT_GBP * rate;

  localGrantAmount.textContent = formatCurrency(
    convertedAmount,
    detectedCurrency
  );

  if (exchangeRateMessage) {
    const updatedAt = exchangeRates.updatedAt
      ? new Date(exchangeRates.updatedAt)
      : null;

    const updateText =
      updatedAt && !Number.isNaN(updatedAt.getTime())
        ? updatedAt.toLocaleString()
        : "latest available rate";

    exchangeRateMessage.textContent =
      `Currency: ${detectedCurrency} | ` +
      `Rate: 1 GBP = ${Number(rate).toLocaleString(undefined, {
        maximumFractionDigits: 6
      })} ${detectedCurrency} | ` +
      `Rate information: ${updateText}`;
  }
}

/* =========================================================
   FETCH EXCHANGE RATES
========================================================= */

async function loadExchangeRates() {
  try {
    const response = await fetch(EXCHANGE_RATE_URL, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Exchange-rate service unavailable.");
    }

    const data = await response.json();

    if (data.result !== "success" || !data.rates) {
      throw new Error("Exchange-rate information is unavailable.");
    }

    exchangeRates = {
      ...data.rates,
      updatedAt: data.time_last_update_utc || null
    };

    showGrantAmount();

  } catch (error) {
    console.error("Exchange-rate error:", error);

    if (exchangeRateMessage) {
      exchangeRateMessage.textContent =
        "We could not retrieve the latest exchange rate. The official grant amount remains £8,000 GBP.";
    }

    if (localGrantAmount) {
      localGrantAmount.textContent = "£8,000 GBP";
    }
  }
}

/* =========================================================
   COUNTRY AND CURRENCY DETECTION
========================================================= */

function setApplicantCountry(country) {
  if (countryInput && country && !countryInput.value.trim()) {
    countryInput.value = country;
  }
}

function setCurrency(currency) {
  if (!currency || typeof currency !== "string") return;

  detectedCurrency = currency.toUpperCase();
  showGrantAmount();
}

async function detectApplicantLocation() {
  try {
    const response = await fetch(COUNTRY_LOOKUP_URL, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Country detection unavailable.");
    }

    const data = await response.json();

    if (data.success === false) {
      throw new Error("Country detection was unsuccessful.");
    }

    if (data.country) {
      setApplicantCountry(data.country);
    }

    if (data.currency && data.currency.code) {
      setCurrency(data.currency.code);
    }

  } catch (error) {
    console.warn("Automatic country detection failed:", error);

    if (exchangeRateMessage) {
      exchangeRateMessage.textContent =
        "Automatic country detection was unavailable. You can enter your country below.";
    }
  }
}

/* If an applicant changes their country manually, use the
   available country-to-currency mapping. */

if (countryInput) {
  countryInput.addEventListener("change", () => {
    const country = countryInput.value.trim().toLowerCase();
    const currency = COUNTRY_CURRENCIES[country];

    if (currency) {
      setCurrency(currency);
    }
  });
}

/* =========================================================
   GOOGLE TRANSLATE
========================================================= */

function setTranslationCookie(language) {
  const value = `/en/${language}`;

  document.cookie =
    `googtrans=${value};path=/;max-age=31536000;SameSite=Lax`;

  try {
    localStorage.setItem("iawbeg_application_language", language);
  } catch (error) {
    console.warn("Could not save language preference:", error);
  }
}

function applyApplicationLanguage(language) {
  if (!language) return;

  // Filipino is represented by "tl" in Google Translate.
  const googleLanguage = language === "fil" ? "tl" : language;

  setTranslationCookie(googleLanguage);

  const translateSelect = document.querySelector(".goog-te-combo");

  if (translateSelect) {
    translateSelect.value = googleLanguage;
    translateSelect.dispatchEvent(new Event("change"));
  } else {
    loadGoogleTranslate();
  }
}

window.googleTranslateElementInit = function () {
  if (!window.google || !window.google.translate) return;

  new window.google.translate.TranslateElement(
    {
      pageLanguage: "en",
      includedLanguages: "en,fr,zh-CN,ja,ko,th,tl,id,es,de,hi",
      autoDisplay: false
    },
    "google_translate_element"
  );

  const savedLanguage =
    localStorage.getItem("iawbeg_application_language");

  if (savedLanguage && savedLanguage !== "en") {
    setTimeout(() => {
      const translateSelect = document.querySelector(".goog-te-combo");

      if (translateSelect) {
        translateSelect.value = savedLanguage;
        translateSelect.dispatchEvent(new Event("change"));
      }
    }, 1000);
  }
};

function loadGoogleTranslate() {
  if (document.getElementById("iawbeg-google-translate-script")) {
    return;
  }

  const script = document.createElement("script");

  script.id = "iawbeg-google-translate-script";
  script.src =
    "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";

  script.async = true;

  script.onerror = () => {
    console.warn("Google Translate could not be loaded.");
  };

  document.head.appendChild(script);
}

if (languageSelector) {
  languageSelector.addEventListener("change", () => {
    const language = languageSelector.value;

    if (language === "en") {
      setTranslationCookie("en");
      window.location.reload();
      return;
    }

    applyApplicationLanguage(language);
  });

  try {
    const savedLanguage =
      localStorage.getItem("iawbeg_application_language");

    if (savedLanguage) {
      languageSelector.value = savedLanguage;
    }
  } catch (error) {
    console.warn("Could not read saved language preference:", error);
  }
}

loadGoogleTranslate();

/* =========================================================
   FORM MESSAGE
========================================================= */

function showMessage(text, type) {
  if (!message) return;

  message.textContent = text;
  message.className = type;
}

/* =========================================================
   FORM INITIALIZATION
========================================================= */

const currentYear = document.getElementById("currentYear");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    showMessage("", "");

    if (!form.reportValidity()) return;

    const formData = new FormData(form);

    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();

    const confirmEmail = String(formData.get("confirm_email") || "")
      .trim()
      .toLowerCase();

    if (email !== confirmEmail) {
      showMessage(
        "Your email addresses do not match. Please check them.",
        "error"
      );
      return;
    }

    const payload = {};

    for (const [key, value] of formData.entries()) {
      if (key === "confirm_email") continue;

      payload[key] = String(value).trim();
    }

    // Always submit the fixed grant amount.
    // Applicants cannot choose or change this amount through the form.
    payload.funding_amount = `${FIXED_GRANT_GBP} GBP`;

    submitButton.disabled = true;
    submitButton.textContent = "Submitting application...";

    try {
      const response = await fetch("/api/submit-application", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      let result;

      try {
        result = await response.json();
      } catch (error) {
        throw new Error(
          "The server returned an invalid response. Please try again."
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "We could not submit your application."
        );
      }

      form.reset();

      showMessage(
        "Your application has been received successfully. Your reference is " +
        result.reference +
        ". Please keep this reference for your records.",
        "success"
      );

      // Restore the fixed hidden amount after resetting the form.
      const fundingField = form.querySelector(
        '[name="funding_amount"]'
      );

      if (fundingField) {
        fundingField.value = `${FIXED_GRANT_GBP} GBP`;
      }

      window.scrollTo({
        top:
          message.getBoundingClientRect().top +
          window.scrollY -
          120,
        behavior: "smooth"
      });

    } catch (error) {
      showMessage(
        error.message || "Something went wrong. Please try again.",
        "error"
      );

    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML =
        'Submit Application <span>→</span>';
    }
  });
}

/* =========================================================
   START LOCATION AND EXCHANGE-RATE SERVICES
========================================================= */

detectApplicantLocation();
loadExchangeRates();
