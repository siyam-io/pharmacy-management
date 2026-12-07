import { UnitType } from "@prisma/client";

export const DEMO_CATEGORIES = [
  { name: "Pain Relief", slug: "pain-relief", description: "Analgesics, antipyretics, and anti-inflammatory medicines." },
  { name: "Antibiotics", slug: "antibiotics", description: "Prescription antibacterial and antimicrobial treatments." },
  { name: "Gastric & Acidity", slug: "gastric-acidity", description: "PPIs, antacids, and digestive care." },
  { name: "Vitamins & Supplements", slug: "vitamins-supplements", description: "Multivitamins, calcium, and immunity boosters." },
  { name: "Cardiac Care", slug: "cardiac-care", description: "Blood pressure, lipid, and heart care medications." },
  { name: "Diabetes Care", slug: "diabetes-care", description: "Oral hypoglycemics and glucose management." },
  { name: "Respiratory & Allergy", slug: "respiratory-allergy", description: "Antihistamines, bronchodilators, and asthma relief." },
  { name: "First Aid & Personal Care", slug: "first-aid-personal-care", description: "Antiseptics, bandages, ORS, and topical care." },
];

export const DEMO_SUPPLIERS = [
  { name: "Square Pharmaceuticals", contactPerson: "Mahmudul Hasan", phone: "+88028833047", email: "supply@squarepharma.com.bd", address: "Square Centre, 48 Mohakhali C/A, Dhaka 1212" },
  { name: "Beximco Pharma", contactPerson: "Nusrat Jahan", phone: "+880258611001", email: "orders@beximcopharma.com", address: "19 Dhanmondi R/A, Road 7, Dhaka 1205" },
  { name: "Incepta Pharmaceuticals", contactPerson: "Kamrul Islam", phone: "+88028891688", email: "dist@inceptapharma.com", address: "40 Shahid Tajuddin Ahmed Sarani, Tejgaon, Dhaka" },
  { name: "Renata Limited", contactPerson: "Sadia Afrin", phone: "+88028001450", email: "orders@renata-ltd.com", address: "Plot 1, Milk Vita Road, Mirpur 7, Dhaka 1216" },
  { name: "ACI Healthcare", contactPerson: "Tanvir Ahmed", phone: "+88028878603", email: "pharma@aci-bd.com", address: "ACI Centre, 245 Tejgaon I/A, Dhaka 1208" },
];

export interface DemoMedicineSpec {
  name: string;
  genericName: string;
  slug: string;
  manufacturer: string;
  sku: string;
  unitType: UnitType;
  piecesPerStrip?: number;
  sellingPrice: number;
  costPrice: number;
  lowStockThreshold: number;
  categorySlug: string;
  isLowStock?: boolean;
  hasExpiringSoon?: boolean;
  hasExpired?: boolean;
}

export const DEMO_MEDICINES: DemoMedicineSpec[] = [
  { name: "Napa 500mg", genericName: "Paracetamol", slug: "napa-500mg", manufacturer: "Beximco Pharma", sku: "MED-NAPA-500", unitType: "STRIP", sellingPrice: 12, costPrice: 9.2, lowStockThreshold: 25, categorySlug: "pain-relief", hasExpiringSoon: true },
  { name: "Napa Extra 500mg", genericName: "Paracetamol + Caffeine", slug: "napa-extra-500mg", manufacturer: "Beximco Pharma", sku: "MED-NAPA-EXT", unitType: "STRIP", sellingPrice: 25, costPrice: 19, lowStockThreshold: 20, categorySlug: "pain-relief" },
  { name: "Napa Extend 665mg", genericName: "Paracetamol ER", slug: "napa-extend-665mg", manufacturer: "Beximco Pharma", sku: "MED-NAPA-665", unitType: "STRIP", sellingPrice: 20, costPrice: 15.2, lowStockThreshold: 20, categorySlug: "pain-relief", hasExpiringSoon: true },
  { name: "Ace Plus 500mg", genericName: "Paracetamol + Caffeine", slug: "ace-plus-500mg", manufacturer: "Square Pharmaceuticals", sku: "MED-ACE-500P", unitType: "STRIP", sellingPrice: 25, costPrice: 19.2, lowStockThreshold: 20, categorySlug: "pain-relief" },
  { name: "Tufnil 200mg", genericName: "Tolfenamic Acid", slug: "tufnil-200mg", manufacturer: "Square Pharmaceuticals", sku: "MED-TUF-200", unitType: "STRIP", sellingPrice: 100, costPrice: 77, lowStockThreshold: 15, categorySlug: "pain-relief" },
  { name: "Zimax 500mg", genericName: "Azithromycin", slug: "zimax-500mg", manufacturer: "Square Pharmaceuticals", sku: "MED-ZIM-500", unitType: "STRIP", piecesPerStrip: 6, sellingPrice: 210, costPrice: 162, lowStockThreshold: 90, categorySlug: "antibiotics", isLowStock: true },
  { name: "Azithro 500mg", genericName: "Azithromycin", slug: "azithro-500mg", manufacturer: "Incepta Pharmaceuticals", sku: "MED-AZI-500", unitType: "STRIP", piecesPerStrip: 6, sellingPrice: 195, costPrice: 150, lowStockThreshold: 90, categorySlug: "antibiotics" },
  { name: "Moxacil 500mg", genericName: "Amoxicillin", slug: "moxacil-500mg", manufacturer: "Square Pharmaceuticals", sku: "MED-MOX-500", unitType: "STRIP", sellingPrice: 68, costPrice: 52, lowStockThreshold: 20, categorySlug: "antibiotics", hasExpiringSoon: true },
  { name: "Cef-3 200mg", genericName: "Cefixime", slug: "cef-3-200mg", manufacturer: "Square Pharmaceuticals", sku: "MED-CEF3-200", unitType: "STRIP", sellingPrice: 350, costPrice: 270, lowStockThreshold: 12, categorySlug: "antibiotics" },
  { name: "Ciprocin 500mg", genericName: "Ciprofloxacin", slug: "ciprocin-500mg", manufacturer: "Square Pharmaceuticals", sku: "MED-CIP-500", unitType: "STRIP", sellingPrice: 150, costPrice: 115, lowStockThreshold: 15, categorySlug: "antibiotics", hasExpired: true },
  { name: "Seclo 20mg", genericName: "Omeprazole", slug: "seclo-20mg", manufacturer: "Square Pharmaceuticals", sku: "MED-SEC-020", unitType: "STRIP", sellingPrice: 60, costPrice: 46, lowStockThreshold: 25, categorySlug: "gastric-acidity", hasExpiringSoon: true },
  { name: "Sergel 20mg", genericName: "Esomeprazole", slug: "sergel-20mg", manufacturer: "Healthcare / ACI", sku: "MED-SER-020", unitType: "STRIP", sellingPrice: 70, costPrice: 54, lowStockThreshold: 25, categorySlug: "gastric-acidity" },
  { name: "Maxpro 20mg", genericName: "Esomeprazole", slug: "maxpro-20mg", manufacturer: "Renata Limited", sku: "MED-MAX-020", unitType: "STRIP", sellingPrice: 70, costPrice: 53.5, lowStockThreshold: 25, categorySlug: "gastric-acidity" },
  { name: "Finix 20mg", genericName: "Rabeprazole", slug: "finix-20mg", manufacturer: "Opsonin / Incepta", sku: "MED-FIN-020", unitType: "STRIP", sellingPrice: 70, costPrice: 54, lowStockThreshold: 20, categorySlug: "gastric-acidity" },
  { name: "Pantonix 20mg", genericName: "Pantoprazole", slug: "pantonix-20mg", manufacturer: "Incepta Pharmaceuticals", sku: "MED-PAN-020", unitType: "STRIP", sellingPrice: 60, costPrice: 46, lowStockThreshold: 20, categorySlug: "gastric-acidity" },
  { name: "Ceevit 250mg", genericName: "Ascorbic Acid", slug: "ceevit-250mg", manufacturer: "Square Pharmaceuticals", sku: "MED-CEV-250", unitType: "STRIP", sellingPrice: 19, costPrice: 14.5, lowStockThreshold: 25, categorySlug: "vitamins-supplements" },
  { name: "Neuro-B", genericName: "Vitamin B1+B6+B12", slug: "neuro-b", manufacturer: "Square Pharmaceuticals", sku: "MED-NEU-B", unitType: "STRIP", sellingPrice: 90, costPrice: 69, lowStockThreshold: 20, categorySlug: "vitamins-supplements", hasExpiringSoon: true },
  { name: "Calbo-D", genericName: "Calcium + Vitamin D3", slug: "calbo-d", manufacturer: "Square Pharmaceuticals", sku: "MED-CAL-D", unitType: "STRIP", sellingPrice: 120, costPrice: 92, lowStockThreshold: 15, categorySlug: "vitamins-supplements" },
  { name: "Bextram Gold", genericName: "Multivitamin & Minerals", slug: "bextram-gold", manufacturer: "Beximco Pharma", sku: "MED-BEX-GLD", unitType: "PIECE", sellingPrice: 360, costPrice: 280, lowStockThreshold: 10, categorySlug: "vitamins-supplements", isLowStock: true },
  { name: "Amlocard 5mg", genericName: "Amlodipine", slug: "amlocard-5mg", manufacturer: "Beximco Pharma", sku: "MED-AML-005", unitType: "PIECE", sellingPrice: 5.5, costPrice: 4.1, lowStockThreshold: 30, categorySlug: "cardiac-care", isLowStock: true },
  { name: "Bizoran 5/20mg", genericName: "Amlodipine + Olmesartan", slug: "bizoran-5-20mg", manufacturer: "Beximco Pharma", sku: "MED-BIZ-520", unitType: "STRIP", sellingPrice: 150, costPrice: 116, lowStockThreshold: 15, categorySlug: "cardiac-care" },
  { name: "Osartan 50mg", genericName: "Losartan Potassium", slug: "osartan-50mg", manufacturer: "Incepta Pharmaceuticals", sku: "MED-OSA-050", unitType: "STRIP", sellingPrice: 80, costPrice: 62, lowStockThreshold: 15, categorySlug: "cardiac-care", hasExpiringSoon: true },
  { name: "Atorva 10mg", genericName: "Atorvastatin", slug: "atorva-10mg", manufacturer: "Square Pharmaceuticals", sku: "MED-ATO-010", unitType: "STRIP", sellingPrice: 120, costPrice: 92, lowStockThreshold: 15, categorySlug: "cardiac-care" },
  { name: "Ecosprin 75mg", genericName: "Aspirin", slug: "ecosprin-75mg", manufacturer: "ACI Healthcare", sku: "MED-ECO-075", unitType: "STRIP", sellingPrice: 8, costPrice: 6, lowStockThreshold: 25, categorySlug: "cardiac-care" },
  { name: "Comet 500mg", genericName: "Metformin HCl", slug: "comet-500mg", manufacturer: "Square Pharmaceuticals", sku: "MED-COM-500", unitType: "STRIP", sellingPrice: 40, costPrice: 30.5, lowStockThreshold: 20, categorySlug: "diabetes-care" },
  { name: "Diapro 80mg", genericName: "Gliclazide", slug: "diapro-80mg", manufacturer: "Beximco Pharma", sku: "MED-DIA-080", unitType: "STRIP", sellingPrice: 70, costPrice: 54, lowStockThreshold: 15, categorySlug: "diabetes-care", hasExpired: true },
  { name: "Linaglip 5mg", genericName: "Linagliptin", slug: "linaglip-5mg", manufacturer: "Renata Limited", sku: "MED-LIN-005", unitType: "STRIP", sellingPrice: 180, costPrice: 140, lowStockThreshold: 12, categorySlug: "diabetes-care", isLowStock: true },
  { name: "Monas 10mg", genericName: "Montelukast", slug: "monas-10mg", manufacturer: "ACI Healthcare", sku: "MED-MON-010", unitType: "STRIP", sellingPrice: 160, costPrice: 122, lowStockThreshold: 20, categorySlug: "respiratory-allergy", hasExpiringSoon: true },
  { name: "Fexo 120mg", genericName: "Fexofenadine", slug: "fexo-120mg", manufacturer: "Square Pharmaceuticals", sku: "MED-FEX-120", unitType: "STRIP", sellingPrice: 80, costPrice: 61, lowStockThreshold: 20, categorySlug: "respiratory-allergy" },
  { name: "Alatrol 10mg", genericName: "Cetirizine", slug: "alatrol-10mg", manufacturer: "Square Pharmaceuticals", sku: "MED-ALA-010", unitType: "STRIP", sellingPrice: 30, costPrice: 23, lowStockThreshold: 25, categorySlug: "respiratory-allergy" },
  { name: "Orsaline-N", genericName: "Oral Rehydration Salt", slug: "orsaline-n", manufacturer: "SMC / ACI", sku: "MED-ORS-N", unitType: "PIECE", sellingPrice: 6, costPrice: 4.5, lowStockThreshold: 40, categorySlug: "first-aid-personal-care" },
  { name: "Savlon Cream 30g", genericName: "Chlorhexidine + Cetrimide", slug: "savlon-cream-30g", manufacturer: "ACI Healthcare", sku: "MED-SAV-030", unitType: "PIECE", sellingPrice: 55, costPrice: 42, lowStockThreshold: 15, categorySlug: "first-aid-personal-care", hasExpired: true },
  { name: "Hexisol Hand Rub", genericName: "Isopropyl Alcohol 70%", slug: "hexisol-hand-rub", manufacturer: "ACI Healthcare", sku: "MED-HEX-250", unitType: "PIECE", sellingPrice: 130, costPrice: 100, lowStockThreshold: 15, categorySlug: "first-aid-personal-care", isLowStock: true },
];

export const DEMO_CUSTOMERS = [
  { name: "Farhana Karim", phone: "01711223301", address: "Road 7, Dhanmondi, Dhaka" },
  { name: "Mahfuzur Rahman", phone: "01712334402", address: "Sector 11, Uttara, Dhaka" },
  { name: "Nadia Chowdhury", phone: "01811445503", address: "Road 12, Banani, Dhaka" },
  { name: "Tariqul Alam", phone: "01911556604", address: "Block C, Bashundhara R/A, Dhaka" },
  { name: "Sadia Islam", phone: "01715667705", address: "Mirpur 10, Dhaka" },
  { name: "Rafiqul Islam", phone: "01819778806", address: "Gulshan 2, Dhaka" },
  { name: "Tasnim Akter", phone: "01722889907", address: "Mohammadpur, Dhaka" },
  { name: "Imran Hossain", phone: "01914990008", address: "Badda Link Road, Dhaka" },
  { name: "Shabnam Yasmin", phone: "01733112209", address: "Khilgaon, Dhaka" },
  { name: "Ariful Haque", phone: "01844223310", address: "Motijheel, Dhaka" },
  { name: "Mehnaz Tabassum", phone: "01755334411", address: "Lalmatia, Dhaka" },
  { name: "Ashraful Karim", phone: "01966445512", address: "Rampura, Dhaka" },
  { name: "Fariha Sultana", phone: "01777556613", address: "Shantinagar, Dhaka" },
  { name: "Kamruzzaman Khan", phone: "01888667714", address: "Baridhara DOHS, Dhaka" },
  { name: "Nusrat Jahan", phone: "01799778815", address: "Mirpur DOHS, Dhaka" },
  { name: "Sajidul Islam", phone: "01912889916", address: "Tejgaon, Dhaka" },
  { name: "Maliha Rahman", phone: "01714990017", address: "Niketan, Gulshan 1, Dhaka" },
  { name: "Habibur Rahman", phone: "01815112218", address: "Jatrabari, Dhaka" },
  { name: "Samira Zaman", phone: "01716223319", address: "Kallyanpur, Dhaka" },
  { name: "Zahirul Haque", phone: "01917334420", address: "Eskaton, Dhaka" },
  { name: "Lubna Ahmed", phone: "01718445521", address: "Green Road, Dhaka" },
  { name: "Mehedi Hasan", phone: "01819556622", address: "Sector 4, Uttara, Dhaka" },
  { name: "Tanjina Kabir", phone: "01721667723", address: "Panthapath, Dhaka" },
  { name: "Sohel Rana", phone: "01922778824", address: "Pallabi, Mirpur, Dhaka" },
  { name: "Rumana Siddiqui", phone: "01723889925", address: "Kalabagan, Dhaka" },
  { name: "Naimur Rahman", phone: "01824990026", address: "Aftabnagar, Dhaka" },
  { name: "Anika Bushra", phone: "01725112227", address: "Mohakhali DOHS, Dhaka" },
  { name: "Shakil Ahmed", phone: "01926223328", address: "Moghbazar, Dhaka" },
  { name: "Sumaiya Parvin", phone: "01727334429", address: "Azimpur, Dhaka" },
  { name: "Rezaul Karim", phone: "01828445530", address: "Agargaon, Dhaka" },
];
