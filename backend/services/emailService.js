import nodemailer from "nodemailer";

const sendVerificationEmail = async (email, otp) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "MedicalAI email verification",
    text: `Your verification otp is ${otp}.\n\nExpires in 60 Seconds`,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return info;
  } catch (error) {
    throw error;
  }
};

const sendPasswordResetEmail = async (email, otp) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: "MedicalAI Password Reset",
        text: `Your password reset OTP is ${otp}.\n\nIt expires in 5 minutes. Do not share this OTP with anyone.`
    };

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
        }
    });

    return transporter.sendMail(mailOptions);
};

export {sendVerificationEmail, sendPasswordResetEmail};