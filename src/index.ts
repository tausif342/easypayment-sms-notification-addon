/**
 * @easypayment/sms-notification
 * Main entry point - exports all public APIs
 */

export { SMSNotifier } from './SMSNotifier';
export { GatewayFactory } from './gateways/GatewayFactory';
export { TwilioGateway } from './gateways/TwilioGateway';
export { MSG91Gateway } from './gateways/MSG91Gateway';
export { BulkSMSBDGateway } from './gateways/BulkSMSBDGateway';
export { templates } from './templates';
export type { IGateway } from './gateways/IGateway';
export type {
  SMSConfig,
  SMSResult,
  SMSMessage,
  PaymentSMSData,
  GatewayType,
  TwilioConfig,
  MSG91Config,
  BulkSMSBDConfig,
} from './types';
