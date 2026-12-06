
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
  ["accurate_information", "I confirm that the information I provided is accurate.", "control_textbox", true],
  ["no_guaranteed_approval", "I understand that submitting an application does not guarantee approval or funding.", "control_textbox", true],
  ["privacy_consent", "I have read and agree to the privacy notice.", "control_textbox", true]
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

  const formBody = new URLSearchParams();

  questions.forEach((item, index) => {
    const [name, text, type, required] = item;
    const prefix = `questions[${index}]`;

    formBody.append(`${prefix}[type]`, type);
    formBody.append(`${prefix}[text]`, text);
    formBody.append(`${prefix}[name]`, name);
    formBody.append(`${prefix}[order]`, String(index + 1));
    formBody.append(`${prefix}[required]`, required ? "Yes" : "No");
    formBody.append(`${prefix}[readonly]`, "No");
    formBody.append(`${prefix}[validation]`, "None");
    formBody.append(`${prefix}[size]`, "30");
    formBody.append(`${prefix}[labelAlign]`, "Auto");
    formBody.append(`${prefix}[hint]`, "");
  });

  formBody.append(
    "properties[title]",
    "IAWBEG Women's Business Empowerment Grant Application"
  );
  formBody.append("properties[height]", "600");
  formBody.append(
    "properties[thanktext]",
    "Thank you. Your application has been received by IAWBEG and will be reviewed. Submission does not guarantee approval or funding."
  );

  const emailPrefix = "emails[0]";

  formBody.append(`${emailPrefix}[type]`, "notification");
  formBody.append(`${emailPrefix}[name]`, "notification");
  formBody.append(`${emailPrefix}[from]`, "default");
  formBody.append(`${emailPrefix}[to]`, notificationEmail);
  formBody.append(
    `${emailPrefix}[subject]`,
    "New IAWBEG Grant Application Received"
  );
  formBody.append(`${emailPrefix}[html]`, "false");

  try {
    const response = await fetch(
      "https://api.jotform.com/user/forms?apiKey=" +
        encodeURIComponent(apiKey),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Accept": "application/json"
        },
        body: formBody.toString()
      }
    );

    const result = await response.json();

    if (
      !response.ok ||
      result.responseCode !== 200 ||
      !result.content ||
      !result.content.id
    ) {
      console.error("Jotform form creation failed:", result);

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
      nextStep: "Save this form ID in Vercel as JOTFORM_FORM_ID."
    });

  } catch (error) {
    console.error("Jotform connection error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to connect to Jotform. Please try again."
    });
  }
}
