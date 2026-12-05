import { env } from "../config/env";
import { logger } from "../logging/logger";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

interface SendEmailParams {
  toEmail: string;
  toName: string;
  subject: string;
  htmlContent: string;
}

async function sendBrevoEmail({ toEmail, toName, subject, htmlContent }: SendEmailParams): Promise<void> {
  if (!env.BREVO_API_KEY) {
    throw new Error("BREVO_API_KEY is not configured");
  }
  if (!env.BREVO_SENDER_EMAIL) {
    throw new Error("BREVO_SENDER_EMAIL is not configured");
  }

  const response = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": env.BREVO_API_KEY,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: env.BREVO_SENDER_NAME,
        email: env.BREVO_SENDER_EMAIL,
      },
      to: [
        {
          email: toEmail,
          name: toName,
        },
      ],
      subject,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "Unknown error");
    throw new Error(`Brevo API error (${response.status}): ${errorBody}`);
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface EmailLayoutOptions {
  pageTitle: string;
  iconHtml: string;
  badgeTag: string;
  heading: string;
  intro: string;
  bodyHtml?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  helperText?: string;
  footerNote: string;
}

const ENVELOPE_ICON_HTML = `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 0 auto;">
    <tr>
      <td align="center" style="background-color: #FFB347; border-radius: 14px; width: 88px; height: 58px; overflow: hidden; box-shadow: 0 10px 20px rgba(247, 147, 30, 0.22);">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="88">
          <tr>
            <td align="center" style="line-height: 0; font-size: 0;">
              <div style="width: 0; height: 0; border-left: 44px solid transparent; border-right: 44px solid transparent; border-top: 30px solid #F7931E;"></div>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding: 8px 0 10px 0;">
              <div style="width: 40px; height: 4px; background-color: #FFE4B5; border-radius: 999px; margin: 0 auto;"></div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
`;

const LOCK_ICON_HTML = `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 0 auto;">
    <tr>
      <td align="center">
        <div style="width: 26px; height: 16px; border: 6px solid #EA580C; border-bottom: 0; border-radius: 16px 16px 0 0; margin: 0 auto;"></div>
        <div style="width: 58px; height: 42px; background-color: #FFB347; border-radius: 12px; margin: 0 auto; padding-top: 12px; box-shadow: 0 10px 20px rgba(247, 147, 30, 0.22);">
          <div style="width: 10px; height: 10px; background-color: #FFFFFF; border-radius: 999px; margin: 0 auto;"></div>
          <div style="width: 4px; height: 9px; background-color: #FFFFFF; border-radius: 0 0 2px 2px; margin: -1px auto 0 auto;"></div>
        </div>
      </td>
    </tr>
  </table>
`;

function renderEmailLayout({
  pageTitle,
  iconHtml,
  badgeTag,
  heading,
  intro,
  bodyHtml = "",
  ctaLabel,
  ctaUrl,
  helperText,
  footerNote,
}: EmailLayoutOptions): string {
  const ctaBlock =
    ctaLabel && ctaUrl
      ? `
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 28px auto 0 auto;">
          <tr>
            <td align="center" bgcolor="#F7931E" style="border-radius: 999px; box-shadow: 0 8px 18px rgba(247, 147, 30, 0.28);">
              <a href="${ctaUrl}" target="_blank" style="display: inline-block; padding: 14px 40px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; font-weight: 700; color: #FFFFFF; text-decoration: none; border-radius: 999px; letter-spacing: 0.2px;">
                ${ctaLabel}
              </a>
            </td>
          </tr>
        </table>
      `
      : "";

  const helperBlock = helperText
    ? `<p style="margin: 20px 0 0 0; font-size: 13px; line-height: 1.5; color: #6B7280;">${helperText}</p>`
    : "";

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${escapeHtml(pageTitle)}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #EFE9D5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #EFE9D5; padding: 40px 16px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 520px; background-color: #FFFFFF; border-radius: 24px; box-shadow: 0 18px 40px rgba(31, 41, 55, 0.08); overflow: hidden;">
              <tr>
                <td align="center" style="padding: 44px 36px 36px 36px;">
                  <!-- Top Icon Badge -->
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 0 auto 24px auto;">
                    <tr>
                      <td align="center">
                        ${iconHtml}
                      </td>
                    </tr>
                    <tr>
                      <td align="center" style="padding-top: 12px;">
                        <span style="display: inline-block; background-color: #F3F4F6; color: #4B5563; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; padding: 4px 12px; border-radius: 999px;">
                          ${badgeTag}
                        </span>
                      </td>
                    </tr>
                  </table>

                  <!-- Heading & Intro -->
                  <h1 style="margin: 0 0 12px 0; font-size: 24px; line-height: 1.3; font-weight: 700; color: #111827;">
                    ${heading}
                  </h1>
                  <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #6B7280; max-width: 390px;">
                    ${intro}
                  </p>

                  <!-- Main Body -->
                  ${bodyHtml}

                  <!-- Primary CTA -->
                  ${ctaBlock}

                  <!-- Helper Text -->
                  ${helperBlock}
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td align="center" style="padding: 20px 36px 28px 36px; border-top: 1px solid #F3F4F6; background-color: #FAFAFA;">
                  <p style="margin: 0 0 6px 0; font-size: 12px; line-height: 1.5; color: #9CA3AF;">
                    ${footerNote}
                  </p>
                  <p style="margin: 0; font-size: 12px; font-weight: 600; color: #6B7280;">
                    © ${new Date().getFullYear()} Quibble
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
}

export async function sendOTPEmail(email: string, otp: string, username: string) {
  try {
    const safeUsername = escapeHtml(username);
    const digits = otp.slice(0, 6).split("");
    const digitCells = digits
      .map(
        (digit) => `
          <td align="center" style="padding: 0 4px;">
            <div style="width: 46px; height: 54px; line-height: 54px; background-color: #F3F4F6; border: 1.5px solid #E5E7EB; border-radius: 12px; font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; font-size: 22px; font-weight: 700; color: #111827; text-align: center;">
              ${escapeHtml(digit)}
            </div>
          </td>
        `
      )
      .join("");

    const otpGridHtml = `
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 28px auto 8px auto;">
        <tr>
          ${digitCells}
        </tr>
      </table>
    `;

    await sendBrevoEmail({
      toEmail: email,
      toName: username,
      subject: "Verify your email - Quibble",
      htmlContent: renderEmailLayout({
        pageTitle: "Verify Your Email Address",
        iconHtml: ENVELOPE_ICON_HTML,
        badgeTag: "••••••",
        heading: "Verify Your Email Address",
        intro: `Hi <strong>${safeUsername}</strong>, welcome to Quibble! Enter this 6-digit verification code to confirm your email address.`,
        bodyHtml: otpGridHtml,
        ctaLabel: "Verify Email",
        ctaUrl: `${env.FRONTEND_URL}/verify-email`,
        helperText: "This code expires in <strong>10 minutes</strong>. Never share it with anyone.",
        footerNote: "If you didn't create a Quibble account, you can safely ignore this email.",
      }),
    });

    logger.info(`OTP email sent successfully to ${email}`);
    return { success: true };
  } catch (error) {
    logger.error({ err: error }, "Error sending OTP email");
    return { success: false, error: "Failed to send verification email" };
  }
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function sendPasswordResetEmail(email: string, token: string, username: string) {
  try {
    const safeUsername = escapeHtml(username);
    const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${token}`;

    const fallbackLinkHtml = `
      <div style="margin: 26px auto 0 auto; padding: 14px 16px; background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 12px; text-align: left; max-width: 400px;">
        <p style="margin: 0 0 6px 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #9CA3AF;">
          Or copy this link
        </p>
        <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #4B5563; word-break: break-all;">
          <a href="${resetUrl}" style="color: #D97706; text-decoration: none;">${escapeHtml(resetUrl)}</a>
        </p>
      </div>
    `;

    await sendBrevoEmail({
      toEmail: email,
      toName: username,
      subject: "Reset your password - Quibble",
      htmlContent: renderEmailLayout({
        pageTitle: "Reset Your Password",
        iconHtml: LOCK_ICON_HTML,
        badgeTag: "PASSWORD RESET",
        heading: "Reset Your Password",
        intro: `Hi <strong>${safeUsername}</strong>, we received a request to reset your Quibble password. Click the button below to choose a new one.`,
        ctaLabel: "Reset Password",
        ctaUrl: resetUrl,
        bodyHtml: fallbackLinkHtml,
        helperText: "This reset link expires in <strong>1 hour</strong>.",
        footerNote: "If you didn't request a password reset, you can safely ignore this email—your account is secure.",
      }),
    });

    logger.info(`Password reset email sent successfully to ${email}`);
    return { success: true };
  } catch (error) {
    logger.error({ err: error }, "Error sending password reset email");
    return { success: false, error: "Failed to send password reset email" };
  }
}

