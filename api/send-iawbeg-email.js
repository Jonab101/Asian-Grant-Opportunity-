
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

  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ")
    ? auth.slice(7)
    : "";

  if (token !== adminToken) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized."
    });
  }

  const {
    applicantName,
    applicantEmail,
    referenceNumber,
    emailType,
    language
  } = req.body || {};

  const clean = (value, max = 150) =>
    String(value || "").trim().slice(0, max);

  const escapeHtml = value =>
    value.replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  const name = clean(applicantName, 120);
  const email = clean(applicantEmail, 254);
  const reference = clean(referenceNumber, 100);

  const selectedLanguage = ["en", "id", "ms"].includes(language)
    ? language
    : "en";

  if (
    !name ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !reference ||
    !["received", "approved"].includes(emailType)
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid applicant details."
    });
  }

  const safeName = escapeHtml(name);
  const safeReference = escapeHtml(reference);
  const approved = emailType === "approved";

  const translations = {
    en: {
      receivedSubject: "IAWBEG – Confirmation of Application Receipt",
      approvedSubject: "IAWBEG – Application Approval Notification",
      receivedTitle: "Application Received – Under Review",
      approvedTitle: "Application Approved",
      dear: "Dear",
      received: `
        <p>Thank you for submitting your application to IAWBEG. We confirm that your application has been received successfully.</p>
        <p>Your application is currently awaiting review by our application review team.</p>
        <p>Our team will contact you when there is an update or if additional information is required.</p>
        <p><strong>No payment is required at the application review stage.</strong></p>
        <p>Receiving this email does not mean your application has been approved.</p>
      `,
      approved: `
        <p>We are pleased to inform you that your application to the International Asian Women's Business &amp; Education Grant (IAWBEG) has been approved following review.</p>
        <p>Your next stage involves the administrative process and beneficiary identification card preparation.</p>
        <p>The stated administrative and beneficiary ID preparation fee is <strong>Rp2,000,000</strong>.</p>
        <p>Before making any payment, obtain the official written fee breakdown, verified payment instructions and confirmation of the authorized recipient. Always request an official receipt. Do not transfer money to an unverified personal account.</p>
      `,
      reference: "Application Reference",
      regards: "Kind regards,",
      team: "IAWBEG Applications Team",
      online: "OFFICIAL IAWBEG ONLINE PRESENCE",
      website: "VISIT OFFICIAL WEBSITE",
      address: "85 Nith Street, Glasgow, G1 3GB, United Kingdom",
      copyright: "© 2026 IAWBEG. All rights reserved."
    },

    id: {
      receivedSubject: "IAWBEG – Konfirmasi Penerimaan Aplikasi",
      approvedSubject: "IAWBEG – Pemberitahuan Persetujuan Aplikasi",
      receivedTitle: "Aplikasi Diterima – Sedang Ditinjau",
      approvedTitle: "Aplikasi Disetujui",
      dear: "Yth.",
      received: `
        <p>Terima kasih telah mengirimkan aplikasi Anda kepada IAWBEG. Kami mengonfirmasi bahwa aplikasi Anda telah berhasil diterima.</p>
        <p>Saat ini, aplikasi Anda sedang menunggu peninjauan oleh tim peninjau aplikasi kami.</p>
        <p>Tim kami akan menghubungi Anda jika terdapat perkembangan atau jika informasi tambahan diperlukan.</p>
        <p><strong>Tidak ada pembayaran yang diperlukan pada tahap peninjauan aplikasi.</strong></p>
        <p>Penerimaan email ini bukan berarti aplikasi Anda telah disetujui.</p>
      `,
      approved: `
        <p>Dengan senang hati kami memberitahukan bahwa aplikasi Anda untuk International Asian Women's Business &amp; Education Grant (IAWBEG) telah disetujui setelah melalui proses peninjauan.</p>
        <p>Tahap selanjutnya mencakup proses administrasi dan persiapan kartu identitas penerima manfaat.</p>
        <p>Biaya administrasi dan persiapan kartu identitas penerima manfaat yang dinyatakan adalah sebesar <strong>Rp2.000.000</strong>.</p>
        <p>Sebelum melakukan pembayaran, mintalah rincian biaya resmi secara tertulis, instruksi pembayaran yang telah diverifikasi, dan konfirmasi penerima pembayaran yang berwenang. Selalu minta bukti pembayaran resmi. Jangan mentransfer uang ke rekening pribadi yang belum diverifikasi.</p>
      `,
      reference: "Nomor Referensi Aplikasi",
      regards: "Hormat kami,",
      team: "Tim Aplikasi IAWBEG",
      online: "KANAL ONLINE RESMI IAWBEG",
      website: "KUNJUNGI SITUS WEB RESMI",
      address: "85 Nith Street, Glasgow, G1 3GB, United Kingdom",
      copyright: "© 2026 IAWBEG. Hak cipta dilindungi."
    },

    ms: {
      receivedSubject: "IAWBEG – Pengesahan Penerimaan Permohonan",
      approvedSubject: "IAWBEG – Pemberitahuan Kelulusan Permohonan",
      receivedTitle: "Permohonan Diterima – Sedang Disemak",
      approvedTitle: "Permohonan Diluluskan",
      dear: "Kepada",
      received: `
        <p>Terima kasih kerana menghantar permohonan anda kepada IAWBEG. Kami mengesahkan bahawa permohonan anda telah berjaya diterima.</p>
        <p>Permohonan anda kini sedang menunggu semakan oleh pasukan penilai permohonan kami.</p>
        <p>Pasukan kami akan menghubungi anda sekiranya terdapat perkembangan atau maklumat tambahan diperlukan.</p>
        <p><strong>Tiada bayaran diperlukan pada peringkat semakan permohonan.</strong></p>
        <p>Penerimaan e-mel ini tidak bermakna permohonan anda telah diluluskan.</p>
      `,
      approved: `
        <p>Sukacita dimaklumkan bahawa permohonan anda kepada International Asian Women's Business &amp; Education Grant (IAWBEG) telah diluluskan selepas proses semakan.</p>
        <p>Peringkat seterusnya melibatkan urusan pentadbiran dan penyediaan kad pengenalan penerima manfaat.</p>
        <p>Yuran pentadbiran dan penyediaan kad pengenalan penerima manfaat yang dinyatakan ialah sebanyak <strong>Rp2,000,000</strong>.</p>
        <p>Sebelum membuat sebarang pembayaran, sila dapatkan pecahan yuran rasmi secara bertulis, arahan pembayaran yang telah disahkan dan pengesahan penerima pembayaran yang diberi kuasa. Sentiasa minta resit rasmi. Jangan pindahkan wang ke akaun peribadi yang belum disahkan.</p>
      `,
      reference: "Nombor Rujukan Permohonan",
      regards: "Salam hormat,",
      team: "Pasukan Permohonan IAWBEG",
      online: "SALURAN DALAM TALIAN RASMI IAWBEG",
      website: "LAYARI LAMAN WEB RASMI",
      address: "85 Nith Street, Glasgow, G1 3GB, United Kingdom",
      copyright: "© 2026 IAWBEG. Hak cipta terpelihara."
    }
  };

  const t = translations[selectedLanguage];

  const subject = approved
    ? t.approvedSubject
    : t.receivedSubject;

  const bodyMessage = approved
    ? t.approved
    : t.received;

  const heading = approved
    ? t.approvedTitle
    : t.receivedTitle;

  const html = `
  <!DOCTYPE html>
  <html lang="${selectedLanguage}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${subject}</title>
  </head>

  <body style="
    margin:0;
    padding:25px 10px;
    background:#f5f2f8;
    font-family:Arial,Helvetica,sans-serif;
    color:#333;
  ">

    <table role="presentation" width="100%" cellspacing="0"
      cellpadding="0" style="max-width:620px;margin:auto;background:#fff;">

      <tr>
        <td style="
          background:#542078;
          padding:34px 20px;
          text-align:center;
          border-bottom:5px solid #d9b65d;
        ">
          <div style="
            color:#fff;
            font-size:30px;
            font-weight:bold;
            letter-spacing:3px;
          ">IAWBEG</div>

          <div style="
            color:#eadcf5;
            font-size:12px;
            margin-top:9px;
            letter-spacing:1px;
          ">
            INTERNATIONAL ASIAN WOMEN'S BUSINESS
            &amp; EDUCATION GRANT
          </div>
        </td>
      </tr>

      <tr>
        <td style="
          padding:32px 25px;
          font-size:15px;
          line-height:1.8;
        ">
          <h2 style="color:#542078;font-size:22px;">
            ${heading}
          </h2>

          <p>${t.dear} ${safeName},</p>

          ${bodyMessage}

          <p>
            <strong>${t.reference}:</strong><br>
            ${safeReference}
          </p>

          <p style="margin-top:28px;">
            ${t.regards}<br>
            <strong style="color:#542078;">${t.team}</strong>
          </p>
        </td>
      </tr>

      <tr>
        <td style="
          background:#35104f;
          padding:27px 18px;
          text-align:center;
          color:#fff;
        ">

          <div style="
            color:#f0d58a;
            font-size:12px;
            letter-spacing:1px;
            margin-bottom:17px;
          ">${t.online}</div>

          <a href="https://asian-grant.vercel.app/"
            target="_blank"
            style="
              display:block;
              max-width:340px;
              margin:0 auto;
              padding:19px 15px;
              text-decoration:none;
              background:#542078;
              border:1px solid #d9b65d;
              border-radius:8px;
              color:#fff;
            ">

            <span style="
              display:block;
              font-size:23px;
              font-weight:bold;
              letter-spacing:2px;
            ">IAWBEG</span>

            <span style="
              display:block;
              font-size:11px;
              color:#eadcf5;
              margin-top:5px;
            ">INTERNATIONAL WOMEN'S GRANT</span>

            <span style="
              display:inline-block;
              margin-top:13px;
              padding:9px 15px;
              background:#d9b65d;
              color:#35104f;
              font-size:11px;
              font-weight:bold;
              border-radius:4px;
            ">${t.website}</span>
          </a>

          <div style="margin-top:21px;">
            <a href="https://wa.me/2347014879905"
              target="_blank"
              aria-label="WhatsApp"
              style="display:inline-block;text-decoration:none;">

              <svg xmlns="http://www.w3.org/2000/svg"
                width="43" height="43" viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="23" fill="#25D366"/>
                <path fill="#fff"
                  d="M34.7 13.3A15 15 0 0 0 10.9 31.4L9 39l7.8-2.1a15 15 0 0 0 17.9-23.6ZM24 36.1c-2.2 0-4.4-.6-6.3-1.8l-.5-.3-4.6 1.2 1.2-4.5-.3-.5A12.1 12.1 0 1 1 24 36.1Zm6.6-9.1c-.4-.2-2.3-1.1-2.7-1.2-.4-.1-.6-.2-.9.2-.3.4-1 1.2-1.2 1.4-.2.3-.5.3-.9.1-.4-.2-1.7-.6-3.2-2-1.2-1.1-2-2.4-2.2-2.8-.2-.4 0-.6.2-.8l.6-.7c.2-.2.3-.4.4-.7.1-.3 0-.5 0-.7-.1-.2-.9-2.1-1.2-2.9-.3-.7-.6-.6-.9-.6h-.8c-.3 0-.7.1-1.1.5-.4.4-1.4 1.4-1.4 3.3s1.4 3.8 1.6 4.1c.2.3 2.8 4.3 6.8 6 1 .4 1.8.7 2.4.8 1 .3 1.9.2 2.6.1.8-.1 2.3-.9 2.7-1.8.3-.9.3-1.7.2-1.8-.1-.2-.4-.3-.8-.5Z"/>
              </svg>
            </a>
          </div>

          <div style="
            color:#eadcf5;
            font-size:11px;
            line-height:1.7;
            margin-top:17px;
          ">${t.address}</div>

          <div style="
            border-top:1px solid #694780;
            margin-top:18px;
            padding-top:15px;
            color:#cbb9d8;
            font-size:11px;
          ">${t.copyright}</div>

        </td>
      </tr>
    </table>
  </body>
  </html>
  `;

  const text = `
${subject}

${t.dear} ${name},

${approved
  ? t.approved.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
  : t.received.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
}

${t.reference}: ${reference}

${t.regards}
${t.team}

https://asian-grant.vercel.app/
`;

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

    const responseText = await response.text();

    let result = {};
    try {
      result = responseText ? JSON.parse(responseText) : {};
    } catch {
      result = {};
    }

    if (!response.ok) {
      return res.status(502).json({
        success: false,
        message: result.message || result.error ||
          `Email provider returned HTTP ${response.status}.`
      });
    }

    return res.status(200).json({
      success: true,
      message: "Email accepted by the email provider."
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to contact the email provider."
    });
  }
}
