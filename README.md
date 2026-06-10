# @easypayment/sms-notification

> 📱 SMS notification package for [Easy Payment Gateway](https://easypayment.com) — Send payment SMS via Twilio, MSG91, and BulkSMSBD gateways with OTP support, Unicode/Bengali messaging, and retry logic.

[![npm version](https://img.shields.io/npm/v/@easypayment/sms-notification.svg)](https://www.npmjs.com/package/@easypayment/sms-notification)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Features

- 📱 **Multiple Gateways** — Twilio (global), MSG91 (India/Bangladesh), BulkSMSBD (Bangladesh)
- 🔐 **OTP Support** — Built-in OTP templates and MSG91 OTP verification flow
- 🌍 **Unicode SMS** — Send Bengali, Hindi, and other Unicode messages
- 🔄 **Retry Logic** — Automatic exponential backoff retry on transient failures
- 🏭 **Factory Pattern** — Easily switch between gateways via configuration
- 📝 **Pre-built Templates** — Success, failure, pending, refund, and OTP SMS templates
- 🔒 **TypeScript** — Full type safety with comprehensive interfaces
- 🎯 **Easy Payment Integration** — First-class support for Easy Payment webhooks

## Installation

```bash
npm install @easypayment/sms-notification
# or
yarn add @easypayment/sms-notification
# or
bun add @easypayment/sms-notification
```

## Quick Start

```typescript
import { SMSNotifier } from '@easypayment/sms-notification';

const notifier = new SMSNotifier({
  gateway: 'twilio',
  twilio: {
    accountSid: 'ACxxxxxxxxxxxxxxxxxx',
    authToken: 'your-auth-token',
    phoneNumber: '+1234567890',
  },
  from: '+1234567890',
});

// Send payment success SMS
await notifier.sendPaymentSuccess({
  transactionId: 'EP_TXN_001',
  amount: 1500.00,
  currency: 'BDT',
  customerPhone: '+8801712345678',
  paymentMethod: 'bKash',
  merchantName: 'My Store',
});
```

## Gateway Setup

### Twilio (Global)

Best for international SMS delivery. Supports 180+ countries.

1. Sign up at [twilio.com](https://www.twilio.com)
2. Get your Account SID and Auth Token from the dashboard
3. Purchase a phone number or use a Messaging Service

```typescript
const notifier = new SMSNotifier({
  gateway: 'twilio',
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID!,
    authToken: process.env.TWILIO_AUTH_TOKEN!,
    phoneNumber: '+1234567890',               // Your Twilio number
    // messagingServiceSid: 'MGxxxx',          // Or use Messaging Service
  },
  from: '+1234567890',
  maxRetries: 3,
  debug: true,
});
```

**Environment Variables:**
```bash
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890
```

> **Note:** Twilio requires phone numbers in **E.164 format** (e.g., `+8801712345678` for Bangladesh).

### MSG91 (India & Bangladesh)

Best for high-volume transactional SMS in South Asia. Supports OTP flow.

1. Sign up at [msg91.com](https://msg91.com)
2. Get your Auth Key from the dashboard
3. Register a Sender ID (6 characters, e.g., `EASYPAY`)
4. Create an OTP template for the OTP flow

```typescript
const notifier = new SMSNotifier({
  gateway: 'msg91',
  msg91: {
    authKey: process.env.MSG91_AUTH_KEY!,
    senderId: 'EASYPAY',
    route: 4,              // 4 = Transactional, 1 = Promotional
    countryCode: '880',    // 880 = Bangladesh, 91 = India
    otpTemplateId: 'your-template-id',  // For OTP flow
  },
  from: 'EASYPAY',
});
```

**MSG91 OTP Flow:**
```typescript
import { MSG91Gateway } from '@easypayment/sms-notification';

const gateway = notifier.getGateway() as MSG91Gateway;

// Send OTP using MSG91's built-in flow
await gateway.sendOTP('01712345678', '847291');

// Verify OTP
const isValid = await gateway.verifyOTP('01712345678', '847291');
```

### BulkSMSBD (Bangladesh)

Best for affordable SMS delivery within Bangladesh.

1. Sign up at [bulksmsbd.net](https://bulksmsbd.net)
2. Get your API Key from the dashboard
3. Register a Sender ID

```typescript
const notifier = new SMSNotifier({
  gateway: 'bulksmsbd',
  bulksmsbd: {
    apiKey: process.env.BULKSMSBD_API_KEY!,
    senderId: 'EasyPay',
  },
  from: 'EasyPay',
});
```

**BulkSMSBD Features:**
```typescript
import { BulkSMSBDGateway } from '@easypayment/sms-notification';

const gateway = notifier.getGateway() as BulkSMSBDGateway;

// Check account balance
const balance = await gateway.getBalance();
console.log(`Balance: ৳${balance}`);

// Check if a number is active
const status = await gateway.checkNumber('01712345678');
console.log(status); // { status: 'active', operator: 'Grameenphone' }
```

**Error Codes:**

| Code | Meaning |
|------|---------|
| 1001 | Invalid API key |
| 1002 | Invalid number format |
| 1003 | Insufficient balance |
| 1004 | Invalid sender ID |
| 1005 | Message body is empty |
| 1008 | Rate limit exceeded |
| 1009 | Number is in DND list |

## API Reference

### `SMSNotifier`

Main class for sending payment notification SMS.

#### Constructor

```typescript
new SMSNotifier(config: SMSConfig)
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `config.gateway` | `'twilio' \| 'msg91' \| 'bulksmsbd'` | SMS gateway provider |
| `config.twilio` | `TwilioConfig?` | Required if gateway is 'twilio' |
| `config.msg91` | `MSG91Config?` | Required if gateway is 'msg91' |
| `config.bulksmsbd` | `BulkSMSBDConfig?` | Required if gateway is 'bulksmsbd' |
| `config.from` | `string` | Default sender ID/number |
| `config.maxRetries` | `number?` | Max retry attempts (default: 3) |
| `config.retryDelay` | `number?` | Retry delay in ms (default: 1000) |
| `config.debug` | `boolean?` | Enable debug logging (default: false) |

#### Methods

##### `sendPaymentSuccess(data: PaymentSMSData): Promise<SMSResult>`

Send a payment success notification SMS.

```typescript
const result = await notifier.sendPaymentSuccess({
  transactionId: 'EP_TXN_001',
  amount: 2500.00,
  currency: 'BDT',
  customerPhone: '+8801712345678',
  customerName: 'Rahim Ahmed',
  paymentMethod: 'bKash',
  orderId: 'ORD-001',
  merchantName: 'My Store',
  supportPhone: '+8801234567890',
});
```

Output:
```
✅ Payment Successful!
Txn: EP_TXN_001
Amt: ৳2,500.00
Via: bKash
From: My Store
Order: ORD-001
Support: +8801234567890
```

##### `sendPaymentFailure(data: PaymentSMSData): Promise<SMSResult>`

Send a payment failure notification SMS.

```typescript
const result = await notifier.sendPaymentFailure({
  transactionId: 'EP_TXN_002',
  amount: 1500.00,
  currency: 'BDT',
  customerPhone: '+8801712345678',
  failureReason: 'Insufficient balance',
  paymentUrl: 'https://pay.easypayment.com/retry/EP_TXN_002',
});
```

##### `sendOTP(phone: string, otp: string, expiryMinutes?: number): Promise<SMSResult>`

Send an OTP verification code via SMS.

```typescript
const result = await notifier.sendOTP('+8801712345678', '847291', 5);
```

Output:
```
🔐 Your Easy Payment verification code is: 847291
Valid for 5 minutes. Do not share this code.
```

##### `sendCustomSMS(message: SMSMessage): Promise<SMSResult>`

Send a custom SMS with full control.

```typescript
const result = await notifier.sendCustomSMS({
  to: '+8801712345678',
  body: '🎉 Special offer! Get 20% off on your next payment.',
  from: '+1234567890',  // Override default sender
  unicode: true,        // Enable for Bengali/Hindi text
});
```

##### `sendFromTemplate(template: string, data: Record<string, string|number>, to: string): Promise<SMSResult>`

Send SMS using a custom template with `{{placeholder}}` syntax.

```typescript
const result = await notifier.sendFromTemplate(
  'Dear {{name}}, your order {{orderId}} of {{amount}} is confirmed!',
  { name: 'Rahim', orderId: 'ORD-001', amount: '৳1,500' },
  '+8801712345678'
);
```

##### `sendRefundNotification(data: PaymentSMSData): Promise<SMSResult>`

Send a refund notification SMS.

```typescript
const result = await notifier.sendRefundNotification({
  transactionId: 'EP_TXN_001',
  amount: 2500.00,
  currency: 'BDT',
  customerPhone: '+8801712345678',
  refundAmount: 2500.00,
});
```

##### `sendPaymentPending(data: PaymentSMSData): Promise<SMSResult>`

Send a payment pending notification SMS.

##### `verifyConnection(): Promise<boolean>`

Verify the SMS gateway connection and credentials.

```typescript
const isValid = await notifier.verifyConnection();
```

##### `getGateway(): IGateway`

Get the underlying gateway instance for provider-specific features.

## Unicode / Bengali SMS

Send SMS in Bengali, Hindi, or other non-Latin scripts:

```typescript
// Bengali SMS via BulkSMSBD
await notifier.sendCustomSMS({
  to: '01712345678',
  body: 'আপনার পেমেন্ট ৳১,৫০০.০০ সফল হয়েছে। ধন্যবাদ!',
  unicode: true,
});

// Hindi SMS via MSG91
await notifier.sendCustomSMS({
  to: '9876543210',
  body: 'आपका भुगतान ₹1,500.00 सफल रहा। धन्यवाद!',
  unicode: true,
});
```

> **Note:** Unicode SMS typically uses more credits (up to 2x) and has a shorter character limit (70 vs 160).

## OTP Flow with Easy Payment

Complete OTP verification flow:

```typescript
import { SMSNotifier } from '@easypayment/sms-notification';

const notifier = new SMSNotifier({
  gateway: 'msg91',
  msg91: {
    authKey: process.env.MSG91_AUTH_KEY!,
    senderId: 'EASYPAY',
    route: 4,
    countryCode: '880',
    otpTemplateId: process.env.OTP_TEMPLATE_ID!,
  },
  from: 'EASYPAY',
});

// Step 1: Generate OTP (server-side)
const otp = Math.floor(100000 + Math.random() * 900000).toString();

// Step 2: Send OTP via SMS
await notifier.sendOTP('+8801712345678', otp, 5);

// Step 3: User enters OTP on your app
// Step 4: Verify OTP (server-side)
// If using MSG91:
const gateway = notifier.getGateway() as MSG91Gateway;
const isValid = await gateway.verifyOTP('+8801712345678', userEnteredOTP);

if (isValid) {
  // Proceed with payment
  const response = await fetch('https://api.easypayment.com/api/pay/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.EASY_PAYMENT_API_KEY}`,
    },
    body: JSON.stringify({
      amount: 1500,
      currency: 'BDT',
      customer_phone: '+8801712345678',
      order_id: 'ORD-001',
    }),
  });
}
```

## Easy Payment Webhook Integration

```typescript
import { SMSNotifier } from '@easypayment/sms-notification';
import express from 'express';

const app = express();
app.use(express.json());

const notifier = new SMSNotifier({
  gateway: 'bulksmsbd',
  bulksmsbd: {
    apiKey: process.env.BULKSMSBD_API_KEY!,
    senderId: 'EasyPay',
  },
  from: 'EasyPay',
});

app.post('/webhook/easypayment', async (req, res) => {
  const { trxId, status, amount, currency, customer_phone } = req.body;

  // Verify payment with Easy Payment
  const verifyResponse = await fetch(
    `https://api.easypayment.com/api/pay/verify/${trxId}`,
    { headers: { Authorization: `Bearer ${process.env.API_KEY}` } }
  );
  const verification = await verifyResponse.json();

  const smsData = {
    transactionId: trxId,
    amount,
    currency,
    customerPhone: customer_phone,
  };

  switch (status) {
    case 'success':
      await notifier.sendPaymentSuccess(smsData);
      break;
    case 'failed':
      await notifier.sendPaymentFailure({ ...smsData, failureReason: verification.reason });
      break;
    case 'refunded':
      await notifier.sendRefundNotification({ ...smsData, refundAmount: amount });
      break;
  }

  res.json({ received: true });
});
```

## Template Customization

### Built-in Templates

| Template | Method | Output Example |
|----------|--------|---------------|
| `success` | `sendPaymentSuccess()` | ✅ Payment Successful! Txn: EP_001, Amt: ৳1,500.00 |
| `failure` | `sendPaymentFailure()` | ❌ Payment Failed! Txn: EP_002, Reason: Insufficient balance |
| `pending` | `sendPaymentPending()` | ⏳ Payment Pending, Txn: EP_003 |
| `refund` | `sendRefundNotification()` | ↩️ Refund Processed, Txn: EP_001, Refund: ৳1,500.00 |
| `otp` | `sendOTP()` | 🔐 Your verification code is: 847291 |
| `custom` | `sendFromTemplate()` | Use `{{placeholder}}` syntax |

### Custom Templates

```typescript
await notifier.sendFromTemplate(
  'Dear {{name}}, payment of {{amount}} received for order {{orderId}}. Track: {{url}}',
  {
    name: 'Rahim',
    amount: '৳1,500.00',
    orderId: 'ORD-001',
    url: 'https://mystore.com/track/ORD-001',
  },
  '+8801712345678'
);
```

## Gateway Comparison

| Feature | Twilio | MSG91 | BulkSMSBD |
|---------|--------|-------|-----------|
| Coverage | 180+ countries | India, Bangladesh | Bangladesh |
| OTP Flow | ❌ (manual) | ✅ built-in | ❌ (manual) |
| Unicode | ✅ | ✅ | ✅ |
| Delivery Reports | ✅ | ✅ | ❌ |
| Phone Format | E.164 | Local | Local |
| Cost per SMS | ~$0.05-0.10 | ~৳0.5-1.0 | ~৳0.3-0.5 |
| Best For | International | South Asia | Bangladesh only |

## TypeScript Interfaces

```typescript
interface SMSConfig {
  gateway: 'twilio' | 'msg91' | 'bulksmsbd';
  twilio?: TwilioConfig;
  msg91?: MSG91Config;
  bulksmsbd?: BulkSMSBDConfig;
  from: string;
  maxRetries?: number;
  retryDelay?: number;
  debug?: boolean;
}

interface PaymentSMSData {
  transactionId: string;
  amount: number;
  currency: string;
  customerPhone: string;
  customerName?: string;
  paymentMethod?: string;
  paymentDate?: string;
  orderId?: string;
  merchantName?: string;
  failureReason?: string;
  refundAmount?: number;
  otpCode?: string;
  otpExpiryMinutes?: number;
  supportPhone?: string;
  paymentUrl?: string;
}

interface SMSResult {
  success: boolean;
  messageId?: string;
  error?: string;
  retryCount?: number;
  gateway: GatewayType;
  cost?: number;
}
```

## License

MIT © [Easy Payment](https://easypayment.com)
