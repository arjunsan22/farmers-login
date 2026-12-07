const nodemailer = require('nodemailer');
const AppError = require('./AppError');

const createTransporter = () => {
  const user = (process.env.NODEMAILER_EMAIL || '').trim();
  const pass = (process.env.NODEMAILER_PASSWORD || '').replace(/\s+/g, '').trim();

  if (!user || !pass) {
    throw new AppError(
      'Email credentials are not configured. Set NODEMAILER_EMAIL and NODEMAILER_PASSWORD in backend/.env.',
      500,
      'EMAIL_CONFIG_MISSING'
    );
  }

  return nodemailer.createTransport({
    service: 'gmail',
    port: 587,
    secure: false,
    requireTLS: true,
    auth: { user, pass },
  });
};

const sendOtpEmail = async (email, otp, purpose = 'signup') => {
  if (process.env.NODE_ENV !== 'production' && process.env.SMTP_DEV_CONSOLE === 'true') {
    console.log(`[DEV OTP CONSOLE] Purpose: ${purpose} | To: ${email} | OTP: ${otp}`);
    return true;
  }

  const isReset = purpose === 'forgot_password' || purpose === 'change_password';
  const subject = isReset
    ? 'Farmers Login - Password Reset OTP'
    : purpose === 'change_email'
      ? 'Farmers Login - Email Verification OTP'
      : 'Farmers Login - Verify Your Account';

  const heading = isReset
    ? 'Password Reset Verification'
    : purpose === 'change_email'
      ? 'Email Change Verification'
      : 'Welcome to Farmers Login';

  const senderEmail = (process.env.NODEMAILER_EMAIL || '').trim();

  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: `"Farmers Login" <${senderEmail}>`,
      to: email,
      subject,
      text: `Your OTP is ${otp}. It is valid for 10 minutes.`,
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 14px; color: #1e293b;">
          <h2 style="color: #059669; margin-top: 0;">${heading}</h2>
          <p>Please use the following One-Time Password (OTP) to continue:</p>
          <div style="background: #ecfdf5; border: 1px dashed #10b981; border-radius: 10px; padding: 16px; text-align: center; margin: 20px 0;">
            <span style="font-size: 30px; font-weight: 700; letter-spacing: 6px; color: #047857;">${otp}</span>
          </div>
          <p style="font-size: 14px; color: #475569;">This OTP expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <p style="font-size: 12px; color: #94a3b8; margin: 0;">Farmers Login — Direct Farm-to-Home Marketplace</p>
        </div>
      `,
    });

    return Boolean(info.accepted && info.accepted.length > 0);
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error.code === 'EAUTH' || error.responseCode === 535) {
      console.error('[Email Auth Error] Gmail rejected NODEMAILER_EMAIL / NODEMAILER_PASSWORD (535).');
      throw new AppError(
        'Gmail rejected the SMTP App Password (535). Generate a new 16-character Gmail App Password in backend/.env.',
        502,
        'SMTP_AUTH_FAILED'
      );
    }
    throw error;
  }
};

module.exports = {
  sendOtpEmail,
};
