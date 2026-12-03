
const express = require('express');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');
const { Resend } = require('resend');
const { google } = require('googleapis');

const router = express.Router();

// Initialize Supabase Client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Initialize Resend Email Client
const resend = new Resend(process.env.RESEND_API_KEY);

// Google OAuth Client
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

// Gmail permission
const GMAIL_SCOPES = [
  'https://www.googleapis.com/auth/gmail.send',
];

// Temporary route: Start Google authorization
router.get('/google', (req, res) => {
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: GMAIL_SCOPES,
  });

  res.redirect(authUrl);
});

// Temporary route: Google authorization callback
router.get('/google/callback', async (req, res) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).send('Google authorization code missing.');
    }

    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.refresh_token) {
      return res.status(400).send(
        'Refresh token was not returned. Please authorize again.'
      );
    }

    // Temporary: Display refresh token once so you can save it.
    res.send(`
      <h2>VaultNotes Gmail authorization successful!</h2>
      <p>Copy this refresh token and save it securely in Render.</p>
      <textarea rows="8" cols="80" readonly>${tokens.refresh_token}</textarea>
      <p>Do not share this token with anyone.</p>
    `);

  } catch (error) {
    console.error('Google OAuth Error:', error.message);

    res.status(500).send('Google authorization failed. Check Render logs.');
  }
});

// 1. POST /api/auth/send-otp
router.post('/send-otp', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  // Generate a random 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  try {
    // Save or update OTP in Supabase
    const { error: dbError } = await supabase
      .from('otps')
      .upsert({ email, otp, expires_at: expiresAt });

    if (dbError) {
      console.error('Supabase Error:', dbError);
      return res.status(500).json({
        error: 'Failed to generate OTP code',
      });
    }

    // Send OTP using Resend API
    const { data, error } = await resend.emails.send({
      from: 'VaultNotes <onboarding@resend.dev>',
      to: email,
      subject: 'Your VaultNotes Secure Login Code',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>VaultNotes OTP</title>
          </head>

          <body style="margin:0;padding:0;background-color:#0F172A;font-family:Arial,sans-serif;">
            <table border="0" cellpadding="0" cellspacing="0" width="100%"
              style="background-color:#0F172A;padding:40px 0;">
              <tr>
                <td align="center">

                  <table border="0" cellpadding="0" cellspacing="0" width="100%"
                    style="max-width:480px;background-color:#111827;border:1px solid #1E293B;border-radius:20px;">

                    <tr>
                      <td align="center" style="padding:36px 30px 20px;">
                        <div style="width:52px;height:52px;background-color:#6366F1;border-radius:14px;font-size:26px;font-weight:900;color:#FFFFFF;line-height:52px;">
                          V
                        </div>

                        <h1 style="color:#F8FAFC;font-size:22px;font-weight:800;letter-spacing:2px;margin:16px 0 4px;">
                          VAULTNOTES
                        </h1>

                        <p style="color:#94A3B8;font-size:12px;margin:0;">
                          Your thoughts. Your space. Your vault.
                        </p>
                      </td>
                    </tr>

                    <tr>
                      <td style="padding:10px 36px 20px;text-align:center;">
                        <p style="color:#E2E8F0;font-size:15px;line-height:24px;margin:0 0 24px;">
                          You requested a secure login code for your VaultNotes account.
                          Use the verification code below to sign in:
                        </p>

                        <table border="0" cellpadding="0" cellspacing="0" width="100%">
                          <tr>
                            <td align="center"
                              style="background-color:#1E293B;border:1px solid #334155;border-radius:14px;padding:20px;">
                              <span style="font-family:monospace;font-size:36px;font-weight:800;color:#818CF8;letter-spacing:10px;">
                                ${otp}
                              </span>
                            </td>
                          </tr>
                        </table>

                        <p style="color:#94A3B8;font-size:13px;margin:24px 0 0;">
                          This code expires in
                          <strong style="color:#E2E8F0;">5 minutes</strong>.
                          If you didn't request it, you can safely ignore this email.
                        </p>
                      </td>
                    </tr>

                    <tr>
                      <td style="background-color:#0B1120;padding:20px 30px;text-align:center;border-top:1px solid #1E293B;">
                        <p style="color:#64748B;font-size:11px;margin:0;line-height:18px;">
                          &copy; ${new Date().getFullYear()} VaultNotes App. All rights reserved.
                          <br>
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

    if (error) {
      console.error('Resend Error:', error);
      return res.status(502).json({
        error: 'Failed to send OTP email',
        details: error.message,
      });
    }

    console.log('OTP email sent successfully:', data?.id);

    return res.json({
      message: 'OTP sent successfully to your email!',
    });

  } catch (err) {
    console.error('Email Error:', err);

    return res.status(500).json({
      error: 'Failed to send OTP email',
      details: err.message,
    });
  }
});


// 2. POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({
      error: 'Email and OTP are required',
    });
  }

  // Fetch stored OTP from Supabase
  const { data: otpRecord, error: fetchError } = await supabase
    .from('otps')
    .select('*')
    .eq('email', email)
    .single();

  if (fetchError || !otpRecord) {
    return res.status(400).json({
      error: 'Invalid or expired OTP code',
    });
  }

  // Check OTP expiry and correctness
  const isExpired = new Date() > new Date(otpRecord.expires_at);

  if (isExpired || otpRecord.otp !== otp) {
    return res.status(400).json({
      error: 'Invalid or expired OTP code',
    });
  }

  // Delete OTP so it cannot be reused
  const { error: deleteError } = await supabase
    .from('otps')
    .delete()
    .eq('email', email);

  if (deleteError) {
    console.error('OTP deletion error:', deleteError);
    return res.status(500).json({
      error: 'Failed to complete OTP verification',
    });
  }

  // Find existing user
  let { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  // Create user if one does not exist
  if (!user) {
    const { data: newUser, error: createError } = await supabase
      .from('users')
      .insert([{ email }])
      .select()
      .single();

    if (createError) {
      console.error('User creation error:', createError);
      return res.status(500).json({
        error: 'Failed to register user profile',
      });
    }

    user = newUser;
  }

  // Generate JWT valid for 7 days
  const token = jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return res.json({
    message: 'Login successful!',
    token,
    user: {
      id: user.id,
      email: user.email,
    },
  });
});

module.exports = router;
