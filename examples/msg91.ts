/**
 * MSG91 usage example for @easypayment/sms-notification
 */

import { SMSNotifier, MSG91Gateway, type PaymentSMSData } from '../src';

async function main() {
  // Initialize SMS notifier with MSG91 (great for India & Bangladesh)
  const notifier = new SMSNotifier({
    gateway: 'msg91',
    msg91: {
      authKey: process.env.MSG91_AUTH_KEY || 'your-auth-key',
      senderId: process.env.MSG91_SENDER_ID || 'EASYPAY',
      route: 4, // 4 = Transactional, 1 = Promotional
      countryCode: '880', // 880 for Bangladesh, 91 for India
      otpTemplateId: process.env.MSG91_OTP_TEMPLATE_ID || 'your-otp-template-id',
    },
    from: 'EASYPAY',
    maxRetries: 3,
    debug: true,
  });

  try {
    // Verify connection
    const isValid = await notifier.verifyConnection();
    console.log('MSG91 Connection:', isValid ? '✅ Valid' : '❌ Invalid');

    // Send payment success SMS
    const paymentData: PaymentSMSData = {
      transactionId: 'EP_TXN_20240115_001',
      amount: 1500.00,
      currency: 'BDT',
      customerPhone: '01712345678', // Local format for MSG91
      customerName: 'Rahim Ahmed',
      paymentMethod: 'bKash',
      orderId: 'ORD-2024-001',
      merchantName: 'My Store',
    };

    const successResult = await notifier.sendPaymentSuccess(paymentData);
    console.log('Success SMS:', successResult.success ? '✅ Sent' : '❌ Failed');

    // Send OTP using MSG91's built-in OTP flow
    const gateway = notifier.getGateway() as MSG91Gateway;
    const otpResult = await gateway.sendOTP('01712345678', '847291');
    console.log('OTP via MSG91 flow:', otpResult.success ? '✅ Sent' : '❌ Failed');

    // Verify OTP
    const isVerified = await gateway.verifyOTP('01712345678', '847291');
    console.log('OTP Verification:', isVerified ? '✅ Verified' : '❌ Invalid');

    // Send Bengali SMS (unicode)
    const bengaliResult = await notifier.sendCustomSMS({
      to: '01712345678',
      body: 'আপনার পেমেন্ট ৳১,৫০০.০০ সফল হয়েছে। ধন্যবাদ!',
      unicode: true,
    });
    console.log('Bengali SMS:', bengaliResult.success ? '✅ Sent' : '❌ Failed');

  } catch (error) {
    console.error('Error:', error);
  }
}

main();
