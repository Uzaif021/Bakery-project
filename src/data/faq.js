// Static FAQ content (not stored in localStorage).
export const faqEntries = [
  {
    id: 'faq-ordering',
    category: 'Ordering',
    question: 'How do I place an order at Sweet Crumbs Bakery?',
    answer:
      'Browse the shop or a category, add items to your cart, review your totals, then complete the checkout form. Your order is saved in this browser as a demo confirmation with a unique order ID.',
  },
  {
    id: 'faq-coupons',
    category: 'Ordering',
    question: 'How do coupon codes work?',
    answer:
      'Enter a code such as SWEET10 (10%), BAKERY15 (15%) or WELCOME5 (5%) in the cart. Only one coupon can be applied per order, and the discount is calculated from the merchandise subtotal. Disabled or expired coupons are rejected.',
  },
  {
    id: 'faq-delivery-charges',
    category: 'Delivery',
    question: 'How much is delivery?',
    answer:
      'Delivery is free when your merchandise subtotal reaches Rs. 3,000 or more (before any coupon discount). Below that, the delivery charge configured by the bakery applies — Rs. 250 by default.',
  },
  {
    id: 'faq-delivery-time',
    category: 'Delivery',
    question: 'Can I choose a delivery date and time?',
    answer:
      'Yes. At checkout you can pick today or any future date and one of six two-hour delivery slots. Orders placed today are prepared fresh for your chosen slot.',
  },
  {
    id: 'faq-customization',
    category: 'Customization',
    question: 'Can I customize a cake?',
    answer:
      'Birthday, wedding and chocolate cakes can be customized. Choose Small, Medium or Large (Medium adds Rs. 500 and Large adds Rs. 1,000), select a flavor and cream, and add a message of up to 80 characters plus special instructions.',
  },
  {
    id: 'faq-payments',
    category: 'Payments & Demo',
    question: 'Which payment methods can I use?',
    answer:
      'This is a frontend-only demonstration, so Cash on Delivery is the only usable option. Online Payment is shown as visible but disabled and never collects card, bank or wallet details. No real payment is processed.',
  },
  {
    id: 'faq-demo-limits',
    category: 'Payments & Demo',
    question: 'Is my order really sent to the bakery?',
    answer:
      'No. Sweet Crumbs Bakery is a demo application: products, accounts, orders and messages are stored only in your browser and nothing is transmitted to a real bakery.',
  },
  {
    id: 'faq-account',
    category: 'Account & Wishlist',
    question: 'Do I need an account to place an order?',
    answer:
      'No, guest checkout is available. Signed-in customers get their orders linked to My Orders and can save profile details, change their demo password and access their wishlist.',
  },
  {
    id: 'faq-wishlist',
    category: 'Account & Wishlist',
    question: 'How does the wishlist work?',
    answer:
      'Tap the heart on any product card, Quick View or product page to save it. The wishlist is kept in this browser, survives refresh, and lets you move any available item straight to your cart.',
  },
  {
    id: 'faq-cancel',
    category: 'Ordering',
    question: 'Can an order be changed after it is delivered or cancelled?',
    answer:
      'No. Delivered and Cancelled are terminal order statuses. The admin can move open orders between Pending, Confirmed, Preparing, Out for Delivery, Delivered and Cancelled, but terminal orders cannot be changed.',
  },
];

export default faqEntries;
