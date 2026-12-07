export interface FaqItem {
  id: string;
  category: "Ordering" | "Delivery" | "Payments" | "Authenticity";
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "f1",
    category: "Ordering",
    question: "Do I need an account to place an online order?",
    answer:
      "No. You can check out as a guest by providing your name, phone number, email, and delivery address. Creating an account lets you track order history more easily.",
  },
  {
    id: "f2",
    category: "Ordering",
    question: "Can I order individual strips or pieces instead of full boxes?",
    answer:
      "Yes. Each product clearly shows whether it is sold per STRIP or per PIECE, and you can select the exact quantity you need.",
  },
  {
    id: "f3",
    category: "Delivery",
    question: "How long does delivery take?",
    answer:
      "Orders within Dhaka Metro are typically delivered within 4–12 hours (same day if ordered before 4:00 PM). Nationwide deliveries take 24–72 hours.",
  },
  {
    id: "f4",
    category: "Delivery",
    question: "How are temperature-sensitive medicines handled?",
    answer:
      "Heat-sensitive items are packed in insulated thermal pouches with cold packs where required to preserve stability during transit.",
  },
  {
    id: "f5",
    category: "Payments",
    question: "What payment methods do you accept?",
    answer:
      "We accept Cash on Delivery (COD) as well as online payments via SSLCommerz (Visa, Mastercard, bKash, Nagad, Rocket, and net banking).",
  },
  {
    id: "f6",
    category: "Payments",
    question: "What happens if my SSLCommerz payment fails or is cancelled?",
    answer:
      "If a payment fails or is cancelled, the order is automatically marked cancelled and any reserved batch stock is immediately restored.",
  },
  {
    id: "f7",
    category: "Authenticity",
    question: "How do you guarantee medicine authenticity and expiry?",
    answer:
      "We procure directly from licensed manufacturers like Square Pharmaceuticals and Beximco Pharma, and enforce strict FEFO batch tracking so expired stock is never sold.",
  },
];
