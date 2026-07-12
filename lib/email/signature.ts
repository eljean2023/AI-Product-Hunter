import { APP_URL, BRAND_NAME, PRODUCT_NAME } from "../constants";

// Text/CSS signature, not an image — embedded images are blocked by default in most email
// clients (Outlook, Gmail) and there's no publicly hosted logo URL to reference yet. Pure
// string module (no server-only imports) so it can be shared by both server code
// (lib/notifications/send.ts, the marketing send action) and client code (the preview modal).
export const EMAIL_SIGNATURE_HTML = `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;border-top:1px solid #e2e8f0;">
    <tr>
      <td style="padding-top:16px;vertical-align:middle;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="vertical-align:middle;padding-right:12px;">
              <div style="width:36px;height:36px;border-radius:9px;background:linear-gradient(135deg,#10b981,#0d9488);color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:16px;line-height:36px;text-align:center;">S</div>
            </td>
            <td style="vertical-align:middle;font-family:Arial,Helvetica,sans-serif;">
              <p style="margin:0;font-size:14px;font-weight:700;color:#0f172a;">${BRAND_NAME} Team</p>
              <p style="margin:0;font-size:13px;color:#475569;">${PRODUCT_NAME}</p>
              <p style="margin:2px 0 0;font-size:13px;">
                <a href="${APP_URL}" style="color:#10b981;text-decoration:none;">${APP_URL}</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
`;

// Single reusable wrapper for every outgoing email — used by the Marketing Center bulk
// sender, its preview modal, and all transactional emails in lib/notifications/send.ts —
// so branding stays byte-for-byte consistent and preview always matches what actually sends.
export function wrapEmailBody(bodyHtml: string): string {
  return `<div style="max-width:600px;margin:0 auto;padding:24px;font-family:Arial,Helvetica,sans-serif;color:#1e293b;font-size:15px;line-height:1.6;">${bodyHtml}${EMAIL_SIGNATURE_HTML}</div>`;
}

// Every caller that interpolates a user-supplied value (lead name/email/niche, company name,
// an admin's own broadcast message, ...) into one of the HTML strings above must escape it
// with this first — none of that content is trusted, and some of it (public lead-intake
// fields) is reachable by anyone on the internet with no login at all.
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
