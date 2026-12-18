import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  // Taux de change par défaut (1 CNY = 36 MRU, 1 USD = 40 MRU)
  await prisma.exchangeRate.upsert({
    where: { currency: "CNY" },
    update: {},
    create: { currency: "CNY", rate: 36 },
  });
  await prisma.exchangeRate.upsert({
    where: { currency: "USD" },
    update: {},
    create: { currency: "USD", rate: 40 },
  });

  // Coordonnées de paiement (à modifier en admin)
  const settings: [string, string][] = [
    ["PAY_BANKILY_PHONE", "+222 00 00 00 00"],
    ["PAY_BANKILY_NOTE", "Envoyer au nom de ChahnShop"],
    ["PAY_MASRVI_PHONE", "+222 00 00 00 00"],
    ["PAY_MASRVI_NOTE", ""],
    ["PAY_SEDAD_PHONE", "+222 00 00 00 00"],
    ["PAY_SEDAD_NOTE", ""],
    ["PAY_VIREMENT_RIB", "MR00 0000 0000 0000 0000 0000 000"],
    ["PAY_VIREMENT_BANK", "Banque"],
    ["PAY_VIREMENT_NOTE", ""],
  ];
  for (const [key, value] of settings) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }

  // Admin (mot de passe via ADMIN_PASSWORD, défaut "admin123" — à changer)
  const adminPhone = process.env.ADMIN_PHONE ?? "+22200000000";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "admin123";
  await prisma.user.upsert({
    where: { phone: adminPhone },
    update: { role: "ADMIN", passwordHash: hashPassword(adminPassword) },
    create: {
      phone: adminPhone,
      name: "Admin ChahnShop",
      role: "ADMIN",
      passwordHash: hashPassword(adminPassword),
    },
  });

  // Catégories
  const catDefs = [
    { slug: "electronique", nameFr: "Électronique", nameAr: "إلكترونيات" },
    { slug: "vetements", nameFr: "Vêtements", nameAr: "ملابس" },
    { slug: "maison", nameFr: "Maison & Déco", nameAr: "المنزل والديكور" },
    { slug: "beauté", nameFr: "Beauté & Santé", nameAr: "الجمال والصحة" },
    { slug: "auto", nameFr: "Auto & Moto", nameAr: "السيارات والدراجات" },
    { slug: "jouets", nameFr: "Jouets & Enfants", nameAr: "ألعاب وأطفال" },
  ];
  const cats: Record<string, string> = {};
  for (const c of catDefs) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { nameFr: c.nameFr, nameAr: c.nameAr },
      create: c,
    });
    cats[c.slug] = cat.id;
  }

  // Produits avec paliers de prix (prix en CNY)
  const products = [
    {
      slug: "ecouteurs-bluetooth-pro",
      nameFr: "Écouteurs Bluetooth Pro TWS",
      nameAr: "سماعات بلوتوث برو لاسلكية",
      description: "Écouteurs intra-auriculaires avec réduction de bruit, autonomie 30h avec boîtier.",
      descriptionAr: "سماعات داخل الأذن مع خاصية عزل الضوضاء، بطارية تدوم 30 ساعة مع العلبة.",
      category: "electronique",
      basePriceCny: 12.5,
      moq: 10,
      unit: "paire",
      featured: true,
      tiers: [
        { minQty: 10, maxQty: 49, priceCny: 12.5 },
        { minQty: 50, maxQty: 199, priceCny: 10.8 },
        { minQty: 200, maxQty: null, priceCny: 9.2 },
      ],
    },
    {
      slug: "montre-connectee-sport",
      nameFr: "Montre connectée sport IP68",
      nameAr: "ساعة ذكية رياضية مقاومة للماء",
      description: "Montre intelligente avec suivi santé, GPS, étanchéité IP68.",
      descriptionAr: "ساعة ذكية مع تتبع صحي، GPS، ومقاومة للماء IP68.",
      category: "electronique",
      basePriceCny: 28,
      moq: 5,
      unit: "pièce",
      featured: true,
      tiers: [
        { minQty: 5, maxQty: 19, priceCny: 28 },
        { minQty: 20, maxQty: 99, priceCny: 24.5 },
        { minQty: 100, maxQty: null, priceCny: 21 },
      ],
    },
    {
      slug: "enceinte-portable-20w",
      nameFr: "Enceinte Bluetooth portable 20W",
      nameAr: "مكبر صوت بلوتوث محمول 20 واط",
      description: "Enceinte étanche IPX7, son stéréo, autonomie 12h.",
      descriptionAr: "مكبر صوت مقاوم للماء IPX7، صوت ستيريو، بطارية 12 ساعة.",
      category: "electronique",
      basePriceCny: 18,
      moq: 10,
      unit: "pièce",
      featured: false,
      tiers: [
        { minQty: 10, maxQty: 49, priceCny: 18 },
        { minQty: 50, maxQty: null, priceCny: 15.5 },
      ],
    },
    {
      slug: "tshirt-essentiel-coton",
      nameFr: "T-shirt essentiel 100% coton",
      nameAr: "تيشيرت قطني أساسي 100%",
      description: "T-shirt unisexe coupe droite, coton peigné 180g.",
      descriptionAr: "تيشيرت للجنسين بقصّة مستقيمة، قطن 180 جم.",
      category: "vetements",
      basePriceCny: 4.2,
      moq: 30,
      unit: "pièce",
      featured: true,
      tiers: [
        { minQty: 30, maxQty: 99, priceCny: 4.2 },
        { minQty: 100, maxQty: 299, priceCny: 3.6 },
        { minQty: 300, maxQty: null, priceCny: 3.0 },
      ],
    },
    {
      slug: "sweat-a-capuche-premium",
      nameFr: "Sweat à capuche premium 380g",
      nameAr: "هودي فاخر 380 جم",
      description: "Hoodie moquette épais, tailles S à XXL, personnalisable.",
      descriptionAr: "هودي بقطن سميك، مقاسات S إلى XXL، قابل للتخصيص.",
      category: "vetements",
      basePriceCny: 9.5,
      moq: 20,
      unit: "pièce",
      featured: false,
      tiers: [
        { minQty: 20, maxQty: 99, priceCny: 9.5 },
        { minQty: 100, maxQty: null, priceCny: 7.8 },
      ],
    },
    {
      slug: "lampe-led-deco",
      nameFr: "Lampe LED déco projection",
      nameAr: "مصباح LED ديكور بإسقاط",
      description: "Lampe projecteur d'ambiance, 16 millions de couleurs, télécommande.",
      descriptionAr: "مصباح بإسقاط أجواء، 16 مليون لون، مع جهاز تحكم عن بعد.",
      category: "maison",
      basePriceCny: 6.8,
      moq: 10,
      unit: "pièce",
      featured: true,
      tiers: [
        { minQty: 10, maxQty: 49, priceCny: 6.8 },
        { minQty: 50, maxQty: null, priceCny: 5.9 },
      ],
    },
    {
      slug: "kit-soins-visage-5-en-1",
      nameFr: "Kit soins visage 5 en 1",
      nameAr: "طقم العناية بالبشرة 5 في 1",
      description: "Sérum, crème, masque et nettoyage — routine complète.",
      descriptionAr: "سيروم، كريم، قناع وتنظيف — روتين كامل.",
      category: "beauté",
      basePriceCny: 7.2,
      moq: 20,
      unit: "kit",
      featured: false,
      tiers: [
        { minQty: 20, maxQty: 99, priceCny: 7.2 },
        { minQty: 100, maxQty: null, priceCny: 6.1 },
      ],
    },
    {
      slug: "support-telephone-voiture",
      nameFr: "Support téléphone voiture magnétique",
      nameAr: "حامل هاتف مغناطيسي للسيارة",
      description: "Fixation aimantée robuste, rotation 360°, charge induction dispo.",
      descriptionAr: "تثبيت مغناطيسي قوي، دوران 360°، شحن لاسلكي متوفر.",
      category: "auto",
      basePriceCny: 3.5,
      moq: 50,
      unit: "pièce",
      featured: false,
      tiers: [
        { minQty: 50, maxQty: 199, priceCny: 3.5 },
        { minQty: 200, maxQty: null, priceCny: 2.9 },
      ],
    },
    {
      slug: "drones-mini-camera-4k",
      nameFr: "Drone mini caméra 4K pliable",
      nameAr: "درون مصغر بكاميرا 4K قابل للطي",
      description: "Drone grand public pliable, caméra 4K, autonomie 25 min, suivi GPS.",
      descriptionAr: "درون قابل للطي بكاميرا 4K، طيران 25 دقيقة، تتبع GPS.",
      category: "electronique",
      basePriceCny: 320,
      moq: 2,
      unit: "pièce",
      featured: true,
      tiers: [
        { minQty: 2, maxQty: 9, priceCny: 320 },
        { minQty: 10, maxQty: null, priceCny: 275 },
      ],
    },
    {
      slug: "ensemble-jouets-construction",
      nameFr: "Ensemble jouets construction 500 pièces",
      nameAr: "طقم ألعاب تركيب 500 قطعة",
      description: "Blocs de construction compatibles, pièces réutilisables.",
      descriptionAr: "مكعبات تركيب متوافقة، قطع قابلة لإعادة الاستخدام.",
      category: "jouets",
      basePriceCny: 15.8,
      moq: 10,
      unit: "boîte",
      featured: false,
      tiers: [
        { minQty: 10, maxQty: 49, priceCny: 15.8 },
        { minQty: 50, maxQty: null, priceCny: 13.5 },
      ],
    },
    {
      slug: "panneau-solaire-100w",
      nameFr: "Panneau solaire 100W monocristallin",
      nameAr: "لوح شمسي 100 واط أحادي البلورة",
      description: "Panneau solaire haute efficacité, cadre aluminium anodisé.",
      descriptionAr: "لوح شمسي عالي الكفاءة، إطار ألمنيوم مؤكسد.",
      category: "maison",
      basePriceCny: 55,
      moq: 5,
      unit: "pièce",
      featured: false,
      tiers: [
        { minQty: 5, maxQty: 19, priceCny: 55 },
        { minQty: 20, maxQty: null, priceCny: 47 },
      ],
    },
    {
      slug: "montre-homme-classique",
      nameFr: "Montre homme classique cuir",
      nameAr: "ساعة رجالية كلاسيكية جلد",
      description: "Montre quartz bracelet cuir véritable, étanche 5ATM.",
      descriptionAr: "ساعة كوارتز بحزام جلد حقيقي، مقاومة للماء 5ATM.",
      category: "vetements",
      basePriceCny: 16.9,
      moq: 10,
      unit: "pièce",
      featured: false,
      tiers: [
        { minQty: 10, maxQty: 49, priceCny: 16.9 },
        { minQty: 50, maxQty: null, priceCny: 14.2 },
      ],
    },
    {
      slug: "sac-a-dos-urbain-25l",
      nameFr: "Sac à dos urbain 25L imperméable",
      nameAr: "حقيبة ظهر حضرية 25 لتر مقاومة للماء",
      description: "Sac à dos quotidien avec compartiment ordinateur 15.6\", tissu imperméable, USB.",
      descriptionAr: "حقيبة ظهر يومية مع جيب للكمبيوتر 15.6 بوصة، قماش مقاوم للماء، USB.",
      category: "vetements",
      basePriceCny: 11.4,
      moq: 20,
      unit: "pièce",
      featured: false,
      tiers: [
        { minQty: 20, maxQty: 99, priceCny: 11.4 },
        { minQty: 100, maxQty: null, priceCny: 9.6 },
      ],
    },
    {
      slug: "cadeau-noel-lumineux",
      nameFr: "Guirlande lumineuse LED 10m",
      nameAr: "إضاءة LED للنوافذ 10 أمتار",
      description: "Guirlande LED extensible, 8 modes, minuteur, étanche IP44 — idéal fêtes et vitrines.",
      descriptionAr: "إضاءة LED قابلة للتمديد، 8 أوضاع، مؤقت، مقاومة IP44 — مثالية للأعياد والواجهات.",
      category: "maison",
      basePriceCny: 8.9,
      moq: 20,
      unit: "pièce",
      featured: true,
      tiers: [
        { minQty: 20, maxQty: 99, priceCny: 8.9 },
        { minQty: 100, maxQty: null, priceCny: 7.4 },
      ],
    },
    {
      slug: "humidificateur-arome-500ml",
      nameFr: "Diffuseur d'arômes ultra-sonique 500ml",
      nameAr: "موزع روائح بالموجات فوق الصوتية 500 مل",
      description: "Humidificateur silencieux avec LED changeante, arrêt auto, 7 couleurs.",
      descriptionAr: "موزع روائح صامت مع إضاءة ملونة، إيقاف تلقائي، 7 ألوان.",
      category: "maison",
      basePriceCny: 9.8,
      moq: 10,
      unit: "pièce",
      featured: false,
      tiers: [
        { minQty: 10, maxQty: 49, priceCny: 9.8 },
        { minQty: 50, maxQty: null, priceCny: 8.2 },
      ],
    },
    {
      slug: "pinceau-rotatif-nettoyage",
      nameFr: "Brosse nettoyante rechargeable cuisine",
      nameAr: "فرشاة تنظيف كهربائية قابلة للشحن",
      description: "Brosse rotative pour courses, fruits, éviers — rechargeable USB-C.",
      descriptionAr: "فرشاة دوارة لتنظيف الأواني والفواكه — شحن USB-C.",
      category: "maison",
      basePriceCny: 13.5,
      moq: 10,
      unit: "pièce",
      featured: false,
      tiers: [
        { minQty: 10, maxQty: 49, priceCny: 13.5 },
        { minQty: 50, maxQty: null, priceCny: 11.8 },
      ],
    },
    {
      slug: "chargeur-voiture-65w",
      nameFr: "Chargeur voiture 65W USB-C PD",
      nameAr: "شاحن سيارة 65 واط USB-C PD",
      description: "Charge rapide 65W, 2 ports USB-C + 1 USB-A, compatible PD/QC.",
      descriptionAr: "شحن سريع 65 واط، منفذا USB-C ومنفذ USB-A، يدعم PD/QC.",
      category: "electronique",
      basePriceCny: 14.9,
      moq: 20,
      unit: "pièce",
      featured: false,
      tiers: [
        { minQty: 20, maxQty: 99, priceCny: 14.9 },
        { minQty: 100, maxQty: null, priceCny: 12.6 },
      ],
    },
    {
      slug: "montre-femme-rose-gold",
      nameFr: "Montre femme minimaliste or rose",
      nameAr: "ساعة نسائية بسيطة ذهب وردي",
      description: "Montre femme maille milanaise, boîte 26mm, étanche 3ATM, cadeau idéal.",
      descriptionAr: "ساعة نسائية بسوار ميلانوشة، صندوق 26 مم، مقاومة 3ATM.",
      category: "vetements",
      basePriceCny: 22.5,
      moq: 5,
      unit: "pièce",
      featured: true,
      tiers: [
        { minQty: 5, maxQty: 19, priceCny: 22.5 },
        { minQty: 20, maxQty: null, priceCny: 19.0 },
      ],
    },
    {
      slug: "cable-usb-c-tresorerie",
      nameFr: "Câble USB-C renforcé 2m (lot de 3)",
      nameAr: "كابل USB-C مقوى 2م (طقم 3)",
      description: "Câble nylon tressé 100W, connecteurs aluminium, charge rapide PD.",
      descriptionAr: "كابل منسوج قماش 100 واط، موصلات ألمنيوم، شحن سريع PD.",
      category: "electronique",
      basePriceCny: 3.8,
      moq: 50,
      unit: "lot",
      featured: false,
      tiers: [
        { minQty: 50, maxQty: 199, priceCny: 3.8 },
        { minQty: 200, maxQty: null, priceCny: 3.1 },
      ],
    },
    {
      slug: "skincare-vitamine-c",
      nameFr: "Sérum vitamine C éclaircissant 30ml",
      nameAr: "سيروم فيتامين C للتفتيح 30 مل",
      description: "Sérum visage vitamine C 15%, acide hyaluronique, flacon verre 30ml.",
      descriptionAr: "سيروم فيتامين C للبشرة 15%، حمض الهيالورونيك، قارورة زجاجية 30 مل.",
      category: "beauté",
      basePriceCny: 10.5,
      moq: 20,
      unit: "pièce",
      featured: false,
      tiers: [
        { minQty: 20, maxQty: 99, priceCny: 10.5 },
        { minQty: 100, maxQty: null, priceCny: 8.9 },
      ],
    },
    {
      slug: "montre-sport-enfant",
      nameFr: "Montre enfant GPS localisation",
      nameAr: "ساعة أطفال بتحديد الموقع GPS",
      description: "Montre connectée enfants avec localisation GPS, appels, SOS, étanche.",
      descriptionAr: "ساعة أطفال متصلة بتحديد الموقع GPS، مكالمات، زر SOS، مقاومة للماء.",
      category: "jouets",
      basePriceCny: 38,
      moq: 3,
      unit: "pièce",
      featured: true,
      tiers: [
        { minQty: 3, maxQty: 9, priceCny: 38 },
        { minQty: 10, maxQty: null, priceCny: 32 },
      ],
    },
  ];

  for (const p of products) {
    const { tiers, category, ...data } = p;
    const catId = cats[category];
    const prod = await prisma.product.upsert({
      where: { slug: p.slug },
      update: data,
      create: { ...data, categoryId: catId },
    });
    // remplace les paliers
    await prisma.priceTier.deleteMany({ where: { productId: prod.id } });
    await prisma.priceTier.createMany({
      data: tiers.map((t) => ({ ...t, productId: prod.id })),
    });
  }

  console.log("Seed terminé ✔");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
