export interface HowItWorksStep {
  step: string;
  title: string;
  description: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  location: string;
  rating: number;
  quote: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: "01",
    title: "Search & Select Quantity",
    description:
      "Browse genuine medicines by brand or generic name and choose the exact strip or piece quantity you need.",
  },
  {
    step: "02",
    title: "Checkout via COD or SSLCommerz",
    description:
      "Enter your delivery address and pay securely online via SSLCommerz or choose Cash on Delivery.",
  },
  {
    step: "03",
    title: "Verified Doorstep Delivery",
    description:
      "Our licensed team dispatches FEFO-verified, temperature-checked batches straight to your doorstep.",
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t1",
    name: "Farhana Karim",
    location: "Dhanmondi, Dhaka",
    rating: 5,
    quote:
      "Ordered my parents' cardiac and vitamin refills online—delivered within hours with long expiry dates on every strip.",
  },
  {
    id: "t2",
    name: "Mahfuzur Rahman",
    location: "Uttara, Dhaka",
    rating: 5,
    quote:
      "Super clean checkout and transparent pricing. Paid via SSLCommerz and received the invoice immediately.",
  },
  {
    id: "t3",
    name: "Nadia Chowdhury",
    location: "Banani, Dhaka",
    rating: 5,
    quote:
      "Knowing every batch is verified by licensed pharmacists gives me complete peace of mind for my family.",
  },
];
