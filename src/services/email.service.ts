import nodemailer from 'nodemailer';
import { env } from '../config/env';

class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  private async getTransporter() {
    if (this.transporter) return this.transporter;

    if (env.SMTP_HOST && env.SMTP_USER) {
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT || 587,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        },
      });
    } else {
      // Create a test account dynamically if no SMTP config is provided
      console.log('No SMTP config found. Creating Ethereal test account...');
      const testAccount = await nodemailer.createTestAccount();
      this.transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false, // true for 465, false for other ports
        auth: {
          user: testAccount.user, // generated ethereal user
          pass: testAccount.pass, // generated ethereal password
        },
      });
    }

    return this.transporter;
  }

  async sendVerificationEmail(to: string, token: string) {
    const verificationUrl = `${env.FRONTEND_URL}/verify-email?token=${token}`;
    
    const mailOptions = {
      from: '"AMJ Star Dukandar" <noreply@amjstar.com>',
      to,
      subject: 'Verify your Email Address',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Verify Your Email</h2>
          <p>Thank you for using AMJ Star Dukandar. Please verify your email address by clicking the button below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" style="background-color: #1a3c5e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">Verify Email</a>
          </div>
          <p>Or copy and paste this link in your browser:</p>
          <p><a href="${verificationUrl}">${verificationUrl}</a></p>
          <p>If you did not request this, please ignore this email.</p>
          <div style="margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px; color: #64748b; font-size: 12px;">
            <p>Need help? Contact us at <a href="mailto:support@amjstar.com">support@amjstar.com</a> or <a href="mailto:Info@amjstar.com">Info@amjstar.com</a></p>
          </div>
        </div>
      `,
    };

    try {
      const transporter = await this.getTransporter();
      const info = await transporter.sendMail(mailOptions);
      console.log('Verification email sent: %s', info.messageId);
      
      // Log ethereal preview URL
      const previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) {
        console.log('---------------------------------------------------------');
        console.log('✉️ Preview your email here: %s', previewUrl);
        console.log('---------------------------------------------------------');
      }
    } catch (error) {
      console.error('SMTP ERROR detail:', error);
      throw new Error('Failed to send verification email');
    }
  }

  async sendSupplierOnboardingEmail(to: string, ownerName: string) {
    const mailOptions = {
      from: '"Team AMJ" <noreply@amjstar.com>',
      to,
      subject: 'Welcome to AMJ! - Your Onboarding Application Received',
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.6;">
          <h2 style="color: #0f172a;">Hi there ${ownerName},</h2>
          
          <p>Welcome to AMJ!</p>
          
          <p>Thank you for taking the time to submit your supplier onboarding form. We’ve successfully received your details, and your application is now under initial review.</p>
          
          <p>At this stage, your onboarding is <strong>not yet complete</strong>. To ensure quality and trust across our marketplace, the next steps in our onboarding process include:</p>
          
          <ul style="list-style-type: disc; padding-left: 20px;">
            <li>A quick <strong>verification call</strong> from our team</li>
            <li>A <strong>physical visit</strong> to your business location</li>
          </ul>
          
          <p>These steps help us understand your operations better and maintain a reliable supplier network.</p>
          
          <p>Our team will reach out to you shortly to schedule the next steps. In the meantime, if you have any questions or need to update your information, feel free to reply to this email.</p>
          
          <p>We’re excited about the possibility of working together and bringing your products onto AMJ.</p>
          
          <p style="margin-top: 30px;">Warm regards,<br><strong>Team AMJ</strong></p>
          <div style="margin-top: 20px; border-top: 1px solid #e2e8f0; padding-top: 10px; color: #64748b; font-size: 12px;">
            <p>Support: <a href="mailto:support@amjstar.com">support@amjstar.com</a> | Info: <a href="mailto:Info@amjstar.com">Info@amjstar.com</a></p>
          </div>
        </div>
      `,
    };

    try {
      const transporter = await this.getTransporter();
      await transporter.sendMail(mailOptions);
      console.log('Supplier onboarding email sent to: %s', to);
    } catch (error) {
      console.error('Error sending onboarding email:', error);
      // Don't throw error here to avoid breaking the onboarding flow if email fails
    }
  }
  async sendResellerApprovalEmail(to: string, name: string) {
    const loginUrl = `https://spectacular-faloodeh-14ab7b.netlify.app/login`;
    
    const mailOptions = {
      from: '"Team AMJ Star" <noreply@amjstar.com>',
      to,
      subject: 'Welcome to AMJ Star — Your Reseller Application is Approved!',
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 12px; padding: 40px; background-color: #ffffff;">
          <h2 style="color: #0f172a; margin-top: 0;">Dear ${name},</h2>
          
          <p>We’re pleased to inform you that your reseller application has been successfully approved.</p>
          
          <p>Welcome to <strong>AMJ Star</strong> — your gateway to growing your business with trusted suppliers and high-quality products.</p>
          
          <p>You can now access your reseller dashboard and start exploring opportunities:</p>
          
          <ul style="list-style-type: disc; padding-left: 20px; color: #475569;">
            <li>Browse and list products from verified suppliers</li>
            <li>Manage leads and customer inquiries</li>
            <li>Track your performance and earnings</li>
          </ul>
          
          <div style="text-align: center; margin: 35px 0;">
            <p style="margin-bottom: 20px; font-weight: 600;">To get started, simply log in using your registered mobile number:</p>
            <a href="${loginUrl}" style="background-color: #0f172a; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">Login to Dashboard</a>
          </div>
          
          <p>If you need any assistance while getting started, our team is here to help.</p>
          
          <p>We’re excited to have you onboard and look forward to supporting your growth.</p>
          
          <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
            <p style="margin: 0;">Warm regards,</p>
            <p style="margin: 4px 0 0; font-weight: bold; color: #0f172a;">Team AMJ Star</p>
            <p style="margin: 4px 0 0; color: #64748b; font-size: 0.9rem;">support@amjstar.com | Info@amjstar.com</p>
          </div>
        </div>
      `,
    };

    try {
      const transporter = await this.getTransporter();
      await transporter.sendMail(mailOptions);
      console.log('Reseller approval email sent to: %s', to);
    } catch (error) {
      console.error('Error sending reseller approval email:', error);
    }
  }
}

export const emailService = new EmailService();
