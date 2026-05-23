// Email system using nodemailer
// For production: use Resend.com (free 3000 emails/month)

interface EmailOptions {
  to:      string;
  subject: string;
  html:    string;
}

// Simple email sender — replace with Resend/Nodemailer in production
export const sendEmail = async (opts: EmailOptions): Promise<void> => {
  // In development, just log
  if (process.env.NODE_ENV !== "production") {
    console.log(`📧 EMAIL (dev mode - not sent):`);
    console.log(`   To: ${opts.to}`);
    console.log(`   Subject: ${opts.subject}`);
    return;
  }

  // Production: Use Resend API
  if (process.env.RESEND_API_KEY) {
    await fetch("https://api.resend.com/emails", {
      method:  "POST",
      headers: {
        "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type":  "application/json",
      },
      body: JSON.stringify({
        from:    "EduCore <noreply@yourdomain.com>",
        to:      opts.to,
        subject: opts.subject,
        html:    opts.html,
      }),
    });
  }
};

export const sendWelcomeEmail = (name: string, email: string, role: string) =>
  sendEmail({
    to:      email,
    subject: "Welcome to EduCore! 🎓",
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#f8fafc;padding:40px 20px">
        <div style="background:#fff;border-radius:20px;padding:40px;box-shadow:0 4px 16px rgba(0,0,0,0.06)">
          <div style="text-align:center;margin-bottom:32px">
            <div style="width:60px;height:60px;border-radius:16px;background:linear-gradient(135deg,#6366f1,#8b5cf6);display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px">
              <span style="font-size:28px">⚡</span>
            </div>
            <h1 style="font-size:28px;font-weight:800;color:#1e293b;margin:0">Welcome to EduCore!</h1>
          </div>
          <p style="font-size:16px;color:#64748b;line-height:1.7">Hi <strong>${name}</strong>,</p>
          <p style="font-size:16px;color:#64748b;line-height:1.7">
            Welcome aboard! Your account has been created successfully as a <strong>${role}</strong>.
          </p>
          ${role === "institute_admin" ? `
          <div style="background:#eef2ff;border-radius:12px;padding:20px;margin:24px 0">
            <h3 style="color:#3730a3;margin:0 0 8px">Next Steps:</h3>
            <ol style="color:#4338ca;margin:0;padding-left:20px;line-height:2">
              <li>Complete your institute profile</li>
              <li>Create your first course</li>
              <li>Add teachers to your institute</li>
              <li>Share your institute page with students</li>
            </ol>
          </div>` : `
          <div style="background:#ecfdf5;border-radius:12px;padding:20px;margin:24px 0">
            <h3 style="color:#065f46;margin:0 0 8px">Get Started:</h3>
            <p style="color:#047857;margin:0">Browse thousands of courses from top institutes across India.</p>
          </div>`}
          <div style="text-align:center;margin-top:32px">
            <a href="${process.env.FRONTEND_URL}" style="background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:700;font-size:15px">
              Go to Dashboard →
            </a>
          </div>
        </div>
        <p style="text-align:center;font-size:12px;color:#94a3b8;margin-top:24px">EduCore · Made in India 🇮🇳</p>
      </div>
    `,
  });

export const sendEnrollmentEmail = (
  studentName: string, studentEmail: string, courseTitle: string, instituteName: string
) =>
  sendEmail({
    to:      studentEmail,
    subject: `You're enrolled in ${courseTitle}! 🎓`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#f8fafc;padding:40px 20px">
        <div style="background:#fff;border-radius:20px;padding:40px;box-shadow:0 4px 16px rgba(0,0,0,0.06)">
          <div style="text-align:center;margin-bottom:28px">
            <span style="font-size:56px">🎉</span>
            <h1 style="font-size:26px;font-weight:800;color:#1e293b;margin:16px 0 0">Enrollment Confirmed!</h1>
          </div>
          <p style="font-size:16px;color:#64748b">Hi <strong>${studentName}</strong>,</p>
          <p style="font-size:16px;color:#64748b;line-height:1.7">
            You have successfully enrolled in:
          </p>
          <div style="background:linear-gradient(135deg,#eef2ff,#f5f3ff);border-radius:16px;padding:24px;margin:20px 0;text-align:center">
            <h2 style="font-size:22px;font-weight:800;color:#3730a3;margin:0 0 8px">${courseTitle}</h2>
            <p style="font-size:14px;color:#6366f1;margin:0">by ${instituteName}</p>
          </div>
          <div style="text-align:center;margin-top:32px">
            <a href="${process.env.FRONTEND_URL}/learn" style="background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:700;font-size:15px">
              Start Learning →
            </a>
          </div>
        </div>
      </div>
    `,
  });