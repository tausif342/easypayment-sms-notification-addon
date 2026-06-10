/**
 * @easypayment/sms-notification
 * TypeScript interfaces for the SMS Notification package
 */

export type GatewayType = 'twilio' | 'msg91' | 'bulksmsbd';

export interface SMSConfig {
  /** SMS gateway provider */
  gateway: GatewayType;
  /** Twilio configuration (required if gateway is 'twilio') */
  twilio?: TwilioConfig;
  /** MSG91 configuration (required if gateway is 'msg91') */
  msg91?: MSG91Config;
  /** BulkSMSBD configuration (required if gateway is 'bulksmsbd') */
  bulksmsbd?: BulkSMSBDConfig;
  /** Default sender ID / from number */
  from: string;
  /** Maximum retry attempts (default: 3) */
  maxRetries?: number;
  /** Retry delay in milliseconds (default: 1000) */
  retryDelay?: number;
  /** Whether to enable debug logging (default: false) */
  debug?: boolean;
}

export interface TwilioConfig {
  /** Twilio Account SID */
  accountSid: string;
  /** Twilio Auth Token */
  authToken: string;
  /** Twilio phone number (E.164 format) */
  phoneNumber: string;
  /** Messaging Service SID (alternative to phoneNumber) */
  messagingServiceSid?: string;
}

export interface MSG91Config {
  /** MSG91 Authentication Key */
  authKey: string;
  /** MSG91 Sender ID */
  senderId: string;
  /** MSG91 Route: 1 for promotional, 4 for transactional (default: 4) */
  route?: number;
  /** Country code (default: 91 for India, 880 for Bangladesh) */
  countryCode?: string;
  /** Template ID for OTP flow */
  otpTemplateId?: string;
}

export interface BulkSMSBDConfig {
  /** BulkSMSBD API Key */
  apiKey: string;
  /** BulkSMSBD Sender ID */
  senderId?: string;
  /** BulkSMSBD API base URL (default: 'https://bulksmsbd.net/api') */
  apiUrl?: string;
}

export interface SMSResult {
  /** Whether the SMS was sent successfully */
  success: boolean;
  /** Message ID from the gateway */
  messageId?: string;
  /** Error message if failed */
  error?: string;
  /** Number of retry attempts made */
  retryCount?: number;
  /** Gateway that processed the SMS */
  gateway: GatewayType;
  /** Cost of the SMS (if available) */
  cost?: number;
}

export interface PaymentSMSData {
  /** Transaction ID from Easy Payment */
  transactionId: string;
  /** Payment amount */
  amount: number;
  /** Currency code */
  currency: string;
  /** Customer phone number (E.164 format for Twilio, local for others) */
  customerPhone: string;
  /** Customer name */
  customerName?: string;
  /** Payment method used */
  paymentMethod?: string;
  /** Payment date/time */
  paymentDate?: string;
  /** Order or invoice number */
  orderId?: string;
  /** Merchant/business name */
  merchantName?: string;
  /** Failure reason (for failure SMS) */
  failureReason?: string;
  /** Refund amount (for refund SMS) */
  refundAmount?: number;
  /** OTP code (for OTP SMS) */
  otpCode?: string;
  /** OTP expiry in minutes */
  otpExpiryMinutes?: number;
  /** Support phone number */
  supportPhone?: string;
  /** Short URL for payment link */
  paymentUrl?: string;
}

export interface SMSMessage {
  /** Recipient phone number */
  to: string;
  /** SMS body text */
  body: string;
  /** Sender ID or phone number */
  from?: string;
  /** Whether this is a Unicode message (for Bengali/Hindi) */
  unicode?: boolean;
}
