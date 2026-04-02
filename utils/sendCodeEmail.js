// utils/sendCodeEmail.js
const { Resend } = require("resend");
const resend = new Resend(process.env.RESEND_API_KEY); // .env da RESEND_API_KEY

const sendCodeEmail = async (email, code, title = "Verification code") => {
  try {
    await resend.emails.send({
      from: process.env.FROM_EMAIL, // Masalan: "Workify <no-reply@workify.com>"
      to: email,
      subject: title,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px">
          <h2>Jobify</h2>
          <p>Sizning tasdiqlash kodingiz:</p>
          <h1 style="letter-spacing:3px">${code}</h1>
          <p>Kod 10 daqiqa amal qiladi</p>
        </div>
      `,
    });

    console.log(`Email yuborildi: ${email}`);
  } catch (err) {
    console.error("Resend xatosi:", err);
    throw err; // xatolik bo‘lsa frontendga yuborish mumkin
  }
};

module.exports = { sendCodeEmail };
