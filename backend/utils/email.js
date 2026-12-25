"use strict";

const nodemailer = require("nodemailer");

let transporter;
function getTransporter() {
  if (transporter) return transporter;

  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    throw new Error("Email is not configured. Set SMTP_USER and SMTP_PASS in backend/.env.");
  }

  if ((process.env.SMTP_SERVICE || "").toLowerCase() === "gmail") {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });
  } else {
    const host = process.env.SMTP_HOST;
    if (!host) throw new Error("Set SMTP_HOST (or SMTP_SERVICE=gmail) in backend/.env.");
    const port = Number(process.env.SMTP_PORT || 587);
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE === "true" || port === 465,
      auth: { user, pass },
    });
  }
  return transporter;
}

async function sendRegistrationOtp(to, otp) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  if (!from) throw new Error("Set SMTP_FROM or SMTP_USER in backend/.env.");
  return getTransporter().sendMail({
    from: `FINOVA <${from}>`,
    to,
    subject: "Your FINOVA registration verification code",
    text: `Your FINOVA verification code is ${otp}. It expires in 10 minutes. If you did not request this code, you can ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;color:#17152f"><h2>Verify your FINOVA email</h2><p>Use this code to complete your registration:</p><div style="font-size:32px;font-weight:700;letter-spacing:8px;padding:16px;background:#f1efff;border-radius:12px;text-align:center">${otp}</div><p>This code expires in <b>10 minutes</b>. Do not share it with anyone.</p><p>If you did not request this code, you can ignore this email.</p></div>`,
  });
}

module.exports = { sendRegistrationOtp };
