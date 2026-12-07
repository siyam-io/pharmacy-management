import { formatCurrency } from "@/lib/utils";
import type { SystemSettingsDTO } from "@/lib/validations/settings";

export interface PolicySection {
  title: string;
  body: string[];
}

export function buildDeliveryPolicySections(
  settings: SystemSettingsDTO
): PolicySection[] {
  return [
    {
      title: "1. Delivery Zones & Estimated Timelines",
      body: [
        "Inside Dhaka: Same-day delivery (4–12 hours) for orders confirmed during operating hours; next-morning delivery for later orders.",
        "Outside Dhaka (Nationwide): 24–72 hours via healthcare-grade courier services.",
      ],
    },
    {
      title: "2. Cash on Delivery (COD) Charges",
      body: [
        `Inside Dhaka COD Delivery Charge: ${formatCurrency(settings.codChargeInsideDhaka, settings.currency)}.`,
        `Outside Dhaka COD Delivery Charge: ${formatCurrency(settings.codChargeOutsideDhaka, settings.currency)}.`,
        "Online SSLCommerz prepaid orders carry zero COD collection fee.",
      ],
    },
    {
      title: "3. Temperature-Sensitive Handling",
      body: [
        `Orders dispatched from ${settings.pharmacyName} (${settings.operatingHours}) use insulated pouches with gel packs for heat-sensitive items.`,
      ],
    },
  ];
}

export const RETURN_POLICY_SECTIONS: PolicySection[] = [
  {
    title: "1. Eligible Returns",
    body: [
      "Unopened, undamaged blister strips or sealed bottles may be returned within 7 days of delivery with the original invoice.",
      "Wrong, damaged, or short-expiry items (< 30 days unless disclosed) are replaced or refunded at zero cost.",
    ],
  },
  {
    title: "2. Non-Returnable Items",
    body: [
      "Opened strips, cut blister packs, refrigerated cold-chain biologics/insulins, and personal hygiene items cannot be returned for safety reasons.",
    ],
  },
  {
    title: "3. Refund Timelines",
    body: [
      "COD refunds are issued via mobile banking or bank transfer within 2–3 business days. SSLCommerz card/MFS refunds are processed back to the original payment method within 5–7 business days.",
    ],
  },
];

export function buildPrivacyPolicySections(
  settings: SystemSettingsDTO
): PolicySection[] {
  return [
    {
      title: "1. Information We Collect",
      body: [
        `${settings.pharmacyName} collects your name, phone number, email address, and shipping address solely to fulfill orders, issue invoices, and provide pharmacist support.`,
      ],
    },
    {
      title: "2. Payment Security",
      body: [
        "All online card and mobile financial transactions are processed directly on SSLCommerz's PCI-DSS compliant gateway. We never store your card numbers or PINs on our servers.",
      ],
    },
    {
      title: "3. Contact for Privacy Requests",
      body: [
        `You may request access to, correction of, or deletion of your account data by contacting ${settings.email ?? settings.phone ?? settings.pharmacyName}.`,
      ],
    },
  ];
}

export function buildTermsSections(
  settings: SystemSettingsDTO
): PolicySection[] {
  return [
    {
      title: "1. Medical Disclaimer",
      body: [
        `Information published by ${settings.pharmacyName} is for general educational purposes and does not replace professional medical diagnosis or a licensed physician's prescription.`,
      ],
    },
    {
      title: "2. Pricing, Tax & Delivery",
      body: [
        `All prices are listed in ${settings.currency} and verified server-side at checkout. Applicable tax (${settings.taxRate}%) and zone-based COD delivery charges are calculated at order placement.`,
      ],
    },
    {
      title: "3. Order Cancellation & Support",
      body: [
        `Orders may be cancelled prior to dispatch during operating hours (${settings.operatingHours}). If an online payment fails or is cancelled, reserved inventory is automatically returned to stock.`,
      ],
    },
  ];
}
