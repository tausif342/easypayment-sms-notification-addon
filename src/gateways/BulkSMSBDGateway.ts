/**
 * @easypayment/sms-notification
 * BulkSMSBD Gateway implementation (for Bangladesh)
 */

import type { BulkSMSBDConfig, SMSMessage, SMSResult } from '../types';
import type { IGateway } from './IGateway';

export class BulkSMSBDGateway implements IGateway {
  readonly type = 'bulksmsbd' as const;
  private config: BulkSMSBDConfig;
  private debug: boolean;
  private apiUrl: string;

  constructor(config: BulkSMSBDConfig, debug: boolean = false) {
    this.config = config;
    this.debug = debug;
    this.apiUrl = config.apiUrl || 'https://bulksmsbd.net/api';
  }

  async send(message: SMSMessage): Promise<SMSResult> {
    try {
      const from = message.from || this.config.senderId || 'EasyPay';

      // Build request params
      const params = new URLSearchParams({
        api_key: this.config.apiKey,
        senderid: from,
        number: message.to,
        message: message.body,
      });

      // Add unicode flag for Bengali/Hindi content
      if (message.unicode) {
        params.append('unicode', '1');
      }

      const response = await fetch(`${this.apiUrl}/smsapi`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });

      const responseText = await response.text();

      if (this.debug) {
        console.log('[BulkSMSBD] Response:', responseText);
      }

      // BulkSMSBD returns response codes
      // Success: returns message ID or "SMS Sent Successfully"
      // Error codes: 1001=Invalid API key, 1002=Invalid number, etc.
      if (responseText.includes('SMS Sent') || response.ok) {
        return {
          success: true,
          messageId: responseText.trim(),
          gateway: this.type,
        };
      }

      // Parse error codes
      const errorMessages: Record<string, string> = {
        '1001': 'Invalid API key',
        '1002': 'Invalid number format',
        '1003': 'Insufficient balance',
        '1004': 'Invalid sender ID',
        '1005': 'Message body is empty',
        '1006': 'Invalid message encoding',
        '1007': 'SMS scheduling error',
        '1008': 'Rate limit exceeded',
        '1009': 'Number is in DND list',
        '1010': 'Campaign limit exceeded',
      };

      const errorCode = responseText.trim();
      const errorMessage = errorMessages[errorCode] || `BulkSMSBD error: ${errorCode}`;

      return {
        success: false,
        error: errorMessage,
        gateway: this.type,
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (this.debug) {
        console.error('[BulkSMSBD] SMS failed:', msg);
      }
      return {
        success: false,
        error: msg,
        gateway: this.type,
      };
    }
  }

  /**
   * Get account balance
   */
  async getBalance(): Promise<number> {
    try {
      const response = await fetch(
        `${this.apiUrl}/getbalance?api_key=${this.config.apiKey}`
      );
      const text = await response.text();
      // Response format: "Balance: 500.00" or just the number
      const match = text.match(/[\d.]+/);
      return match ? parseFloat(match[0]) : 0;
    } catch {
      return 0;
    }
  }

  /**
   * Check number status (active, inactive, DND)
   */
  async checkNumber(phone: string): Promise<{ status: string; operator?: string }> {
    try {
      const response = await fetch(
        `${this.apiUrl}/checknumber?api_key=${this.config.apiKey}&number=${phone}`
      );
      const data = await response.json() as Record<string, unknown>;
      return {
        status: (data.status as string) || 'unknown',
        operator: data.operator as string | undefined,
      };
    } catch {
      return { status: 'unknown' };
    }
  }

  async verifyConnection(): Promise<boolean> {
    try {
      const balance = await this.getBalance();
      if (this.debug) {
        console.log(`[BulkSMSBD] Balance: ${balance}`);
      }
      if (balance > 0) {
        return true;
      }
      // Balance of 0 might still mean valid connection
      // Try a simpler API check
      const response = await fetch(
        `${this.apiUrl}/getbalance?api_key=${this.config.apiKey}`
      );
      if (response.ok) return true;
      throw new Error('Invalid API key or connection failed');
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      throw new Error(`BulkSMSBD connection failed: ${msg}`);
    }
  }

  getDefaultFrom(): string {
    return this.config.senderId || 'EasyPay';
  }
}
