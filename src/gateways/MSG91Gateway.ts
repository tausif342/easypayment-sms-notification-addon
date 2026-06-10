/**
 * @easypayment/sms-notification
 * MSG91 SMS Gateway implementation (for Bangladesh/India)
 */

import type { MSG91Config, SMSMessage, SMSResult } from '../types';
import type { IGateway } from './IGateway';

export class MSG91Gateway implements IGateway {
  readonly type = 'msg91' as const;
  private config: MSG91Config;
  private debug: boolean;
  private baseUrl = 'https://api.msg91.com/api/v5';

  constructor(config: MSG91Config, debug: boolean = false) {
    this.config = config;
    this.debug = debug;
  }

  async send(message: SMSMessage): Promise<SMSResult> {
    try {
      const from = message.from || this.config.senderId;
      const route = this.config.route || 4;
      const countryCode = this.config.countryCode || '880';

      // Build request body
      const body: Record<string, unknown> = {
        sender: from,
        route: route.toString(),
        country: countryCode,
        sms: [{
          message: message.body,
          to: [message.to.replace(/^\+?880/, '').replace(/^\+?91/, '')],
        }],
      };

      // Use unicode flag for non-ASCII content
      if (message.unicode) {
        body.unicode = 1;
      }

      const response = await fetch(`${this.baseUrl}/flow/`, {
        method: 'POST',
        headers: {
          'authkey': this.config.authKey,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json() as Record<string, unknown>;

      if (this.debug) {
        console.log('[MSG91] Response:', JSON.stringify(data));
      }

      if (data.type === 'success' || response.ok) {
        return {
          success: true,
          messageId: data.message_id as string || String(data.request_id || ''),
          gateway: this.type,
        };
      }

      return {
        success: false,
        error: (data.message as string) || `MSG91 error: ${response.status}`,
        gateway: this.type,
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (this.debug) {
        console.error('[MSG91] SMS failed:', msg);
      }
      return {
        success: false,
        error: msg,
        gateway: this.type,
      };
    }
  }

  /**
   * Send OTP via MSG91 OTP flow
   */
  async sendOTP(phone: string, otp: string, templateId?: string): Promise<SMSResult> {
    try {
      const templateIdToUse = templateId || this.config.otpTemplateId;

      if (!templateIdToUse) {
        throw new Error('OTP template ID is required for MSG91 OTP flow. Set msg91.otpTemplateId in config.');
      }

      const response = await fetch(`${this.baseUrl}/otp`, {
        method: 'POST',
        headers: {
          'authkey': this.config.authKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          template_id: templateIdToUse,
          mobile: phone,
          otp: otp,
          invisible: 0,
        }),
      });

      const data = await response.json() as Record<string, unknown>;

      if (data.type === 'success' || response.ok) {
        return {
          success: true,
          messageId: String(data.request_id || ''),
          gateway: this.type,
        };
      }

      return {
        success: false,
        error: (data.message as string) || 'MSG91 OTP failed',
        gateway: this.type,
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      return {
        success: false,
        error: msg,
        gateway: this.type,
      };
    }
  }

  /**
   * Verify OTP via MSG91
   */
  async verifyOTP(phone: string, otp: string): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.baseUrl}/otp/verify?mobile=${encodeURIComponent(phone)}&otp=${encodeURIComponent(otp)}`,
        {
          method: 'GET',
          headers: {
            'authkey': this.config.authKey,
          },
        }
      );

      const data = await response.json() as Record<string, unknown>;
      return data.type === 'success';
    } catch {
      return false;
    }
  }

  async verifyConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/balance?route=${this.config.route || 4}&country=${this.config.countryCode || '880'}`, {
        method: 'GET',
        headers: {
          'authkey': this.config.authKey,
        },
      });

      if (response.ok) {
        if (this.debug) {
          const data = await response.json();
          console.log('[MSG91] Balance:', JSON.stringify(data));
        }
        return true;
      }
      throw new Error(`MSG91 verification failed: ${response.status}`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      throw new Error(`MSG91 connection failed: ${msg}`);
    }
  }

  getDefaultFrom(): string {
    return this.config.senderId;
  }
}
