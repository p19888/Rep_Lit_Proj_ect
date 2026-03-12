import nodemailer from "nodemailer";

const smtpPort = parseInt(process.env.SMTP_PORT || "587");

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: smtpPort,
      secure: smtpPort === 465,
      requireTLS: smtpPort === 587,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: {
        minVersion: "TLSv1.2",
      },
    })
  : null;

export async function sendDeductionNotification(
  employeeEmail: string,
  employeeName: string,
  deductionAmount: number,
  totalDeducted: number,
  remainingExcess: number
): Promise<boolean> {
  if (!transporter) {
    console.log(
      `[EMAIL] SMTP not configured. Would notify ${employeeName} (${employeeEmail}): Salary deduction recorded.`
    );
    return false;
  }

  const formatSLL = (cents: number) =>
    new Intl.NumberFormat("en-SL", {
      style: "currency",
      currency: "SLE",
      currencyDisplay: "code",
    })
      .format(cents / 100)
      .replace("SLE", "SLL");

  const ccRecipients = [
    "dajebeh@securiport.com",
    "dscott@securiport.com",
    "Byusuff@securiport.com",
    "ifatorma@securiport.com",
  ];

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || "noreply@securiport.sl",
      to: employeeEmail,
      cc: ccRecipients,
      subject: "Salary Deduction Notification - Securiport (SL)",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #0a3d62;">Securiport (Sierra Leone)</h2>
          <h3 style="color: #c0392b;">Salary Deduction Notification</h3>
          <p>Dear <strong>${employeeName}</strong>,</p>
          <p>This is to inform you that a salary deduction has been recorded against your account in relation to your medical excess balance.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr style="background: #f8f9fa;">
              <td style="padding: 10px; border: 1px solid #dee2e6;"><strong>Deduction This Month</strong></td>
              <td style="padding: 10px; border: 1px solid #dee2e6; color: #c0392b; font-weight: bold;">${formatSLL(deductionAmount)}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #dee2e6;"><strong>Total Deducted to Date</strong></td>
              <td style="padding: 10px; border: 1px solid #dee2e6;">${formatSLL(totalDeducted)}</td>
            </tr>
            <tr style="background: #fff3cd;">
              <td style="padding: 10px; border: 1px solid #dee2e6;"><strong>Remaining Excess Balance</strong></td>
              <td style="padding: 10px; border: 1px solid #dee2e6; color: #c0392b; font-weight: bold;">${remainingExcess > 0 ? formatSLL(remainingExcess) : "SLL 0.00 (Cleared)"}</td>
            </tr>
          </table>
          ${remainingExcess > 0
            ? `<p style="color: #c0392b; font-weight: bold;">You still have an outstanding medical excess balance. Deductions will continue until this balance is fully cleared.</p>`
            : `<p style="color: #27ae60; font-weight: bold;">Your medical excess balance has been fully cleared. No further deductions will be made at this time.</p>`
          }
          <p>If you have any questions, please contact the Finance Department.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #999;">
            This is an automated notification from the Securiport Medical Portal. Please do not reply to this email.
          </p>
        </div>
      `,
    });
    console.log(`[EMAIL] Deduction notification sent to ${employeeEmail}, CC: ${ccRecipients.join(", ")}`);
    return true;
  } catch (error) {
    console.error(`[EMAIL] Failed to send deduction notification to ${employeeEmail}:`, error);
    return false;
  }
}

export async function sendThresholdNotification(
  employeeEmail: string,
  employeeName: string,
  threshold: number,
  totalSpent: number
): Promise<boolean> {
  if (!transporter) {
    console.log(
      `[EMAIL] SMTP not configured. Would notify ${employeeName} (${employeeEmail}): Medical threshold reached.`
    );
    return false;
  }

  const formatSLL = (cents: number) =>
    new Intl.NumberFormat("en-SL", {
      style: "currency",
      currency: "SLE",
      currencyDisplay: "code",
    })
      .format(cents / 100)
      .replace("SLE", "SLL");

  const excessAmount = totalSpent - threshold;
  const ccRecipients = [
    "dajebeh@securiport.com",
    "dscott@securiport.com",
    "Byusuff@securiport.com",
    "ifatorma@securiport.com",
  ];

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || "noreply@securiport.sl",
      to: employeeEmail,
      cc: ccRecipients,
      subject: "Medical Threshold Notification - Securiport (SL)",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #0a3d62;">Securiport (Sierra Leone)</h2>
          <h3 style="color: #c0392b;">Medical Threshold Notification</h3>
          <p>Dear <strong>${employeeName}</strong>,</p>
          <p>This is to inform you that your medical spending has reached your allocated threshold.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr style="background: #f8f9fa;">
              <td style="padding: 10px; border: 1px solid #dee2e6;"><strong>Medical Threshold</strong></td>
              <td style="padding: 10px; border: 1px solid #dee2e6;">${formatSLL(threshold)}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #dee2e6;"><strong>Total Medical Spent</strong></td>
              <td style="padding: 10px; border: 1px solid #dee2e6;">${formatSLL(totalSpent)}</td>
            </tr>
            <tr style="background: #fff3cd;">
              <td style="padding: 10px; border: 1px solid #dee2e6;"><strong>Medical Excess</strong></td>
              <td style="padding: 10px; border: 1px solid #dee2e6; color: #c0392b; font-weight: bold;">${formatSLL(excessAmount)}</td>
            </tr>
          </table>
          <p style="color: #c0392b; font-weight: bold;">
            Please be advised that any further medical expenses beyond your threshold will result in a deduction from your salary.
          </p>
          <p>If you have any questions, please contact the Finance Department.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #999;">
            This is an automated notification from the Securiport Medical Portal. Please do not reply to this email.
          </p>
        </div>
      `,
    });
    console.log(`[EMAIL] Threshold notification sent to ${employeeEmail}, CC: ${ccRecipients.join(", ")}`);
    return true;
  } catch (error) {
    console.error(`[EMAIL] Failed to send notification to ${employeeEmail}:`, error);
    return false;
  }
}
