import { STORE } from './store'

// Dost jo tay kare wahi likhna (sirf ye 4 numbers badalne hain)
const PROCESS_DAYS = '1-2'
const DELIVERY_DAYS = '4-7'
const RETURN_DAYS = 7
const REFUND_DAYS = '5-7'

const updated = 'December 2026'

export const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    updated,
    sections: [
      {
        heading: 'What we collect',
        body: [
          'When you create an account or place an order we collect your name, email, mobile number and delivery address, and we keep your order history.',
          'Your password is stored only in encrypted (hashed) form. We cannot read it.',
        ],
      },
      {
        heading: 'How we use it',
        body: [
          'We use your details only to process and deliver your orders, to contact you about them, and to give support.',
        ],
      },
      {
        heading: 'Payments',
        body: [
          'Online payments are handled by Razorpay. We never see or store your card, UPI or bank details.',
        ],
      },
      {
        heading: 'Sharing',
        body: [
          'We share your name, address and phone number only with delivery partners and our payment provider, and only to complete your order. We do not sell your data.',
        ],
      },
      {
        heading: 'Your browser',
        body: [
          'Your login and your cart are saved in your browser so that you stay signed in and do not lose your cart.',
        ],
      },
      {
        heading: 'Your choices',
        body: [
          `To correct or delete your data, write to us at ${STORE.email}.`,
        ],
      },
    ],
  },

  terms: {
    title: 'Terms and Conditions',
    updated,
    sections: [
      {
        heading: 'Using this website',
        body: [
          `By using ${STORE.name} you agree to these terms. Please give correct details when you sign up and order.`,
        ],
      },
      {
        heading: 'Prices and availability',
        body: [
          'All prices are in Indian Rupees (INR). Prices and stock can change without notice. Orders are accepted subject to availability.',
          'Product photos are for reference. Colours may look slightly different on your screen.',
        ],
      },
      {
        heading: 'Payments',
        body: [
          `You can pay online through Razorpay or choose Cash on Delivery. Cash on Delivery has an extra charge of ₹${STORE.codFee}.`,
        ],
      },
      {
        heading: 'Order cancellation by us',
        body: [
          'We may cancel an order if an item is out of stock or if there is a payment problem. If you have already paid, we refund the full amount.',
        ],
      },
      {
        heading: 'Governing law',
        body: ['These terms are governed by the laws of India.'],
      },
    ],
  },

  refund: {
    title: 'Cancellation and Refund Policy',
    updated,
    sections: [
      {
        heading: 'Cancelling an order',
        body: [
          'Cash on Delivery orders and online orders that are not yet paid can be cancelled from the My Orders page until we confirm them.',
          `If you have already paid online, or your order is confirmed, please contact us at ${STORE.phone} or ${STORE.email}. If the order has not been shipped, we cancel it and refund the full amount.`,
        ],
      },
      {
        heading: 'Returns',
        body: [
          `You can request a return within ${RETURN_DAYS} days of delivery. The item must be unused, unwashed and have its original tags.`,
          'If you receive a wrong or damaged item, contact us within 48 hours of delivery with photos so that we can replace it or refund you.',
        ],
      },
      {
        heading: 'Refunds',
        body: [
          `Approved refunds for online payments go back to the original payment method within ${REFUND_DAYS} working days.`,
          'For Cash on Delivery orders we refund by UPI or bank transfer after we receive and check the returned item.',
        ],
      },
    ],
  },

  shipping: {
    title: 'Shipping Policy',
    updated,
    sections: [
      {
        heading: 'Where we deliver',
        body: ['We deliver across India.'],
      },
      {
        heading: 'Processing and delivery time',
        body: [
          `Orders are packed within ${PROCESS_DAYS} working days. Delivery usually takes ${DELIVERY_DAYS} working days after dispatch, depending on your location.`,
        ],
      },
      {
        heading: 'Shipping charges',
        body: [
          `Shipping is free on orders of ₹${STORE.freeShippingAbove} and above. Below that, shipping is ₹${STORE.shippingFee}.`,
          `Cash on Delivery orders have an extra charge of ₹${STORE.codFee}.`,
        ],
      },
      {
        heading: 'Order status',
        body: [
          'You can follow your order on the My Orders page. For tracking details, contact us with your order number.',
        ],
      },
    ],
  },
}