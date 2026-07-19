const nodemailer = require("nodemailer");

let transporter = null;

if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

/**
 * Sends an email if credentials are configured, otherwise logs it to the console.
 * Never throws — email failures should never break the main request flow.
 */
const sendEmail = async ({ to, subject, html }) => {
  if (!transporter) {
    console.log(`[email:not-configured] Would send to ${to} — subject: "${subject}"`);
    return;
  }

  try {
    await transporter.sendMail({
      from: `"JobBoard" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error("Email send failed:", err.message);
  }
};

module.exports = sendEmail;
