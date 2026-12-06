
const allowedFields = [
  "first_name",
  "middle_name",
  "last_name",
  "date_of_birth",
  "nationality",
  "country",
  "region",
  "city",
  "residential_address",
  "email",
  "phone",
  "whatsapp",
  "language",
  "owns_business",
  "business_name",
  "business_category",
  "business_location",
  "business_start_date",
  "business_registered",
  "employees",
  "business_description",
  "business_challenges",
  "funding_amount",
  "expected_jobs",
  "fund_usage",
  "expected_impact",
  "application_reason",
  "accurate_information",
  "no_guaranteed_approval",
  "privacy_consent"
];

function clean(value, max = 3000) {
  if (typeof value !== "string" && typeof value !== "number") {
    return "";
  }

  return String(value).trim().slice(0, max);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  const apiKey = process.env.JOTFORM_API_KEY;
  const formId = process.env.JOTFORM_FORM_ID;

  if (!apiKey || !formId) {
    return res.status(500).json({
      success: false,
      message: "The application system has not been configured yet."
    });
  }

  const data = req.body || {};

  // Honeypot spam check.
  if (data.website) {
    return res.status(400).json({
      success: false,
      message: "Invalid submission."
    });
  }

  const submission = {};

  for (const field of allowedFields) {
    const value = clean(data[field]);

    if (value) {
      submission[field] = value;
    }
  }

  const requiredFields = [
    "first_name",
    "last_name",
    "date_of_birth",
    "nationality",
    "country",
    "region",
    "city",
    "residential_address",
    "email",
    "phone",
    "language",
    "owns_business",
    "business_category",
    "business_description",
    "business_challenges",
    "funding_amount",
    "fund_usage",
    "expected_impact",
    "application_reason",
    "accurate_information",
    "no_guaranteed_approval",
    "privacy_consent"
  ];

  for (const field of requiredFields) {
    if (!submission[field]) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields."
      });
    }
  }

  if (
    submission.accurate_information !== "Yes" ||
    submission.no_guaranteed_approval !== "Yes" ||
    submission.privacy_consent !== "Yes"
  ) {
    return res.status(400).json({
      success: false,
      message: "Please accept all required declarations."
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submission.email)) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email address."
    });
  }

  if (
    submission.expected_jobs &&
    (!/^\d+$/.test(submission.expected_jobs) ||
      Number(submission.expected_jobs) > 100000)
  ) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid expected jobs number."
    });
  }

  try {
    // Retrieve Jotform's actual question IDs.
    const questionsResponse = await fetch(
      `https://api.jotform.com/form/${encodeURIComponent(formId)}/questions`,
      {
        headers: {
          "APIKEY": apiKey,
          "Accept": "application/json"
        }
      }
    );

    const questionsResult = await questionsResponse.json();

    if (
      !questionsResponse.ok ||
      questionsResult.responseCode !== 200
    ) {
      console.error("Jotform questions error:", questionsResult);

      throw new Error("Could not retrieve Jotform questions.");
    }

    const questionList = Object.values(
      questionsResult.content || {}
    );

    const questionIds = {};

    for (const question of questionList) {
      if (question.name && question.qid) {
        questionIds[question.name] = String(question.qid);
      }
    }

    const formBody = new URLSearchParams();

    for (const [field, value] of Object.entries(submission)) {
      const qid = questionIds[field];

      if (!qid) {
        console.error("Missing Jotform question:", field);
        throw new Error(`Jotform field is missing: ${field}`);
      }

      formBody.append(`submission[${qid}]`, value);
    }

    const submitResponse = await fetch(
      `https://api.jotform.com/form/${encodeURIComponent(formId)}/submissions`,
      {
        method: "POST",
        headers: {
          "APIKEY": apiKey,
          "Content-Type": "application/x-www-form-urlencoded",
          "Accept": "application/json"
        },
        body: formBody.toString()
      }
    );

    const submitResult = await submitResponse.json();

    if (
      !submitResponse.ok ||
      submitResult.responseCode !== 200 ||
      !submitResult.content ||
      !submitResult.content.submissionID
    ) {
      console.error("Jotform submission error:", submitResult);
      throw new Error("Jotform did not accept the submission.");
    }

    const reference = `IAWBEG-${String(
      submitResult.content.submissionID
    )}`;

    return res.status(200).json({
      success: true,
      reference,
      message: "Application successfully received."
    });

  } catch (error) {
    console.error("Application submission error:", error);

    return res.status(502).json({
      success: false,
      message:
        "We could not submit your application right now. Please try again later."
    });
  }
}
