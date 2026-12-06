
/* =========================================================
   IAWBEG — JOTFORM APPLICATION FORM SETUP
   Repairs the EXISTING form.
   Does not create another form.
   Existing Form ID is preserved.
   ========================================================= */

const FORM_FIELDS = [
  ["first_name", "First Name", "control_textbox"],
  ["middle_name", "Middle Name", "control_textbox"],
  ["last_name", "Last Name", "control_textbox"],
  ["date_of_birth", "Date of Birth", "control_datetime"],
  ["nationality", "Nationality", "control_textbox"],
  ["country", "Country of Residence", "control_textbox"],
  ["region", "State or Region", "control_textbox"],
  ["city", "City", "control_textbox"],
  ["residential_address", "Residential Address", "control_textbox"],
  ["email", "Email Address", "control_email"],
  ["phone", "Phone Number", "control_textbox"],
  ["whatsapp", "WhatsApp Number", "control_textbox"],
  ["language", "Preferred Language", "control_textbox"],
  ["owns_business", "Do You Own a Business?", "control_textbox"],
  ["business_name", "Business Name", "control_textbox"],
  ["business_category", "Business Category", "control_textbox"],
  ["business_location", "Business Location", "control_textbox"],
  ["business_start_date", "Business Start Date", "control_datetime"],
  ["business_registered", "Is Your Business Registered?", "control_textbox"],
  ["employees", "Number of Employees", "control_textbox"],
  ["business_description", "Describe Your Business", "control_textarea"],
  ["business_challenges", "What Challenges Does Your Business Face?", "control_textarea"],
  ["funding_amount", "Funding Amount Requested", "control_textbox"],
  ["expected_jobs", "Expected Number of Jobs to Be Created", "control_textbox"],
  ["fund_usage", "How Will You Use the Grant?", "control_textarea"],
  ["expected_impact", "Expected Impact of the Grant", "control_textarea"],
  ["application_reason", "Why Are You Applying for This Programme?", "control_textarea"],
  ["accurate_information", "I confirm that the information I provided is accurate.", "control_textbox"],
  ["no_guaranteed_approval", "I understand that applying does not guarantee selection or approval.", "control_textbox"],
  ["privacy_consent", "I agree to the privacy notice and processing of my application information.", "control_textbox"]
];

function getQuestions(content) {
  if (Array.isArray(content)) return content;
  if (content && typeof content === "object") {
    return Object.values(content);
  }
  return [];
}

async function jotformRequest(url, apiKey, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "APIKEY": apiKey,
      ...(options.headers || {})
    }
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || Number(result.responseCode) >= 400) {
    throw new Error(
      result.message || `Jotform API returned HTTP ${response.status}`
    );
  }

  return result;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  try {
    const apiKey = process.env.JOTFORM_API_KEY;
    const formId = process.env.JOTFORM_FORM_ID;
    const setupSecret = process.env.JOTFORM_SETUP_SECRET;

    const suppliedSecret = req.headers["x-setup-secret"];

    if (!setupSecret || suppliedSecret !== setupSecret) {
      return res.status(401).json({
        success: false,
        message: "Setup authorization failed."
      });
    }

    if (!apiKey || !formId) {
      return res.status(500).json({
        success: false,
        message: "JOTFORM_API_KEY or JOTFORM_FORM_ID is missing in Vercel."
      });
    }

    const baseUrl = `https://api.jotform.com/form/${encodeURIComponent(formId)}`;

    // STEP 1: Read existing form questions.
    const existingResult = await jotformRequest(
      `${baseUrl}/questions`,
      apiKey
    );

    const existingQuestions = getQuestions(existingResult.content);

    const existingNames = new Set(
      existingQuestions
        .map(question => question && question.name)
        .filter(Boolean)
    );

    // STEP 2: Find fields that do not exist yet.
    const missingFields = FORM_FIELDS.filter(
      field => !existingNames.has(field[0])
    );

    // Nothing to add: verify and report success.
    if (missingFields.length === 0) {
      return res.status(200).json({
        success: true,
        message: "All IAWBEG application questions already exist.",
        formId,
        totalQuestions: existingQuestions.length,
        firstNameVerified: existingNames.has("first_name")
      });
    }

    // STEP 3: Build the Jotform questions object.
    const currentOrders = existingQuestions.map(
      question => Number(question.order) || 0
    );

    let nextOrder = Math.max(0, ...currentOrders) + 1;

    const questions = {};

    missingFields.forEach((field, index) => {
      const [name, text, type] = field;

      questions[String(index + 1)] = {
        type,
        text,
        name,
        order: String(nextOrder++),
        required: "No"
      };
    });

    // STEP 4: Add the missing questions to the EXISTING form.
    const addResult = await jotformRequest(
      `${baseUrl}/questions`,
      apiKey,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          questions
        })
      }
    );

    // STEP 5: Read the form again to verify actual saved questions.
    const verifyResult = await jotformRequest(
      `${baseUrl}/questions`,
      apiKey
    );

    const verifiedQuestions = getQuestions(verifyResult.content);

    const verifiedNames = new Set(
      verifiedQuestions
        .map(question => question && question.name)
        .filter(Boolean)
    );

    const stillMissing = FORM_FIELDS
      .map(field => field[0])
      .filter(name => !verifiedNames.has(name));

    if (stillMissing.length > 0) {
      console.error("Jotform questions not verified:", stillMissing);

      return res.status(502).json({
        success: false,
        message: "Jotform accepted the request, but some fields could not be verified.",
        formId,
        missingFields: stillMissing
      });
    }

    console.log("IAWBEG Jotform repair completed:", {
      formId,
      added: missingFields.length,
      total: verifiedQuestions.length
    });

    return res.status(200).json({
      success: true,
      message: "IAWBEG application form successfully repaired and verified.",
      formId,
      addedQuestions: missingFields.length,
      totalQuestions: verifiedQuestions.length,
      firstNameVerified: verifiedNames.has("first_name"),
      jotformMessage: addResult.message
    });

  } catch (error) {
    console.error("IAWBEG Jotform setup error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not repair the Jotform application form.",
      error: error.message
    });
  }
}
