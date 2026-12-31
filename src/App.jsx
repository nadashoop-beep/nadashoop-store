import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabaseClient';
import {
  ShoppingBag,
  MessageCircle,
  Package,
  Upload,
  CheckCircle2,
  Trash2,
  Plus,
  Minus,
  X,
  Copy,
  Search,
  Sparkles,
  Store,
  ExternalLink,
  Globe,
  Eye
} from 'lucide-react';

const isSafeUrl = (value) => {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  );
};

const getSafeEnv = () => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      return import.meta.env;
    }
  } catch (_err) {
    // ignore
  }
  try {
    if (typeof globalThis !== 'undefined' && globalThis.__VITE_ENV__) {
      return globalThis.__VITE_ENV__;
    }
  } catch (_err) {
    // ignore
  }
  try {
    if (typeof process !== 'undefined' && process && process.env) {
      return process.env;
    }
  } catch (_err) {
    // ignore
  }
  return {};
};

const STORAGE_KEYS = {
  logo: 'nadashoop_custom_logo_v1',
  categoryImages: 'nadashoop_category_images_v1',
  productImages: 'nadashoop_custom_images_v1',
  orders: 'nadashoop_orders_v1',
  settings: 'nadashoop_settings_v1',
  products: 'nadashoop_products_v1',
  suppliers: 'nadashoop_suppliers_v1'
};

const CORE_CATEGORIES = [
  'الملابس',
  'المكياج',
  'الساعات',
  'أدوات التجميل',
  'المجوهرات'
];

const DEFAULT_CATEGORY_IMAGES = {
  الملابس:
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
  المكياج:
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
  الساعات:
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
  'أدوات التجميل':
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80',
  المجوهرات:
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80'
};

const INITIAL_PRODUCTS = [
  {
    id: 'ns-1',
    name: 'ساعة NADASHOOP الكلاسيكية',
    name_fr: 'Montre classique NADASHOOP',
    name_en: 'NADASHOOP Classic Watch',
    price: 249,
    wholesalePrice: 155,
    category: 'الساعات',
    badge: 'الأكثر مبيعاً',
    colors: ['ذهبي', 'أسود', 'فضي'],
    variants: ['مقاس قياسي', 'سوار جلدي إضافي'],
    description:
      'ساعة نسائية ورجالية بتصميم أنيق وميناء واضح، مناسبة للاستعمال اليومي والمناسبات مع حزام مريح.',
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'ns-2',
    name: 'عباية مغربية عصرية',
    name_fr: 'Abaya moderne élégante',
    name_en: 'Modern Elegant Abaya',
    price: 320,
    wholesalePrice: 195,
    category: 'الملابس',
    badge: 'جديد',
    colors: ['أسود ملكي', 'موكا', 'كحلي'],
    variants: ['S', 'M', 'L', 'XL'],
    description:
      'عباية بقصة انسيابية وقماش ناعم لا يتجعد بسهولة، تمنحك إطلالة محتشمة وعملية.',
    image:
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'ns-3',
    name: 'علبة ظلال العيون المخملية',
    name_fr: 'Palette fards à paupières velours',
    name_en: 'Velvet Eyeshadow Palette',
    price: 149,
    wholesalePrice: 85,
    category: 'المكياج',
    badge: 'مختار',
    colors: ['وردي ترابي', 'برونزي', 'نود'],
    variants: ['12 لون', '18 لون'],
    description:
      'تركيبة سهلة الدمج بثبات جيد لمكياج النهار والسهرات دون تكتل.',
    image:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80'
    ]
  }
];

const DEFAULT_SUPPLIERS = [
  { id: 'sup-1', name: 'مخزن الدار البيضاء (جملة)', url: 'https://example.com' },
  { id: 'sup-2', name: 'مخزن طنجة (إكسسوارات)', url: 'https://example.com' }
];

const WHOLESALER_FEED_ITEMS = [
  {
    id: 'ws-1',
    name: 'طقم فرش مكياج احترافي 12 قطعة',
    name_fr: 'Set pinceaux maquillage 12 pcs',
    name_en: '12-Piece Pro Makeup Brush Set',
    supplier: 'مخزن الدار البيضاء',
    category: 'أدوات التجميل',
    wholesalePrice: 65,
    suggestedPrice: 129,
    colors: ['موكا', 'أسود'],
    variants: ['12 قطعة']
  },
  {
    id: 'ws-2',
    name: 'عقد مطلي بالذهب عيار 18',
    name_fr: 'Collier plaqué or 18k',
    name_en: '18k Gold-Plated Necklace',
    supplier: 'مخزن طنجة',
    category: 'المجوهرات',
    wholesalePrice: 75,
    suggestedPrice: 159,
    colors: ['ذهبي'],
    variants: ['45cm', '50cm']
  }
];

const ORDER_STATUSES = ['جديدة', 'قيد التجهيز', 'في الطريق', 'تم التسليم', 'ملغاة'];

const UI_TRANSLATIONS = {
  ar: {
    dir: 'rtl',
    deliveryFast: 'توصيل سريع',
    cart: 'السلة',
    badgeTagline: 'تشكيلة مختارة • الدفع عند الاستلام',
    heroTitlePrefix: 'تسوق بسهولة في',
    heroDesc:
      'اختر منتجاتك، استعرض التفاصيل والألوان، وأرسل طلبيتك مباشرة عبر واتساب.',
    searchPlaceholder: 'ابحث عن منتج...',
    allCategories: 'الكل',
    viewAll: (n) => `عرض الكل (${n})`,
    detailsBtn: 'التفاصيل',
    addToCart: 'أضف للسلة',
    addedToCart: (name) => `تمت إضافة "${name}" إلى السلة.`,
    cartTitle: 'سلة المشتريات',
    cartEmpty: 'السلة فارغة حالياً.',
    unitPriceSuffix: 'DH للوحدة',
    firstNamePh: 'الاسم *',
    lastNamePh: 'النسب',
    phonePh: 'رقم الهاتف *',
    cityPh: 'المدينة',
    confirmOrderLabel: 'أؤكد صحة معلوماتي وأرغب في إرسال الطلبية عبر واتساب.',
    grandTotal: 'المجموع الإجمالي:',
    copyMsg: 'نسخ الرسالة',
    copied: 'تم النسخ',
    sendWhatsapp: 'إرسال الطلبية عبر واتساب',
    cartEmptyErr: 'السلة فارغة.',
    missingCustomerErr: 'المرجو إدخال الاسم ورقم الهاتف.',
    missingConfirmErr: 'المرجو تأكيد صحة معلومات الطلبية.',
    orderSentBanner: 'تم تسجيل الطلبية وفتح واتساب بنجاح.',
    waTitle: (store) => `طلبية جديدة من ${store}`,
    waCustomer: (name) => `الاسم الكامل: ${name}`,
    waPhone: (phone) => `الهاتف: ${phone}`,
    waCity: (city) => `المدينة: ${city}`,
    waProducts: 'المنتجات:',
    waSubtotal: (v) => `المجموع الفرعي: ${v} DH`,
    waShipping: (v) => `التوصيل: ${v} DH`,
    waTotal: (v) => `المجموع النهائي: ${v} DH`,
    adminTitlePrefix: 'لوحة إدارة',
    adminPrompt: 'أدخل الرمز السري لفتح لوحة التاجر.',
    wrongPinErr: 'الرمز السري غير صحيح.',
    unlockAdmin: 'فتح اللوحة',
    lockAdmin: 'قفل اللوحة',
    tabOrders: (n) => `الطلبيات (${n})`,
    tabProducts: (n) => `المنتجات (${n})`,
    tabWholesale: 'الجملة',
    tabSettings: 'الإعدادات والأقسام',
    noOrders: 'لا توجد طلبيات مسجلة بعد.',
    itemsCountLabel: (n) => `${n} منتج`,
    exportCatalog: 'تصدير الكتالوج (JSON)',
    importCatalog: 'استيراد كتالوج',
    autoDescBtn: 'وصف تلقائي ذكي',
    autoDescAllBtn: 'توليد وصف ذكي للكل',
    newProdNamePh: 'اسم المنتج *',
    newProdPricePh: 'ثمن البيع (DH) *',
    newProdColorsPh: 'الألوان (مثال: أسود، ذهبي)',
    newProdVariantsPh: 'الأشكال/المقاسات (مثال: S, M, L)',
    newProdImgPh: 'رابط صورة (اختياري)',
    newProdErr: 'أدخل اسم المنتج وثمناً صحيحاً.',
    addProductBtn: 'إضافة منتج جديد',
    importWholesaleBtn: 'استيراد للمتجر',
    studioFrameLabel: 'إطار وبصمة NADASHOOP على الصورة',
    studioFrameNone: 'بدون إطار',
    studioFrameMocha: 'إطار موكا + شعار NS',
    studioFrameGold: 'إطار ذهبي فاخر + NADASHOOP',
    languageLabel: 'اللغة',
    storeNameLabel: 'اسم المتجر',
    whatsappLabel: 'رقم واتساب',
    instagramLabel: 'حساب إنستغرام',
    shippingFeeLabel: 'ثمن التوصيل (DH)',
    logoLabel: 'شعار المتجر (اللوغو)',
    categoryImagesTitle: 'صور الأقسام (قابلة للتعديل)',
    suppliersTitle: 'منصات ومزودو الجملة (روابط واستيراد JSON/CSV)',
    importJsonCsvPlaceholder: 'الصق هنا JSON أو CSV لمنتجات الجملة...',
    importJsonCsvBtn: 'استيراد القائمة',
    colorLabel: 'اللون',
    variantLabel: 'الشكل / المقاس',
    cloudEnabled: 'رفع سحابي مفعّل',
    localEnabled: 'وضع التخزين المحلي مفعّل',
    categoryMeta: {
      الملابس: 'أزياء عصرية وعبايات راقية',
      المكياج: 'لمسات جمالية تدوم طويلاً',
      الساعات: 'تصاميم دقيقة تناسب كل وقت',
      'أدوات التجميل': 'أدوات عملية للعناية اليومية',
      المجوهرات: 'قطع لامعة تبرز أناقتك'
    },
    statusMap: {
      جديدة: 'جديدة',
      'قيد التجهيز': 'قيد التجهيز',
      'في الطريق': 'في الطريق',
      'تم التسليم': 'تم التسليم',
      ملغاة: 'ملغاة'
    }
  },
  fr: {
    dir: 'ltr',
    deliveryFast: 'Livraison rapide',
    cart: 'Panier',
    badgeTagline: 'Sélection • Paiement à la livraison',
    heroTitlePrefix: 'Achetez facilement sur',
    heroDesc:
      'Choisissez vos articles, consultez les détails et variantes, puis envoyez votre commande sur WhatsApp.',
    searchPlaceholder: 'Rechercher un produit...',
    allCategories: 'Tout',
    viewAll: (n) => `Tout voir (${n})`,
    detailsBtn: 'Détails',
    addToCart: 'Ajouter',
    addedToCart: (name) => `"${name}" ajouté au panier.`,
    cartTitle: 'Panier',
    cartEmpty: 'Votre panier est vide.',
    unitPriceSuffix: 'DH / unité',
    firstNamePh: 'Prénom *',
    lastNamePh: 'Nom',
    phonePh: 'Téléphone *',
    cityPh: 'Ville',
    confirmOrderLabel: 'Je confirme mes informations pour envoyer la commande sur WhatsApp.',
    grandTotal: 'Total général :',
    copyMsg: 'Copier',
    copied: 'Copié',
    sendWhatsapp: 'Commander via WhatsApp',
    cartEmptyErr: 'Le panier est vide.',
    missingCustomerErr: 'Veuillez saisir le prénom et le téléphone.',
    missingConfirmErr: 'Veuillez confirmer la commande.',
    orderSentBanner: 'Commande enregistrée et WhatsApp ouvert.',
    waTitle: (store) => `Nouvelle commande — ${store}`,
    waCustomer: (name) => `Client : ${name}`,
    waPhone: (phone) => `Téléphone : ${phone}`,
    waCity: (city) => `Ville : ${city}`,
    waProducts: 'Articles :',
    waSubtotal: (v) => `Sous-total : ${v} DH`,
    waShipping: (v) => `Livraison : ${v} DH`,
    waTotal: (v) => `Total : ${v} DH`,
    adminTitlePrefix: 'Admin',
    adminPrompt: 'Entrez le code PIN pour ouvrir le panneau.',
    wrongPinErr: 'Code PIN incorrect.',
    unlockAdmin: 'Déverrouiller',
    lockAdmin: 'Verrouiller',
    tabOrders: (n) => `Commandes (${n})`,
    tabProducts: (n) => `Produits (${n})`,
    tabWholesale: 'Grossistes',
    tabSettings: 'Paramètres & Catégories',
    noOrders: 'Aucune commande enregistrée.',
    itemsCountLabel: (n) => `${n} article(s)`,
    exportCatalog: 'Exporter JSON',
    importCatalog: 'Importer JSON',
    autoDescBtn: 'Desc. auto',
    autoDescAllBtn: 'Générer desc. pour tous',
    newProdNamePh: 'Nom du produit *',
    newProdPricePh: 'Prix (DH) *',
    newProdColorsPh: 'Couleurs (ex: Noir, Or)',
    newProdVariantsPh: 'Tailles/Modèles (ex: S, M, L)',
    newProdImgPh: 'URL image (optionnel)',
    newProdErr: 'Entrez un nom et un prix valide.',
    addProductBtn: 'Ajouter le produit',
    importWholesaleBtn: 'Importer',
    studioFrameLabel: 'Cadre & branding NADASHOOP',
    studioFrameNone: 'Sans cadre',
    studioFrameMocha: 'Cadre Mocha + NS',
    studioFrameGold: 'Cadre Or + NADASHOOP',
    languageLabel: 'Langue',
    storeNameLabel: 'Nom de la boutique',
    whatsappLabel: 'Numéro WhatsApp',
    instagramLabel: 'Compte Instagram',
    shippingFeeLabel: 'Livraison (DH)',
    logoLabel: 'Logo de la boutique',
    categoryImagesTitle: 'Images des catégories (modifiables)',
    suppliersTitle: 'Fournisseurs & Import JSON/CSV',
    importJsonCsvPlaceholder: 'Collez ici un JSON ou CSV grossiste...',
    importJsonCsvBtn: 'Importer la liste',
    colorLabel: 'Couleur',
    variantLabel: 'Variante / Taille',
    cloudEnabled: 'Cloud actif',
    localEnabled: 'Stockage local actif',
    categoryMeta: {
      الملابس: 'Mode & abayas modernes',
      المكياج: 'Maquillage longue tenue',
      الساعات: 'Montres élégantes',
      'أدوات التجميل': 'Accessoires beauté',
      المجوهرات: 'Bijoux raffinés'
    },
    statusMap: {
      جديدة: 'Nouvelle',
      'قيد التجهيز': 'Préparation',
      'في الطريق': 'En livraison',
      'تم التسليم': 'Livré',
      ملغاة: 'Annulée'
    }
  },
  en: {
    dir: 'ltr',
    deliveryFast: 'Fast delivery',
    cart: 'Cart',
    badgeTagline: 'Curated picks • Cash on delivery',
    heroTitlePrefix: 'Shop effortlessly at',
    heroDesc:
      'Pick items, inspect variants and details, and send your order directly on WhatsApp.',
    searchPlaceholder: 'Search products...',
    allCategories: 'All',
    viewAll: (n) => `View all (${n})`,
    detailsBtn: 'Details',
    addToCart: 'Add to cart',
    addedToCart: (name) => `Added "${name}" to cart.`,
    cartTitle: 'Shopping Cart',
    cartEmpty: 'Your cart is empty.',
    unitPriceSuffix: 'DH each',
    firstNamePh: 'First name *',
    lastNamePh: 'Last name',
    phonePh: 'Phone *',
    cityPh: 'City',
    confirmOrderLabel: 'I confirm my details and want to send the order via WhatsApp.',
    grandTotal: 'Grand Total:',
    copyMsg: 'Copy',
    copied: 'Copied',
    sendWhatsapp: 'Order via WhatsApp',
    cartEmptyErr: 'Cart is empty.',
    missingCustomerErr: 'Please enter name and phone.',
    missingConfirmErr: 'Please confirm your order.',
    orderSentBanner: 'Order logged and WhatsApp opened.',
    waTitle: (store) => `New order — ${store}`,
    waCustomer: (name) => `Customer: ${name}`,
    waPhone: (phone) => `Phone: ${phone}`,
    waCity: (city) => `City: ${city}`,
    waProducts: 'Items:',
    waSubtotal: (v) => `Subtotal: ${v} DH`,
    waShipping: (v) => `Shipping: ${v} DH`,
    waTotal: (v) => `Total: ${v} DH`,
    adminTitlePrefix: 'Admin',
    adminPrompt: 'Enter PIN to unlock the store panel.',
    wrongPinErr: 'Incorrect PIN.',
    unlockAdmin: 'Unlock',
    lockAdmin: 'Lock',
    tabOrders: (n) => `Orders (${n})`,
    tabProducts: (n) => `Products (${n})`,
    tabWholesale: 'Wholesale',
    tabSettings: 'Settings & Categories',
    noOrders: 'No orders yet.',
    itemsCountLabel: (n) => `${n} item(s)`,
    exportCatalog: 'Export JSON',
    importCatalog: 'Import JSON',
    autoDescBtn: 'Smart desc',
    autoDescAllBtn: 'Generate smart desc for all',
    newProdNamePh: 'Product name *',
    newProdPricePh: 'Price (DH) *',
    newProdColorsPh: 'Colors (e.g. Black, Gold)',
    newProdVariantsPh: 'Variants/Sizes (e.g. S, M, L)',
    newProdImgPh: 'Image URL (optional)',
    newProdErr: 'Enter a valid name and price.',
    addProductBtn: 'Add product',
    importWholesaleBtn: 'Import',
    studioFrameLabel: 'NADASHOOP studio frame & mark',
    studioFrameNone: 'No frame',
    studioFrameMocha: 'Mocha frame + NS',
    studioFrameGold: 'Gold frame + NADASHOOP',
    languageLabel: 'Language',
    storeNameLabel: 'Store name',
    whatsappLabel: 'WhatsApp number',
    instagramLabel: 'Instagram handle',
    shippingFeeLabel: 'Shipping (DH)',
    logoLabel: 'Store logo',
    categoryImagesTitle: 'Category images (editable)',
    suppliersTitle: 'Suppliers & JSON/CSV Import',
    importJsonCsvPlaceholder: 'Paste wholesale JSON or CSV here...',
    importJsonCsvBtn: 'Import list',
    colorLabel: 'Color',
    variantLabel: 'Variant / Size',
    cloudEnabled: 'Cloud enabled',
    localEnabled: 'Local storage active',
    categoryMeta: {
      الملابس: 'Modern apparel & abayas',
      المكياج: 'Long-wear makeup',
      الساعات: 'Timeless watches',
      'أدوات التجميل': 'Daily beauty tools',
      المجوهرات: 'Fine jewelry'
    },
    statusMap: {
      جديدة: 'New',
      'قيد التجهيز': 'Preparing',
      'في الطريق': 'On the way',
      'تم التسليم': 'Delivered',
      ملغاة: 'Cancelled'
    }
  }
};

const readJsonStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (_err) {
    return fallback;
  }
};

const writeJsonStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_err) {
    // ignore
  }
};

const parseListInput = (text) =>
  String(text || '')
    .split(/[,،\n]/g)
    .map((s) => s.trim())
    .filter(Boolean);

const generateSmartDescription = ({ name, category, colors, variants, storeName, lang }) => {
  const cleanName = String(name || '').trim() || 'المنتج';
  const colorList = Array.isArray(colors) ? colors.filter(Boolean) : [];
  const variantList = Array.isArray(variants) ? variants.filter(Boolean) : [];
  const brand = String(storeName || 'NADASHOOP').trim();

  const colorTextAr = colorList.length ? ` متوفر بألوان (${colorList.join('، ')})` : '';
  const varTextAr = variantList.length ? ` مع خيارات (${variantList.join('، ')})` : '';

  if (lang === 'fr') {
    const c = colorList.length ? ` Disponible en ${colorList.join(', ')}.` : '';
    const v = variantList.length ? ` Options : ${variantList.join(', ')}.` : '';
    return `${cleanName} sélectionné par ${brand}.${c}${v} Finition soignée pour un usage quotidien.`;
  }
  if (lang === 'en') {
    const c = colorList.length ? ` Available in ${colorList.join(', ')}.` : '';
    const v = variantList.length ? ` Options: ${variantList.join(', ')}.` : '';
    return `${cleanName} curated by ${brand}.${c}${v} Built for everyday comfort and style.`;
  }

  switch (category) {
    case 'الملابس':
      return `${cleanName} بقصة مريحة وخامة ناعمة تحافظ على شكلها بعد الغسيل${colorTextAr}${varTextAr} — اختيار عملي من ${brand}.`;
    case 'المكياج':
      return `${cleanName} بتركيبة سهلة الدمج وثبات مريح يمنح لمسة متوازنة دون تكتل${colorTextAr}${varTextAr} ضمن تشكيلة ${brand}.`;
    case 'الساعات':
      return `${cleanName} بتوازن أنيق بين الميناء الواضح والحزام المريح للاستعمال اليومي والمناسبات${colorTextAr}${varTextAr} من ${brand}.`;
    case 'أدوات التجميل':
      return `${cleanName} مصمم لتسهيل روتين العناية اليومية بدقة وسهولة في التنظيف${colorTextAr}${varTextAr} لدى ${brand}.`;
    case 'المجوهرات':
      return `${cleanName} بلمعان ناعم وخفة على المعصم أو الرقبة يكمّل إطلالتك اليومية${colorTextAr}${varTextAr} من ${brand}.`;
    default:
      return `${cleanName} مختار بعناية من ${brand}${colorTextAr}${varTextAr} بجودة مناسبة للاستخدام اليومي.`;
  }
};

const DefaultStoreLogo = ({ alt = 'NADASHOOP' }) => (
  <div
    role="img"
    aria-label={alt}
    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E8D5C7]/65 bg-gradient-to-br from-[#1C120E] via-[#3A231A] to-[#6D4535] p-1 shadow-md ring-1 ring-[#D4A373]/40"
  >
    <span className="text-sm font-black tracking-wider text-[#F5D0B5]">NS</span>
  </div>
);

export default function App() {
  const viteEnv = useMemo(() => getSafeEnv(), []);
  const envCloudName = String(viteEnv.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
  const envUploadPreset = String(viteEnv.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();

  const savedSettings = useMemo(
    () =>
      readJsonStorage(STORAGE_KEYS.settings, {
        storeName: 'NADASHOOP',
        storeWhatsapp: '212701690997',
        instagramHandle: '@nadashoop.ma',
        adminPin: 'nada&ziko2024',
        shippingFee: 25,
        cloudinaryCloudName: '',
        cloudinaryUploadPreset: '',
        language: 'ar'
      }),
    []
  );

  const [language, setLanguage] = useState(
    ['ar', 'fr', 'en'].includes(savedSettings.language) ? savedSettings.language : 'ar'
  );
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.ar;

  const [storeName, setStoreName] = useState(savedSettings.storeName || 'NADASHOOP');
  const [storeWhatsapp, setStoreWhatsapp] = useState(savedSettings.storeWhatsapp || '212701690997');
  const [instagramHandle, setInstagramHandle] = useState(savedSettings.instagramHandle || '@nadashoop.ma');
  const [adminPin, setAdminPin] = useState(savedSettings.adminPin || 'nada&ziko2024');
  const [shippingFee, setShippingFee] = useState(
    Number.isFinite(Number(savedSettings.shippingFee)) ? Number(savedSettings.shippingFee) : 25
  );
  const [cloudNameInput, setCloudNameInput] = useState(
    savedSettings.cloudinaryCloudName || envCloudName || 'bl8lkp5l'
  );
  const [uploadPresetInput, setUploadPresetInput] = useState(
    savedSettings.cloudinaryUploadPreset || envUploadPreset || 'nadashoop_preset'
  );

  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');

  const [products, setProducts] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_PRODUCTS;
  });

  const [categoryImages, setCategoryImages] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.categoryImages, DEFAULT_CATEGORY_IMAGES);
    return { ...DEFAULT_CATEGORY_IMAGES, ...(saved && typeof saved === 'object' ? saved : {}) };
  });

  const [customProductImages, setCustomProductImages] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.productImages, {});
    return saved && typeof saved === 'object' ? saved : {};
  });

  const [customLogoUrl, setCustomLogoUrl] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.logo);
      return saved && isSafeUrl(saved) ? saved : '';
    } catch (_err) {
      return '';
    }
  });

  const [suppliers, setSuppliers] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.suppliers, DEFAULT_SUPPLIERS);
    return Array.isArray(saved) ? saved : DEFAULT_SUPPLIERS;
  });
  const [newSupplier, setNewSupplier] =
