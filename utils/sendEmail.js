const nodemailer = require("nodemailer");

const sendEmail = async (options) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS, // O'sha 16 xonali kod: jvthcgoqyuodicxq
    },
  });

  const mailOptions = {
    from: `"Jobify Support" <${process.env.EMAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4e4e4; border-radius: 10px;">
        <h2 style="color: #333; text-align: center;">Emailni tasdiqlash</h2>
        <p style="font-size: 16px; color: #555;">Jobify platformasiga xush kelibsiz! Ro'yxatdan o'tishni yakunlash uchun quyidagi maxfiy kodni kiriting:</p>
        <div style="background-color: #f4f4f4; padding: 20px; text-align: center; border-radius: 5px;">
          <h1 style="color: #4A90E2; letter-spacing: 8px; margin: 0;">${options.code}</h1>
        </div>
        <p style="font-size: 14px; color: #888; margin-top: 20px; text-align: center;">Agar siz ro'yxatdan o'tmagan bo'lsangiz, bu xatni e'tiborsiz qoldiring.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;