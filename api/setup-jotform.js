
const questions = [
  ["first_name", "First Name", "control_textbox", true],
  ["middle_name", "Middle Name", "control_textbox", false],
  ["last_name", "Last Name", "control_textbox", true],
  ["date_of_birth", "Date of Birth", "control_textbox", true],
  ["nationality", "Nationality", "control_textbox", true],
  ["country", "Country of Residence", "control_textbox", true],
  ["region", "State / Province / Region", "control_textbox", true],
  ["city", "City / Town", "control_textbox", true],
  ["residential_address", "Residential Address", "control_textbox", true],
  ["email", "Email Address", "control_email", true],
  ["phone", "Mobile Phone Number", "control_textbox", true],
  ["whatsapp", "WhatsApp Number", "control_textbox", false],
  ["language", "Preferred Communication Language", "control_textbox", true],
  ["owns_business", "Do You Own a Business?", "control_textbox", true],
  ["business_name", "Business Name", "control_textbox", false],
  ["business_category", "Business Category", "control_textbox", true],
  ["business_location", "Business Location", "control_textbox", false],
  ["business_start_date", "Business Establishment Date", "control_textbox", false],
  ["business_registered", "Business Registration Status", "control_textbox", false],
  ["employees", "Number of Employees", "control_textbox", false],
  ["business_description", "Business Description", "control_textarea", true],
  ["business_challenges", "Business Challenges", "control_textarea", true],
  ["funding_amount", "Amount of Funding Requested", "control_textbox", true],
  ["expected_jobs", "Expected Additional Jobs", "control_textbox", false],
  ["fund_usage", "How Will You Use the Grant?", "control_textarea", true],
  ["expected_impact", "Expected Business Impact", "control_textarea", true],
  ["application_reason", "Why Should Your Application Be Considered?", "control_textarea", true],
  ["accurate_information", "Applicant Confirms Information Is Accurate", "control_textbox", true],
  ["Guaranteed_approval", "Applicant Understands Approval Is Guaranteed", "control_textbox", true],
  ["privacy_consent", "Applicant Privacy Consent", "control_textbox", true]
];

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  const apiKey = process.env.JOTFORM_API_KEY;
  const setupSecret = process.env.JOTFORM_SETUP_SECRET;
  const suppliedSecret = req.headers["x-setup-secret"];

  if (!apiKey || !setupSecret) {
    return res.status(500).json({
      success: false,
      message: "Jotform environment variables are missing."
    });
  }

  if (
    typeof suppliedSecret !== "string" ||
    suppliedSecret !== setupSecret
  ) {
    return res.status(403).json({
      success: false,
      message: "Invalid setup authorization."
    });
  }

  if (process.env.JOTFORM_FORM_ID) {
    return res.status(409).json({
      success: false,
      message: "A Jotform form ID is already configured.",
      formId: process.env.JOTFORM_FORM_ID
    });
  }

  const notificationEmail =
    process.env.JOTFORM_NOTIFY_EMAIL ||
    "iawbegwomengrant@gmail.com";

  const formQuestions = questions.map((item, index) => ({
    type: item[2],
    text: item[1],
    name: item[0],
    order: String(index + 1),
    required: item[3] ? "Yes" : "No",
    readonly: "No",
    validation: "None",
    size: "30",
    labelAlign: "Auto",
    hint: ""
  }));

  const formDefinition = {
    questions: formQuestions,

    properties: {
      title: "IAWBEG Women's Business Empowerment Grant Application",
      height: "600",
      thanktext:
        "Thank you. Your application has been received by IAWBEG. Your application will be reviewed. Submission guarantee approval and funding."
    },

    emails: [
      {
        type: "notification",
        name: "notification",
        from: "default",
        to: notificationEmail,
        subject: "New IAWBEG Grant Application Received",
        html: "false"
      }
    ]
  };

  try {
    const endpoint =
      "https://api.jotform.com/user/forms?apiKey=" +
      encodeURIComponent(apiKey);

    const response = await fetch(endpoint, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(formDefinition)
    });

    const result = await response.json();

    if (
      !response.ok ||
      result.responseCode !== 200 ||
      !result.content ||
      !result.content.id
    ) {
      console.error(
        "Jotform form creation failed:",
        result.message || "Unknown API error"
      );

      return res.status(502).json({
        success: false,
        message: "Jotform could not create the application form.",
        details: result.message || "Jotform API error."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Your Jotform application form has been created.",
      formId: String(result.content.id),
      formUrl: result.content.url || null,
      nextStep:
        "Save this form ID in Vercel as JOTFORM_FORM_ID before accepting applications."
    });

  } catch (error) {
    console.error(
      "Jotform connection error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to connect to Jotform. Please try again."
    });
  }
}
