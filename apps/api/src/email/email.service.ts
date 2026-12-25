import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter: Transporter | null;

  constructor(private readonly config: ConfigService) {
    const host = this.config.get<string>('SMTP_HOST');
    const port = this.config.get<number>('SMTP_PORT', 587);
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');
    const secure = this.config.get<string>('SMTP_SECURE', 'false') === 'true';
    this.transporter = host
      ? nodemailer.createTransport({
          host,
          port,
          secure,
          requireTLS: !secure,
          connectionTimeout: 10_000,
          greetingTimeout: 10_000,
          socketTimeout: 20_000,
          auth: user && pass ? { user, pass } : undefined,
        })
      : null;
  }

  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => {
      switch (char) {
        case '&': return '&amp;';
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '"': return '&quot;';
        case "'": return '&#39;';
        default: return char;
      }
    });
  }

  private async send(to: string, subject: string, text: string, html: string): Promise<void> {
    if (!this.transporter) {
      if (this.config.get<string>('NODE_ENV', 'development') === 'production') {
        this.logger.error('SMTP is not configured; refusing to discard a production security email.');
        throw new InternalServerErrorException('Email delivery is temporarily unavailable.');
      }
      this.logger.warn('[DEVELOPMENT EMAIL] ' + subject + ' to ' + to + '\n' + text);
      return;
    }

    try {
      await this.transporter.sendMail({
        from: this.config.get<string>('EMAIL_FROM', 'ApkayA Rewards <no-reply@example.com>'),
        to,
        subject,
        text,
        html,
      });
    } catch {
      this.logger.error('Outbound security email delivery failed.');
      throw new InternalServerErrorException('Email delivery is temporarily unavailable.');
    }
  }

  async sendVerification(email: string, displayName: string, url: string): Promise<void> {
    const name = this.escapeHtml(displayName);
    const safeUrl = this.escapeHtml(url);
    const subject = 'Verify your ApkayA Rewards email';
    const text = 'Hello ' + displayName + ',\n\nVerify your email address using this link. It expires in 24 hours:\n' + url + '\n\nIf you did not create this account, you can ignore this email.';
    const html = '<p>Hello ' + name + ',</p><p>Verify your email address using the link below. It expires in 24 hours.</p><p><a href="' + safeUrl + '">Verify email address</a></p><p>If you did not create this account, you can ignore this email.</p>';
    await this.send(email, subject, text, html);
  }

  async sendPasswordReset(email: string, displayName: string, url: string): Promise<void> {
    const name = this.escapeHtml(displayName);
    const safeUrl = this.escapeHtml(url);
    const subject = 'Reset your ApkayA Rewards password';
    const text = 'Hello ' + displayName + ',\n\nReset your password using this link. It expires in 60 minutes:\n' + url + '\n\nIf you did not request a reset, you can ignore this email.';
    const html = '<p>Hello ' + name + ',</p><p>Reset your password using the link below. It expires in 60 minutes.</p><p><a href="' + safeUrl + '">Reset password</a></p><p>If you did not request a reset, you can ignore this email.</p>';
    await this.send(email, subject, text, html);
  }
}
