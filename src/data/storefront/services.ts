export interface PharmacyServiceItem {
  id: string;
  title: string;
  badge: string;
  description: string;
  highlights: string[];
}

export const PHARMACY_SERVICES: PharmacyServiceItem[] = [
  {
    id: "express-delivery",
    title: "Express Medicine Delivery",
    badge: "Same-Day Metro",
    description:
      "Fast, temperature-aware doorstep delivery across Dhaka Metro and reliable nationwide courier dispatch.",
    highlights: [
      "Same-day delivery for orders placed before 4:00 PM in Dhaka",
      "Tamper-evident sealed packaging",
      "Real-time invoice & order tracking",
    ],
  },
  {
    id: "fefo-guarantee",
    title: "Verified Batch & Expiry Guarantee",
    badge: "FEFO Controlled",
    description:
      "Every medicine is tracked at the batch level using First-Expired, First-Out (FEFO) controls to ensure safety and potency.",
    highlights: [
      "100% manufacturer-sourced inventory",
      "Zero expired stock ever dispatched",
      "Batch numbers printed on every invoice",
    ],
  },
  {
    id: "pharmacist-support",
    title: "Licensed Pharmacist Support",
    badge: "Clinical Care",
    description:
      "Speak with qualified pharmacists for dosage guidance, generic alternatives, and drug interaction checks.",
    highlights: [
      "Dosage & timing clarification",
      "Generic-to-brand equivalence advice",
      "Dedicated support via phone & email",
    ],
  },
  {
    id: "chronic-refills",
    title: "Chronic Care Refills",
    badge: "Monthly Plan",
    description:
      "Hassle-free recurring medicine refills for diabetes, hypertension, cardiac care, and daily supplements.",
    highlights: [
      "Consistent stock reservation",
      "Flexible COD or online payment",
      "Quick reorder from catalog",
    ],
  },
  {
    id: "corporate-supply",
    title: "Corporate & Clinic Bulk Supply",
    badge: "B2B & Clinics",
    description:
      "First-aid kits, workplace wellness supplies, and wholesale pharmaceutical fulfillment for clinics and offices.",
    highlights: [
      "Consolidated VAT/tax invoicing",
      "Priority batch allocation",
      "Dedicated account coordination",
    ],
  },
];
