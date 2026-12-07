export interface HealthArticle {
  id: string;
  slug: string;
  category: "Medication Safety" | "Immunity" | "Heart Health" | "Wellness";
  title: string;
  readTime: string;
  publishedAt: string;
  excerpt: string;
  content: string[];
}

export const HEALTH_ARTICLES: HealthArticle[] = [
  {
    id: "a1",
    slug: "understanding-fefo-medicine-expiry",
    category: "Medication Safety",
    title: "Why Expiry Dates & Proper Storage Matter for Every Medicine",
    readTime: "4 min read",
    publishedAt: "2026-11-18",
    excerpt:
      "Learn how heat, humidity, and expired tablets affect potency—and how to store home medicines safely.",
    content: [
      "Medicines gradually lose chemical stability over time, especially when exposed to bathroom humidity or direct sunlight.",
      "Always keep tablets in their original blister strips so the batch number and expiry date remain legible.",
      "Store most oral medications in a cool, dry cabinet below 25°C unless refrigeration is explicitly printed on the label.",
    ],
  },
  {
    id: "a2",
    slug: "completing-your-antibiotic-course",
    category: "Medication Safety",
    title: "Completing Your Antibiotic Course: Preventing Resistance",
    readTime: "5 min read",
    publishedAt: "2026-11-24",
    excerpt:
      "Stopping antibiotics early when symptoms improve can allow surviving bacteria to develop resistance.",
    content: [
      "Antibiotics such as Azithromycin or Amoxicillin target specific bacterial infections and require consistent blood levels to clear them fully.",
      "Even if fever subsides after two days, finishing the prescribed duration prevents relapse and antimicrobial resistance.",
      "Never share leftover antibiotics or take them for viral colds without a physician's guidance.",
    ],
  },
  {
    id: "a3",
    slug: "daily-vitamin-c-and-immunity",
    category: "Immunity",
    title: "Vitamin C & Daily Micronutrients for Year-Round Immunity",
    readTime: "3 min read",
    publishedAt: "2026-12-01",
    excerpt:
      "Practical guidance on combining dietary sources and chewable supplements safely for immune resilience.",
    content: [
      "Ascorbic acid (Vitamin C) supports collagen synthesis, iron absorption, and normal immune cell function.",
      "Because Vitamin C is water-soluble, steady daily intake through citrus fruits, leafy greens, or 250mg supplements works better than occasional megadoses.",
      "Consult your pharmacist if you have a history of kidney stones before starting high-dose supplementation.",
    ],
  },
  {
    id: "a4",
    slug: "managing-blood-pressure-consistently",
    category: "Heart Health",
    title: "Managing Blood Pressure: Consistency Is Key",
    readTime: "4 min read",
    publishedAt: "2026-12-03",
    excerpt:
      "Tips for taking daily antihypertensives on schedule, monitoring readings at home, and avoiding missed doses.",
    content: [
      "Hypertension often has no noticeable symptoms, making daily medication adherence essential for long-term cardiovascular protection.",
      "Take medications such as Amlodipine at the same time each day—pairing it with breakfast or brushing your teeth builds a reliable habit.",
      "Keep a weekly blood pressure log to share with your doctor during follow-up visits.",
    ],
  },
];
