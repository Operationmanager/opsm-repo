const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false, // TLS

  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  },

  tls: {
    rejectUnauthorized: false
  }
});

const sendMail = async (
  to,
  subject,
  text
) => {
  try {

    const info =
      await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to,
        subject,
        text
      });

    console.log(
      'Mail sent:',
      info.messageId
    );

  } catch (err) {
    console.error(
      'Mail error',
      err.message
    );
  }
};

module.exports = { sendMail };