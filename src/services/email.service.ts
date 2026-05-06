import nodemailer from 'nodemailer';
import { env } from '../config/env';

class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  private async getTransporter() {
    if (this.transporter) return this.transporter;

    if (env.SMTP_HOST && env.SMTP_USER) {
      const isGmail = env.SMTP_HOST.includes('gmail.com');
      if (isGmail) {
        this.transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: env.SMTP_USER,
            pass: env.SMTP_PASS,
          },
          tls: {
            rejectUnauthorized: false
          }
        });
      } else {
        this.transporter = nodemailer.createTransport({
          host: env.SMTP_HOST,
          port: env.SMTP_PORT || 587,
          secure: env.SMTP_PORT === 465,
          auth: {
            user: env.SMTP_USER,
            pass: env.SMTP_PASS,
          },
          connectionTimeout: 15000,
          greetingTimeout: 15000,
          socketTimeout: 15000
        });
      }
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
      from: `"AMJ Star Dukandar" <${env.SMTP_USER}>`,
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
      from: `"Team AMJ" <${env.SMTP_USER}>`,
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
      from: `"Team AMJ Star" <${env.SMTP_USER}>`,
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
  async sendEmailUpdateVerification(to: string, token: string, ownerName: string) {
    const verificationUrl = `${env.FRONTEND_URL}/verify-supplier-email?token=${token}`;
    
    const mailOptions = {
      from: `"AMJ Star" <${env.SMTP_USER}>`,
      to,
      subject: 'Action Required: Verify your new email address',
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 16px; padding: 40px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 24px;">
            <h2 style="color: #0f172a; margin: 0;">Email Update Verification</h2>
          </div>
          <p>Hi ${ownerName},</p>
          <p>We received a request to change the email address associated with your AMJ Supplier account. To complete this update, please verify your new email address by clicking the button below:</p>
          
          <div style="text-align: center; margin: 32px 0;">
            <a href="${verificationUrl}" style="background-color: #0284c7; color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">Verify New Email Address</a>
          </div>
          
          <p style="font-size: 14px; color: #64748b;">This link will expire in 24 hours. If the button above doesn't work, copy and paste the following link into your browser:</p>
          <p style="font-size: 13px; word-break: break-all;"><a href="${verificationUrl}" style="color: #0284c7;">${verificationUrl}</a></p>
          
          <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 32px 0;" />
          
          <p style="font-size: 14px; color: #64748b;">If you did not request this change, please ignore this email or contact our security team immediately at <a href="mailto:support@amjstar.com" style="color: #0284c7; text-decoration: none;">support@amjstar.com</a>.</p>
          
          <div style="margin-top: 32px; color: #94a3b8; font-size: 12px; text-align: center;">
            <p style="margin: 0;">&copy; 2026 AMJ Star. All rights reserved.</p>
          </div>
        </div>
      `,
    };

    try {
      const transporter = await this.getTransporter();
      await transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending email update verification:', error);
      throw new Error('Failed to send verification email');
    }
  }

  async sendEmailUpdateConfirmation(oldEmail: string, newEmail: string, ownerName: string) {
    const mailOptions = {
      from: `"AMJ Star" <${env.SMTP_USER}>`,
      to: oldEmail,
      subject: 'Security Alert: Your AMJ Supplier email has been changed',
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 16px; padding: 40px; background-color: #ffffff;">
          <h2 style="color: #0f172a; margin-top: 0;">Security Update</h2>
          <p>Hi ${ownerName},</p>
          <p>This is a confirmation that the email address for your AMJ Supplier account has been successfully changed from <strong>${oldEmail}</strong> to <strong>${newEmail}</strong>.</p>
          
          <div style="background-color: #f8fafc; border-radius: 12px; padding: 20px; margin: 24px 0;">
            <p style="margin: 0; font-size: 14px; color: #475569;"><strong>What does this mean?</strong></p>
            <p style="margin: 8px 0 0; font-size: 14px; color: #64748b;">You will now need to use your new email address (${newEmail}) for all future account communications and identity verifications.</p>
          </div>
          
          <p>If you made this change, no further action is required.</p>
          
          <p style="font-weight: 600; color: #e11d48;">If you did NOT make this change, please contact our support team immediately to secure your account.</p>
          
          <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 24px;">
            <p style="margin: 0; font-size: 14px;">Best regards,</p>
            <p style="margin: 4px 0 0; font-weight: bold; color: #0f172a;">AMJ Star Security Team</p>
            <p style="margin: 8px 0 0; font-size: 13px; color: #64748b;">
              Support: <a href="mailto:support@amjstar.com" style="color: #0284c7; text-decoration: none;">support@amjstar.com</a>
            </p>
          </div>
        </div>
      `,
    };

    try {
      const transporter = await this.getTransporter();
      await transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending email update confirmation:', error);
    }
  }

  async sendOtpEmail(to: string, otp: string) {
    const mailOptions = {
      from: `"AMJ Star Wholesale" <${env.SMTP_USER}>`,
      to,
      subject: `Your OTP for AMJ Star Wholesale: ${otp}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 12px; padding: 40px; background-color: #ffffff;">
          <h2 style="color: #0f172a; margin-top: 0; text-align: center;">Identity Verification</h2>
          <p style="text-align: center; font-size: 18px;">Please use the following One-Time Password (OTP) to complete your login:</p>
          
          <div style="text-align: center; margin: 40px 0;">
            <span style="font-size: 42px; font-weight: 800; letter-spacing: 0.2em; color: #e65c00; background: #fff7ed; padding: 12px 32px; border-radius: 12px; border: 2px dashed #fdba74;">${otp}</span>
          </div>
          
          <p style="text-align: center; color: #64748b; font-size: 14px;">This OTP is valid for <strong>5 minutes</strong> and can only be used once.</p>
          
          <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px; text-align: center;">
            <p style="margin: 0; font-size: 14px; color: #64748b;">If you did not request this OTP, please ignore this email.</p>
            <p style="margin: 8px 0 0; font-weight: bold; color: #0f172a;">Team AMJ Star</p>
          </div>
        </div>
      `,
    };

    try {
      const transporter = await this.getTransporter();
      await transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending OTP email:', error);
      throw new Error('Failed to send OTP to your email');
    }
  }
}

export const emailService = new EmailService();
