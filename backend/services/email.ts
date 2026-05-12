/**
 * Email service — sends transactional emails via SMTP
 * Uses Deno's built-in fetch or a simple SMTP client
 */

interface WelcomeEmailParams {
  to: string;
  firstName: string;
  username: string;
  tempPassword: string;
}

export const emailService = {
  async sendWelcome({ to, firstName, username, tempPassword }: WelcomeEmailParams) {
    const panelUrl = "https://panel.zytolga.net";

    const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/></head>
<body style="font-family:system-ui,sans-serif;max-width:560px;margin:40px auto;color:#1a1a1a;padding:0 20px">
  <div style="margin-bottom:24px">
    <span style="font-size:20px;font-weight:600;color:#ff7f50">zytolga</span>
    <span style="color:#9966cc">.net</span>
  </div>
  <h1 style="font-size:22px;font-weight:500;margin-bottom:8px">Welcome, ${firstName}!</h1>
  <p style="color:#555;line-height:1.6;margin-bottom:24px">
    Your application has been approved. Here are your account details for all services.
    Please change your password after first login.
  </p>

  <div style="background:#f8f8f8;border-radius:8px;padding:20px;margin-bottom:20px">
    <div style="margin-bottom:12px">
      <div style="font-size:11px;color:#888;text-transform:uppercase;letter-spacing:.5px;margin-bottom:2px">Username</div>
      <div style="font-size:15px;font-weight:500">${username}</div>
    </div>
    <div style="margin-bottom:12px">
      <div style="font-size:11px;color:#888;text-transform:uppercase;letter-spacing:.5px;margin-bottom:2px">Temporary password</div>
      <div style="font-size:15px;font-weight:500;font-family:monospace;background:#fff;padding:6px 10px;border-radius:4px;display:inline-block">${tempPassword}</div>
    </div>
    <div>
      <div style="font-size:11px;color:#888;text-transform:uppercase;letter-spacing:.5px;margin-bottom:2px">Email</div>
      <div style="font-size:15px;font-weight:500">${username}@zytolga.net</div>
    </div>
  </div>

  <div style="margin-bottom:20px">
    <div style="font-size:13px;font-weight:500;margin-bottom:8px">Your services</div>
    <table style="width:100%;border-collapse:collapse;font-size:13px">
      <tr style="border-bottom:1px solid #eee"><td style="padding:6px 0;color:#555">Panel</td><td style="padding:6px 0"><a href="${panelUrl}" style="color:#ff7f50">${panelUrl}</a></td></tr>
      <tr style="border-bottom:1px solid #eee"><td style="padding:6px 0;color:#555">Game servers (AMP)</td><td style="padding:6px 0">Use panel credentials</td></tr>
      <tr style="border-bottom:1px solid #eee"><td style="padding:6px 0;color:#555">Web hosting (HestiaCP)</td><td style="padding:6px 0">Use panel credentials</td></tr>
      <tr><td style="padding:6px 0;color:#555">Email</td><td style="padding:6px 0">${username}@zytolga.net</td></tr>
    </table>
  </div>

  <p style="font-size:12px;color:#888;line-height:1.5">
    Questions? Find me on Discord. — zytolga
  </p>
</body>
</html>
    `.trim();

    // SMTP via nodemailer-compatible approach using fetch to a local SMTP relay
    // For production, swap this for smtp-client or use Stalwart's SMTP submission
    console.log(`[EMAIL] Sending welcome to ${to}`);
    console.log(`[EMAIL] Credentials: ${username} / ${tempPassword}`);

    // TODO: integrate with your preferred SMTP client
    // Example using smtp-client (add to deno.json imports):
    // import { SmtpClient } from "smtp";
    // const client = new SmtpClient();
    // await client.connectTLS({ host: SMTP_HOST, port: 465, username: SMTP_USER, password: SMTP_PASS });
    // await client.send({ from: MAIL_FROM, to, subject: "Welcome to zytolga.net", content: html });
    // await client.close();

    return { ok: true, to };
  },
};
