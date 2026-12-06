
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  const adminToken = process.env.IAWBEG_EMAIL_ADMIN_TOKEN;
  const apiKey = process.env.SL_API_KEY;

  if (!adminToken || !apiKey) {
    return res.status(500).json({
      success: false,
      message: "Email service configuration is incomplete."
    });
  }

  const authorization = req.headers.authorization || "";
  const suppliedToken = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  if (suppliedToken !== adminToken) {
    return res.status(401).json({
      success: false,
      message: "Access denied. Check your admin token."
    });
  }

  const {
    applicantName,
    applicantEmail,
    referenceNumber,
    emailType
  } = req.body || {};

  if (
    !applicantName ||
    !applicantEmail ||
    !referenceNumber ||
    !["received", "approved"].includes(emailType)
  ) {
    return res.status(400).json({
      success: false,
      message: "Please complete all fields correctly."
    });
  }

  const name = String(applicantName).trim();
  const email = String(applicantEmail).trim();
  const reference = String(referenceNumber).trim();

  if (
    name.length > 120 ||
    reference.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid applicant details."
    });
  }

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  const safeName = escapeHtml(name);
  const safeReference = escapeHtml(reference);

  const received = emailType === "received";

  const subject = received
    ? "IAWBEG – Confirmation of Application Receipt"
    : "IAWBEG – Official Application Approval Notification";

  const statusTitle = received
    ? "Application Received"
    : "Application Approved";

  const statusLabel = received
    ? "RECEIVED – UNDER REVIEW"
    : "OFFICIALLY APPROVED";

  const mainMessage = received
    ? `
      <p>Thank you for submitting your application to the International Asian Women's Business & Education Grant (IAWBEG).</p>
      <p>We confirm that your application has been received and is awaiting assessment by our application review team.</p>
      <p>Our team will contact you when there is an update or if additional information is required.</p>
      <p><strong>Important:</strong> No payment is required at the application review stage. This confirmation does not mean your application has been approved.</p>
    `
    : `
      <p>We are pleased to inform you that your application to the International Asian Women's Business & Education Grant (IAWBEG) has been approved following review.</p>
      <p>Your next stage involves the administrative paperwork and preparation of your beneficiary identification card.</p>
      <p>The stated administrative and beneficiary ID card preparation fee is <strong>Rp2,000,000 (two million Indonesian rupiah).</strong></p>
      <p>Before making any payment, please request and verify the official written fee breakdown, payment instructions, and authorized recipient directly through IAWBEG's official contact channels. An official receipt should be provided for any authorized payment.</p>
      <p><strong>Please do not transfer money to an unverified personal account.</strong></p>
      <p>This notification concerns your application status. Any further grant disbursement arrangements will be communicated separately through official channels.</p>
    `;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${statusTitle}</title>
</head>
<body style="margin:0;padding:0;background:#f4f1f7;font-family:Arial,Helvetica,sans-serif;color:#333;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f1f7;padding:25px 10px;">
<tr><td align="center">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fff;border-radius:12px;overflow:hidden;">
<tr><td style="background:#542078;padding:30px 20px;text-align:center;">
<p style="margin:0;color:#eadcf5;font-size:13px;letter-spacing:3px;font-weight:bold;">IAWBEG</p>
<h1 style="color:white;font-size:25px;margin:12px 0 5px;">${statusTitle}</h1>
<p style="color:#eadcf5;font-size:13px;margin:0;">International Asian Women's Business &amp; Education Grant</p>
</td></tr>
<tr><td style="padding:30px;">
<p>Dear <strong>${safeName}</strong>,</p>
${mainMessage}
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f2fa;border-left:4px solid #542078;margin:22px 0;">
<tr><td style="padding:17px;">
<p style="color:#542078;font-weight:bold;margin:0 0 8px;">APPLICATION STATUS</p>
<p style="font-weight:bold;margin:0;">${statusLabel}</p>
<p style="font-size:13px;color:#666;margin:10px 0 0;">Reference: ${safeReference}</p>
</td></tr>
</table>
<p>Thank you for your interest in IAWBEG.</p>
<p>Kind regards,<br><strong>IAWBEG Applications Team</strong></p>
</td></tr>
<tr><td style="background:#35104f;padding:24px 18px;text-align:center;color:white;">
<p style="font-size:14px;font-weight:bold;">CONTACT IAWBEG</p>
<p style="font-size:13px;"><a href="https://asian-grant.vercel.app/" style="color:#f0d58a;">Official Website</a></p>
<p style="font-size:13px;"><a href="https://wa.me/2347014879905" style="color:#f0d58a;">WhatsApp: +234 701 487 9905</a></p>
<p style="font-size:13px;"><a href="mailto:iawbegwomengrant@gmail.com" style="color:#f0d58a;">iawbegwomengrant@gmail.com</a></p>
<p style="font-size:12px;line-height:1.7;color:#e4d9eb;">85 Nith Street, Glasgow, G1 3GB,<br>United Kingdom</p>
<p style="font-size:11px;color:#cbb9d8;">© 2026 IAWBEG. All rights reserved.</p>
</td></tr>
</table>
</td></tr></table>
</body>
</html>`;

  const text = received
    ? `Dear ${name}, your IAWBEG application has been received and is under review. Reference: ${reference}. No payment is required at this stage.`
    : `Dear ${name}, your IAWBEG application has been approved. Reference: ${reference}. The stated paperwork and beneficiary ID preparation fee is Rp2,000,000. Please obtain and verify official written payment instructions before paying.`;

  try {
    const response = await fetch("https://sendliberty.com/api/send", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: '"IAWBEG Applications Team" <iawbegwomengrant@gmail.com>',
        to: email,
        replyTo: "iawbegwomengrant@gmail.com",
        subject,
        html,
        text
      })
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("Sendliberty error:", response.status, result);

      return res.status(502).json({
        success: false,
        message: result.message || "The email provider could not send the message.",
        providerStatus: response.status
      });
    }

    return res.status(200).json({
      success: true,
      message: "Email accepted by the email provider.",
      result
    });

  } catch (error) {
    console.error("IAWBEG email error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to contact the email provider."
    });
  }
}
