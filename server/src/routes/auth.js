
// server/src/routes/auth.js

const express = require('express');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');
const { google } = require('googleapis');
const { randomInt } = require('crypto');

const router = express.Router();

// Initialize Supabase Client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Initialize Google OAuth Client
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

// Set Gmail refresh token
oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
});

// Initialize Gmail API
const gmail = google.gmail({
  version: 'v1',
  auth: oauth2Client,
});

const senderEmail = process.env.GOOGLE_SENDER_EMAIL;


// Function to send OTP email using Gmail API
async function sendOtpEmail(email, otp) {
  if (!senderEmail) {
    throw new Error('GOOGLE_SENDER_EMAIL is not configured');
  }

  const subject = 'Your VaultNotes Secure Login Code';

  const text = `Your VaultNotes login verification code is: ${otp}. It will expire in 5 minutes.`;

  const html = `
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
  `;

  // Create multipart email message
  const boundary = `vaultnotes_${Date.now()}`;

  const message = [
    `From: VaultNotes <${senderEmail}>`,
    `To: ${email}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 7bit',
    '',
    text,
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: 7bit',
    '',
    html,
    '',
    `--${boundary}--`,
  ].join('\r\n');

  // Gmail API requires a Base64URL-encoded message
  const encodedMessage = Buffer.from(message).toString('base64url');

  const result = await gmail.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: encodedMessage,
    },
  });

  return result.data;
}


// 1. POST /api/auth/send-otp
router.post('/send-otp', async (req, res) => {
  const email = req.body.email?.trim();

  if (!email) {
    return res.status(400).json({
      error: 'Email is required',
    });
  }

  // Basic email validation
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    return res.status(400).json({
      error: 'Please provide a valid email address',
    });
  }

  // Generate a random 6-digit OTP
  const otp = randomInt(100000, 1000000).toString();

  // OTP expires after 5 minutes
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  try {
    // Save OTP in Supabase
    const { error: dbError } = await supabase
      .from('otps')
      .upsert({
        email,
        otp,
        expires_at: expiresAt,
      });

    if (dbError) {
      console.error('Supabase OTP Error:', dbError);

      return res.status(500).json({
        error: 'Failed to generate OTP code',
      });
    }

    // Send OTP using Gmail API
    const emailResult = await sendOtpEmail(email, otp);

    console.log('VaultNotes OTP email sent:', emailResult.id);

    return res.json({
      message: 'OTP sent successfully to your email!',
    });

  } catch (err) {
    console.error('Gmail API Error:', err.message);

    // Remove the OTP if email delivery failed
    await supabase
      .from('otps')
      .delete()
      .eq('email', email);

    return res.status(502).json({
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

  try {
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

    if (isExpired || otpRecord.otp !== String(otp)) {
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
      console.error('OTP deletion Error:', deleteError);

      return res.status(500).json({
        error: 'Failed to complete OTP verification',
      });
    }

    // Find existing user
    let { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (userError && userError.code !== 'PGRST116') {
      console.error('User lookup Error:', userError);

      return res.status(500).json({
        error: 'Failed to retrieve user profile',
      });
    }

    // Create user if one does not exist
    if (!user) {
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert([{ email }])
        .select()
        .single();

      if (createError) {
        console.error('User creation Error:', createError);

        return res.status(500).json({
          error: 'Failed to register user profile',
        });
      }

      user = newUser;
    }

    // Generate JWT valid for 7 days
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d',
      }
    );

    return res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        email: user.email,
      },
    });

  } catch (err) {
    console.error('OTP Verification Error:', err.message);

    return res.status(500).json({
      error: 'Failed to verify OTP',
    });
  }
});

module.exports = router;
