// ============================================================
//  A1 Sivakasi Crackers – all editable content lives here.
// ============================================================

export const VSL_VIDEO_ID = 'dQw4w9WgXcQ'; // TODO: replace with the real VSL YouTube video ID

export const TESTIMONIALS = ['MwDAaGwQbjA', 'IeiSCHADI6Q', '4V7ier4iHZQ']; // YouTube Shorts IDs

export const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=A1+Sivakasi+Crackers+Sivakasi+Sattur+Road'; // TODO: replace with exact pin

export const PHONES = [
  { display: '63823 13292', tel: '+916382313292' },
  { display: '98428 38679', tel: '+919842838679' },
];
export const WHATSAPP = { display: '6382313292', url: 'https://wa.me/916382313292?text=Hi%20A1%20Sivakasi%20Crackers%2C%20I%20want%20to%20know%20about%20the%20Diwali%20Saving%20Plan' };

// After a successful form submit the visitor is redirected to this WhatsApp chat with the prefilled message.
export const WHATSAPP_LEAD = {
  number: '916382313292',
  message: 'Hi, I submitted all details and I am ready to join the savings scheme',
};
export const WHATSAPP_LEAD_URL = `https://wa.me/${WHATSAPP_LEAD.number}?text=${encodeURIComponent(WHATSAPP_LEAD.message)}`;
export const WHATSAPP_REDIRECT_DELAY_MS = 1500;

export const SCHEMES = [
  { value: '300', label: 'Scheme 300' },
  { value: '400', label: 'Scheme 400' },
  { value: '500', label: 'Scheme 500' },
  { value: '750', label: 'Scheme 750' },
  { value: '1000', label: 'Scheme 1000' },
  { value: '1500', label: 'Scheme 1500' },
];

export const COPY = {
  topBar: ['By Saving 30-40% Cost', 'By Just ₹15 - ₹85 Per Day 🧨🎆'],
  headerCta: 'Join Now',
  heroLine1: 'Give Your',
  heroHighlight: 'Family The Happiest Diwali',
  heroLine1End: 'Ever',
  heroBox: 'Begin Your Savings From Now.!',
  heroSub: 'Are You Ready To Celebrate 2027 Diwali Big, Watch The Video Below 👇',
  heroCta: 'Join The Saving Plan Now',
  posterCta: 'Get Your Scheme',
  gridCta: 'Join The Saving Plan Now',
  compareCta: 'Start Saving Today',
  testimonialsCta: 'Join The Saving Plan Now',
  address: '3/267-D, Sivakasi – Sattur Road, Opp. Sri Sangari Mahal, Chinnakamanpatti, Sivakasi – 626189',
  nearby: 'Just 2 Minutes from Sri Sangari Mahal',
  footerLine: 'Delivery available all over Tamilnadu · Festival and Function order Available',
};

export const GRID = [
  {
    icon: '🎁', title: 'What Will You Receive In The End?', type: 'receive',
    intro: 'Based On Your Chosen Plan Value:',
    items: ['You Can Select Your Favourite Fireworks Items', 'Choose From Our Ready-Made Family Packs On The Website'],
    outro: 'Your Choice. Full Freedom!',
  },
  {
    icon: '🧨', title: 'Why Customers Trust Us', type: 'stars',
    items: ['22+ Years Of Experience', 'All Crackers Are Handpicked By Us.', 'No Compromise In Quality', 'Safe & Secure Delivery Across Tamil Nadu And Over TN.', 'Thousands Of Happy Families Order Every Year'],
  },
  {
    icon: '🚚', title: 'Delivery Details', type: 'delivery',
    intro: 'We Deliver To All Districts In Tamil Nadu, Including:',
    body: 'Chennai, Coimbatore, Madurai, Trichy, Salem, Kanchipuram, Virudhunagar, Dharmapuri, Krishnagiri, Vellore, Tiruppur, Erode, Karur, Pudukkottai, Tirunelveli, Thoothukudi (Tuticorin), And Kanyakumari, Many More!',
    outro: '📦 Kid-Friendly Packs And Combo Boxes Are Available Too.',
  },
  {
    icon: '📝', title: 'Scheme Terms', type: 'terms',
    items: ['Payment Should Be Made Before The 10th Of Every Month', 'Payment Can Be Made Via Google Pay, PhonePe, Net Banking', 'Parcels Are Delivered Safely Through Professional Logistics Partners', 'GST Is Applicable Based On The Location'],
  },
];

export const COMPARE = {
  bad: { title: 'Buying Crackers At Diwali Time', items: ['High Prices', 'Limited Stock', 'Last-Minute Tension', 'High Transport Cost'] },
  good: { title: 'With A1 Sivakasi Crackers Saving Plan', items: ['Locked Price', 'Extra Crackers FREE', 'Peaceful Diwali', 'Free Delivery Across TN'] },
};
