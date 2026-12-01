// server/src/routes/auth.js
const express = require('express');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');
const nodemailer = require('nodemailer');

const router = express.Router();

// Initialize Supabase Client
const supabase = createClient(
  process.env.SUPABASE_URL, 
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Initialize Nodemailer Transporter using Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// 1. POST /api/auth/send-otp
router.post('/send-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  // Generate a random 6-digit OTP code
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // Expires in 5 minutes

  // Save or update the OTP in Supabase
  const { error: dbError } = await supabase
    .from('otps')
    .upsert({ email, otp, expires_at: expiresAt });

  if (dbError) {
    console.error('Supabase Error:', dbError);
    return res.status(500).json({ error: 'Failed to generate OTP code' });
  }

  // Send the professional branded HTML email with Nodemailer
  try {
    await transporter.sendMail({
      from: '"VaultNotes App" <no-reply@vaultnotes.com>',
      to: email,
      subject: '🔐 Your VaultNotes Secure Login Code',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>VaultNotes OTP</title>
          </head>
          <body style="margin: 0; padding: 0; background-color: #0F172A; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #0F172A; padding: 40px 0;">
              <tr>
                <td align="center">
                  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 480px; background-color: #111827; border: 1px solid #1E293B; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);">
                    
                    {/* Header / Brand Logo Area */}
                    <tr>
                      <td align="center" style="padding: 36px 30px 20px 30px;">
                        <table border="0" cellpadding="0" cellspacing="0">
                          <tr>
                            <td align="center" style="width: 52px; height: 52px; background-color: #6366F1; border-radius: 14px; font-size: 26px; font-weight: 900; color: #FFFFFF; text-align: center; vertical-align: middle;">
                              V
                            </td>
                          </tr>
                        </table>
                        <h1 style="color: #F8FAFC; font-size: 22px; font-weight: 800; letter-spacing: 2px; margin: 16px 0 4px 0;">VAULTNOTES</h1>
                        <p style="color: #94A3B8; font-size: 12px; margin: 0; letter-spacing: 0.5px;">Your thoughts. Your space. Your vault.</p>
                      </td>
                    </tr>

                    {/* Body Content */}
                    <tr>
                      <td style="padding: 10px 36px 20px 36px; text-align: center;">
                        <p style="color: #E2E8F0; font-size: 15px; line-height: 24px; margin: 0 0 24px 0;">
                          You requested a secure login link for your VaultNotes account. Use the verification code below to sign in:
                        </p>

                        
                        <table border="0" cellpadding="0" cellspacing="0" width="100%">
                          <tr>
                            <td align="center" style="background-color: #1E293B; border: 1px solid #334155; border-radius: 14px; padding: 20px;">
                              <span style="font-family: monospace; font-size: 36px; font-weight: 800; color: #818CF8; letter-spacing: 10px;">
                                ${otp}
                              </span>
                            </td>
                          </tr>
                        </table>

                        <p style="color: #94A3B8; font-size: 13px; margin: 24px 0 0 0;">
                          ⏰ This code expires in <strong style="color: #E2E8F0;">5 minutes</strong>. If you didn't request this, you can safely ignore this email.
                        </p>
                      </td>
                    </tr>

                    {/* Footer */}
                    <tr>
                      <td style="background-color: #0B1120; padding: 20px 30px; text-align: center; border-top: 1px solid #1E293B;">
                        <p style="color: #64748B; font-size: 11px; margin: 0; line-height: 18px;">
                          &copy; ${new Date().getFullYear()} VaultNotes App. All rights reserved.<br>
                          Secure Encrypted Note Management.
                        </p>
                      </td>
                    </tr>

                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `,
      text: `Your VaultNotes login verification code is: ${otp}. It will expire in 5 minutes.`,
    });
    
    res.json({ message: 'OTP sent successfully to your email!' });
  } catch (err) {
    console.error('Email Error:', err);
    res.status(500).json({ error: 'Failed to send email. Check your Gmail credentials.' });
  }
});

// 2. POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and OTP are required' });
  }

  // Fetch the stored OTP from database
  const { data: otpRecord, error: fetchError } = await supabase
    .from('otps')
    .select('*')
    .eq('email', email)
    .single();

  if (fetchError || !otpRecord) {
    return res.status(400).json({ error: 'Invalid or expired OTP code' });
  }

  // Check if OTP is expired or incorrect
  const isExpired = new Date() > new Date(otpRecord.expires_at);
  if (isExpired || otpRecord.otp !== otp) {
    return res.status(400).json({ error: 'Invalid or expired OTP code' });
  }

  // Clear the OTP so it cannot be reused
  await supabase.from('otps').delete().eq('email', email);

  // Check if user exists in database, create if not
  let { data: user, error: userError } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  if (!user) {
    const { data: newUser, error: createError } = await supabase
      .from('users')
      .insert([{ email }])
      .select()
      .single();

    if (createError) {
      return res.status(500).json({ error: 'Failed to register user profile' });
    }
    user = newUser;
  }

  // Generate a secure JWT token valid for 7 days
  const token = jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    message: 'Login successful!',
    token,
    user: { id: user.id, email: user.email },
  });
});

module.exports = router;