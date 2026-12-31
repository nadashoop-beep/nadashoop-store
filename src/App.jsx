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

  const activeCloudName = String(cloudNameInput || envCloudName || '').trim();
  const activeUploadPreset = String(uploadPresetInput || envUploadPreset || '').trim();
  const hasCloudinaryUpload = Boolean(activeCloudName && activeUploadPreset);

  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');

  const [products, setProducts] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_PRODUCTS;
  });

  const [ordersLog, setOrdersLog] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.orders, []);
    return Array.isArray(saved) ? saved : [];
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
  const [newSupplier, setNewSupplier] = useState({ name: '', url: '' });

  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    city: '',
    confirmed: false
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [brokenImages, setBrokenImages] = useState({});

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState('orders');
  const [logoTapCount, setLogoTapCount] = useState(0);

  const [activeProductDetail, setActiveProductDetail] = useState(null);
  const [detailColor, setDetailColor] = useState('');
  const [detailVariant, setDetailVariant] = useState('');
  const [detailImageIndex, setDetailImageIndex] = useState(0);

  const [copiedMessage, setCopiedMessage] = useState(false);
  const [formError, setFormError] = useState('');
  const [syncSuccessBanner, setSyncSuccessBanner] = useState('');
  const [studioFrameMode, setStudioFrameMode] = useState('none');
  const [wholesaleImportText, setWholesaleImportText] = useState('');
  const [newProductImagePreview, setNewProductImagePreview] = useState('');
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    wholesalePrice: '',
    category: 'الملابس',
    badge: '',
    colorsText: '',
    variantsText: '',
    description: '',
    image: ''
  });

  const saveStoreState = async (payload) => {
    if (!supabase) return;
    try {
      await supabase.from('store_state').upsert({ id: 'main', data: payload });
    } catch (_err) {
      // ignore
    }
  };

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('store_state')
          .select('data')
          .eq('id', 'main')
          .maybeSingle();
        if (!active || error || !data?.data) return;
        const d = data.data;
        if (Array.isArray(d.products) && d.products.length > 0) setProducts(d.products);
        if (Array.isArray(d.orders)) setOrdersLog(d.orders);
        if (d.categoryImages && typeof d.categoryImages === 'object') {
          setCategoryImages((prev) => ({ ...prev, ...d.categoryImages }));
        }
        if (d.customProductImages && typeof d.customProductImages === 'object') {
          setCustomProductImages(d.customProductImages);
        }
        if (Array.isArray(d.suppliers)) setSuppliers(d.suppliers);
        if (d.settings && typeof d.settings === 'object') {
          if (d.settings.storeName) setStoreName(d.settings.storeName);
          if (d.settings.storeWhatsapp) setStoreWhatsapp(d.settings.storeWhatsapp);
          if (d.settings.instagramHandle) setInstagramHandle(d.settings.instagramHandle);
          if (d.settings.adminPin) setAdminPin(d.settings.adminPin);
          if (Number.isFinite(Number(d.settings.shippingFee))) {
            setShippingFee(Number(d.settings.shippingFee));
          }
          if (['ar', 'fr', 'en'].includes(d.settings.language)) {
            setLanguage(d.settings.language);
          }
        }
      } catch (_err) {
        // ignore
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const nextSettings = {
      storeName: String(storeName || 'NADASHOOP').slice(0, 60),
      storeWhatsapp: String(storeWhatsapp || '').replace(/[^\d]/g, '').slice(0, 20),
      instagramHandle: String(instagramHandle || '').slice(0, 40),
      adminPin: String(adminPin || 'nada&ziko2024').slice(0, 24),
      shippingFee:
        Number.isFinite(Number(shippingFee)) && Number(shippingFee) >= 0
          ? Number(shippingFee)
          : 25,
      cloudinaryCloudName: String(cloudNameInput || '').trim().slice(0, 80),
      cloudinaryUploadPreset: String(uploadPresetInput || '').trim().slice(0, 80),
      language
    };
    writeJsonStorage(STORAGE_KEYS.settings, nextSettings);
    saveStoreState({
      settings: nextSettings,
      products,
      orders: ordersLog,
      categoryImages,
      customProductImages,
      suppliers
    });
  }, [
    storeName,
    storeWhatsapp,
    instagramHandle,
    adminPin,
    shippingFee,
    cloudNameInput,
    uploadPresetInput,
    language,
    products,
    ordersLog,
    categoryImages,
    customProductImages,
    suppliers
  ]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.categoryImages, categoryImages);
  }, [categoryImages]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.productImages, customProductImages);
  }, [customProductImages]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.suppliers, suppliers);
  }, [suppliers]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsCartOpen(false);
        setIsAdminOpen(false);
        setActiveProductDetail(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    if (isCartOpen || isAdminOpen || activeProductDetail) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isCartOpen, isAdminOpen, activeProductDetail]);

  const showBanner = (text) => {
    setSyncSuccessBanner(text);
    setTimeout(() => setSyncSuccessBanner(''), 3200);
  };

  const getProductTitle = (p) => {
    if (language === 'fr' && p.name_fr) return p.name_fr;
    if (language === 'en' && p.name_en) return p.name_en;
    return p.name;
  };

  const getCategoryLabel = (cat) => {
    if (cat === 'الكل') return t.allCategories;
    if (language === 'fr') {
      const map = {
        الملابس: 'Vêtements',
        المكياج: 'Maquillage',
        الساعات: 'Montres',
        'أدوات التجميل': 'Outils beauté',
        المجوهرات: 'Bijoux'
      };
      return map[cat] || cat;
    }
    if (language === 'en') {
      const map = {
        الملابس: 'Clothing',
        المكياج: 'Makeup',
        الساعات: 'Watches',
        'أدوات التجميل': 'Beauty Tools',
        المجوهرات: 'Jewelry'
      };
      return map[cat] || cat;
    }
    return cat;
  };

  const uploadImageToCloudOrLocal = async (dataUrl, folder = 'nadashoop') => {
    if (!dataUrl || !dataUrl.startsWith('data:image/')) {
      return { url: dataUrl, isCloud: false };
    }
    if (!hasCloudinaryUpload) {
      setFormError('ناقص Cloud Name أو Upload Preset فالإعدادات.');
      return { url: dataUrl, isCloud: false };
    }
    try {
      const formData = new FormData();
      formData.append('file', dataUrl);
      formData.append('upload_preset', activeUploadPreset);
      formData.append('folder', folder);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(activeCloudName)}/image/upload`,
        { method: 'POST', body: formData }
      );
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const msg = data?.error?.message || `Cloudinary HTTP ${response.status}`;
        setFormError(`فشل الرفع لـ Cloudinary: ${msg}`);
        return { url: dataUrl, isCloud: false };
      }
      if (data && isSafeUrl(data.secure_url)) {
        setFormError('');
        return { url: data.secure_url, isCloud: true };
      }
      setFormError('Cloudinary رجّع رد بلا رابط صحيح.');
      return { url: dataUrl, isCloud: false };
    } catch (_err) {
      setFormError('تعذر الاتصال بـ Cloudinary (تحقق من الإنترنت أو CORS).');
      return { url: dataUrl, isCloud: false };
    }
  };

  const processStudioImage = (file, frameMode = 'none') =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read_failed'));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error('decode_failed'));
        img.onload = () => {
          try {
            const size = 900;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('canvas_failed'));

            const pad = frameMode === 'none' ? 0 : 36;
            if (frameMode === 'mocha') {
              ctx.fillStyle = '#FAF3EE';
              ctx.fillRect(0, 0, size, size);
              ctx.strokeStyle = '#6D4535';
              ctx.lineWidth = 10;
              ctx.strokeRect(14, 14, size - 28, size - 28);
            } else if (frameMode === 'gold') {
              ctx.fillStyle = '#1E1512';
              ctx.fillRect(0, 0, size, size);
              ctx.strokeStyle = '#D4A373';
              ctx.lineWidth = 8;
              ctx.strokeRect(16, 16, size - 32, size - 32);
            }

            const innerW = size - pad * 2;
            const innerH = size - pad * 2;
            const scale = Math.max(innerW / img.width, innerH / img.height);
            const drawW = img.width * scale;
            const drawH = img.height * scale;
            const drawX = pad + (innerW - drawW) / 2;
            const drawY = pad + (innerH - drawH) / 2;
            ctx.drawImage(img, drawX, drawY, drawW, drawH);

            if (frameMode !== 'none') {
              const mark = frameMode === 'gold' ? `${storeName} • STUDIO` : 'NS';
              ctx.font = 'bold 26px sans-serif';
              const textW = ctx.measureText(mark).width;
              const boxW = textW + 32;
              const boxH = 44;
              const boxX = size - pad - boxW - 14;
              const boxY = size - pad - boxH - 14;
              ctx.fillStyle = 'rgba(28, 18, 14, 0.78)';
              ctx.fillRect(boxX, boxY, boxW, boxH);
              ctx.fillStyle = '#F5D0B5';
              ctx.fillText(mark, boxX + 16, boxY + 30);
            }

            resolve(canvas.toDataURL('image/jpeg', 0.78));
          } catch (err) {
            reject(err);
          }
        };
        img.src = String(ev.target?.result || '');
      };
      reader.readAsDataURL(file);
    });

  const handleLogoUpload = async (e) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    try {
      const processed = await processStudioImage(file, 'none');
      const uploaded = await uploadImageToCloudOrLocal(processed, 'nadashoop/logo');
      const finalUrl = uploaded.url || processed;
      setCustomLogoUrl(finalUrl);
      try {
        localStorage.setItem(STORAGE_KEYS.logo, finalUrl);
      } catch (_err) {
        // ignore
      }
      showBanner(uploaded.isCloud ? 'Logo uploaded to cloud.' : 'Logo saved.');
    } finally {
      inputEl.value = '';
    }
  };

  const handleCategoryImageUpload = async (categoryName, e) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    try {
      const processed = await processStudioImage(file, 'none');
      const uploaded = await uploadImageToCloudOrLocal(processed, 'nadashoop/categories');
      const finalUrl = uploaded.url || processed;
      setCategoryImages((prev) => ({ ...prev, [categoryName]: finalUrl }));
      setBrokenImages((prev) => ({ ...prev, [`cat-${categoryName}`]: false }));
      showBanner(`تم تحديث صورة قسم ${categoryName}.`);
    } finally {
      inputEl.value = '';
    }
  };

  const handleNewProductFileUpload = async (e) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    try {
      const processed = await processStudioImage(file, studioFrameMode);
      const uploaded = await uploadImageToCloudOrLocal(processed, 'nadashoop/products');
      const finalUrl = uploaded.url || processed;
      setNewProductImagePreview(finalUrl);
      setNewProduct((prev) => ({ ...prev, image: finalUrl }));
      showBanner(
        uploaded.isCloud
          ? 'تم رفع الصورة لـ Cloudinary بنجاح.'
          : 'تحذير: الصورة بقات محلية (ما طلعاتش لـ Cloudinary).'
      );
    } finally {
      inputEl.value = '';
    }
  };

  const openProductDetail = (product) => {
    const colors =
      Array.isArray(product.colors) && product.colors.length ? product.colors : ['افتراضي'];
    const variants =
      Array.isArray(product.variants) && product.variants.length ? product.variants : ['قياسي'];
    setActiveProductDetail(product);
    setDetailColor(colors[0]);
    setDetailVariant(variants[0]);
    setDetailImageIndex(0);
  };

  const addToCart = (product, options = {}) => {
    const chosenColor = options.color || product.colors?.[0] || '';
    const chosenVariant = options.variant || product.variants?.[0] || '';
    const keyId = `${product.id}__${chosenColor}__${chosenVariant}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === keyId);
      if (existing) {
        return prev.map((i) => (i.cartKey === keyId ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          ...product,
          cartKey: keyId,
          selectedColor: chosenColor,
          selectedVariant: chosenVariant,
          quantity: 1
        }
      ];
    });
    showBanner(t.addedToCart(getProductTitle(product)));
  };

  const updateQty = (cartKey, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.cartKey === cartKey ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const categoriesBar = useMemo(() => {
    const extra = products
      .map((p) => p.category)
      .filter((c) => c && !CORE_CATEGORIES.includes(c));
    return ['الكل', ...CORE_CATEGORIES, ...Array.from(new Set(extra))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = selectedCategory === 'الكل' || p.category === selectedCategory;
      const matchQ =
        !q ||
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, selectedCategory, searchQuery]);

  const groupedSections = useMemo(() => {
    if (selectedCategory !== 'الكل') {
      return filteredProducts.length ? [[selectedCategory, filteredProducts]] : [];
    }
    const base = CORE_CATEGORIES.map((cat) => [
      cat,
      filteredProducts.filter((p) => p.category === cat)
    ]).filter(([, list]) => list.length > 0);
    const others = filteredProducts.filter((p) => !CORE_CATEGORIES.includes(p.category));
    if (others.length > 0) base.push(['أخرى', others]);
    return base;
  }, [selectedCategory, filteredProducts]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.quantity || 1), 0),
    [cart]
  );

  const totalAmount = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
        0
      ),
    [cart]
  );

  const activeShippingFee = cart.length > 0 ? Math.max(0, Number(shippingFee) || 0) : 0;
  const grandTotalAmount = totalAmount + activeShippingFee;

  const buildOrderMessage = () => {
    const lines = cart.map((item) => {
      const opts = [item.selectedColor, item.selectedVariant].filter(Boolean).join(' / ');
      const suffix = opts ? ` (${opts})` : '';
      return `- ${getProductTitle(item)}${suffix} ×${item.quantity} = ${
        Number(item.price) * Number(item.quantity)
      } DH`;
    });
    return [
      t.waTitle(storeName),
      t.waCustomer(`${customer.firstName} ${customer.lastName}`.trim()),
      t.waPhone(customer.phone),
      customer.city ? t.waCity(customer.city) : null,
      '',
      t.waProducts,
      ...lines,
      t.waSubtotal(totalAmount),
      t.waShipping(activeShippingFee),
      t.waTotal(grandTotalAmount)
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleCopyMessage = async () => {
    if (cart.length === 0) return;
    try {
      await navigator.clipboard.writeText(buildOrderMessage());
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2000);
    } catch (_err) {
      setFormError('تعذر النسخ التلقائي.');
    }
  };

  const handleSendWhatsappOrder = (e) => {
    e.preventDefault();
    if (cart.length === 0) return setFormError(t.cartEmptyErr);
    if (!customer.firstName.trim() || !customer.phone.trim()) return setFormError(t.missingCustomerErr);
    if (!customer.confirmed) return setFormError(t.missingConfirmErr);
    setFormError('');

    const newOrder = {
      id: `NS-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toLocaleString('ar-MA'),
      status: 'جديدة',
      customer: {
        firstName: customer.firstName.trim(),
        lastName: customer.lastName.trim(),
        phone: customer.phone.trim(),
        city: customer.city.trim()
      },
      itemsCount: cartCount,
      total: grandTotalAmount
    };
    setOrdersLog((prev) => {
      const next = [newOrder, ...prev].slice(0, 150);
      writeJsonStorage(STORAGE_KEYS.orders, next);
      return next;
    });

    const digits = String(storeWhatsapp || '').replace(/[^\d]/g, '');
    const text = encodeURIComponent(buildOrderMessage());
    const url = digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
    try {
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (_err) {
      // ignore
    }
    setCart([]);
    setCustomer({ firstName: '', lastName: '', phone: '', city: '', confirmed: false });
    setIsCartOpen(false);
    showBanner(t.orderSentBanner);
  };

  const handleUnlockAdmin = (e) => {
    e.preventDefault();
    if (pinInput.trim() === String(adminPin || '').trim()) {
      setIsAdminUnlocked(true);
      setPinInput('');
      setFormError('');
    } else {
      setFormError(t.wrongPinErr);
    }
  };

  const handleGenerateNewDesc = () => {
    const colors = parseListInput(newProduct.colorsText);
    const variants = parseListInput(newProduct.variantsText);
    const desc = generateSmartDescription({
      name: newProduct.name,
      category: newProduct.category,
      colors,
      variants,
      storeName,
      lang: language
    });
    setNewProduct((prev) => ({ ...prev, description: desc }));
  };

  const handleGenerateAllDescriptions = () => {
    setProducts((prev) =>
      prev.map((p) => ({
        ...p,
        description: generateSmartDescription({
          name: p.name,
          category: p.category,
          colors: p.colors,
          variants: p.variants,
          storeName,
          lang: language
        })
      }))
    );
    showBanner('تم تحديث الوصف الذكي لجميع المنتجات.');
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    const priceNum = Number(newProduct.price);
    if (!newProduct.name.trim() || !Number.isFinite(priceNum) || priceNum <= 0) {
      setFormError(t.newProdErr);
      return;
    }
    const colors = parseListInput(newProduct.colorsText);
    const variants = parseListInput(newProduct.variantsText);
    const fallbackImg = categoryImages[newProduct.category] || INITIAL_PRODUCTS[0].image;
    const candidateImg = newProductImagePreview || newProduct.image;
    const imageUrl = isSafeUrl(candidateImg) ? candidateImg.trim() : fallbackImg;
    const id = `ns-${Date.now()}`;
    const desc =
      newProduct.description.trim() ||
      generateSmartDescription({
        name: newProduct.name,
        category: newProduct.category,
        colors,
        variants,
        storeName,
        lang: language
      });

    const item = {
      id,
      name: newProduct.name.trim(),
      price: priceNum,
      wholesalePrice: Number(newProduct.wholesalePrice) || Math.round(priceNum * 0.6),
      category: newProduct.category || 'الملابس',
      badge: (newProduct.badge || 'جديد').trim(),
      colors: colors.length ? colors : ['افتراضي'],
      variants: variants.length ? variants : ['قياسي'],
      description: desc,
      image: imageUrl,
      gallery: [imageUrl]
    };

    setProducts((prev) => [item, ...prev]);
    setCustomProductImages((prev) => ({ ...prev, [id]: imageUrl }));
    setNewProduct({
      name: '',
      price: '',
      wholesalePrice: '',
      category: newProduct.category,
      badge: '',
      colorsText: '',
      variantsText: '',
      description: '',
      image: ''
    });
    setNewProductImagePreview('');
    setFormError('');
    showBanner(`تمت إضافة "${item.name}".`);
  };

  const handleImportWholesale = (item) => {
    const id = `ns-ws-${Date.now()}`;
    const cat = item.category || 'أدوات التجميل';
    const img = categoryImages[cat] || INITIAL_PRODUCTS[0].image;
    const imported = {
      id,
      name: item.name,
      name_fr: item.name_fr,
      name_en: item.name_en,
      price: Number(item.suggestedPrice) || 149,
      wholesalePrice: Number(item.wholesalePrice) || 80,
      category: cat,
      badge: 'جملة',
      colors: item.colors || ['افتراضي'],
      variants: item.variants || ['قياسي'],
      description: generateSmartDescription({
        name: item.name,
        category: cat,
        colors: item.colors,
        variants: item.variants,
        storeName,
        lang: language
      }),
      image: img,
      gallery: [img]
    };
    setProducts((prev) => [imported, ...prev]);
    showBanner(`تم استيراد "${item.name}".`);
  };

  const handleImportRawWholesale = () => {
    const raw = wholesaleImportText.trim();
    if (!raw) return;
    try {
      let rows = [];
      if (raw.startsWith('[') || raw.startsWith('{')) {
        const parsed = JSON.parse(raw);
        rows = Array.isArray(parsed) ? parsed : parsed?.products || [];
      } else {
        rows = raw
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [name, category, wholesalePrice, suggestedPrice] = line
              .split(',')
              .map((s) => s.trim());
            return {
              name,
              category: CORE_CATEGORIES.includes(category) ? category : 'أدوات التجميل',
              wholesalePrice: Number(wholesalePrice) || 70,
              suggestedPrice: Number(suggestedPrice) || 149
            };
          });
      }
      const valid = rows.filter((r) => r && r.name);
      if (!valid.length) return setFormError('لم يتم العثور على منتجات صالحة.');
      valid.forEach((r) => handleImportWholesale(r));
      setWholesaleImportText('');
      setFormError('');
    } catch (_err) {
      setFormError('صيغة JSON/CSV غير صحيحة.');
    }
  };

  const handleAddSupplier = (e) => {
    e.preventDefault();
    if (!newSupplier.name.trim() || !isSafeUrl(newSupplier.url)) return;
    setSuppliers((prev) => [
      { id: `sup-${Date.now()}`, name: newSupplier.name.trim(), url: newSupplier.url.trim() },
      ...prev
    ]);
    setNewSupplier({ name: '', url: '' });
  };

  const handleExportCatalog = () => {
    const payload = { storeName, exportedAt: new Date().toISOString(), products };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nadashoop-catalog.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCatalogFile = async (e) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const list = Array.isArray(parsed) ? parsed : parsed?.products;
      if (Array.isArray(list) && list.length) {
        setProducts(list);
        showBanner(`تم استيراد ${list.length} منتج.`);
      }
    } finally {
      inputEl.value = '';
    }
  };

  return (
    <div
      dir={t.dir}
      className="min-h-screen bg-gradient-to-br from-[#F6EFEA] via-[#EFE2D8] to-[#E6D3C5] text-[#3B261D]"
    >
      <header className="sticky top-0 z-30 border-b border-[#D8C0B0]/80 bg-gradient-to-r from-[#462B20] via-[#6D4535] to-[#9D6B53] text-[#FBF5F1] shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => {
              setLogoTapCount((prev) => {
                const next = prev + 1;
                if (next >= 3) {
                  setFormError('');
                  setIsAdminOpen(true);
                  return 0;
                }
                return next;
              });
            }}
            className="flex items-center gap-3 rounded-2xl text-start focus:outline-none"
          >
            {isSafeUrl(customLogoUrl) ? (
              <img
                src={customLogoUrl}
                alt={storeName}
                className="h-12 w-12 rounded-2xl object-cover ring-2 ring-[#E8D5C7]/70"
              />
            ) : (
              <DefaultStoreLogo alt={storeName} />
            )}
            <div>
              <h1 className="text-lg font-extrabold text-[#FFFDFC]">{storeName}</h1>
              <p className="text-[11px] text-[#EEDCD1]">
                {instagramHandle} • {t.deliveryFast}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <select
              aria-label={t.languageLabel}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-xl border border-[#E8D5C7]/50 bg-[#3A231A] px-2.5 py-2 text-xs font-bold text-[#FFFDFC]"
            >
              <option value="ar">AR</option>
              <option value="fr">FR</option>
              <option value="en">EN</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setFormError('');
                setIsCartOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-[#E8D5C7]/60 bg-[#FFFDFC] px-3.5 py-2.5 text-xs font-extrabold text-[#5A382A]"
            >
              <ShoppingBag className="h-4 w-4 text-[#8B5943]" />
              <span>{t.cart}</span>
              <span className="rounded-full bg-[#EFE2D8] px-1.5 py-0.5 text-[11px]">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      {syncSuccessBanner && (
        <div className="mx-auto mt-3 max-w-6xl px-4">
          <div className="flex items-center gap-2 rounded-xl border border-[#C79A7B] bg-[#FFFDFC] px-4 py-2.5 text-xs font-semibold text-[#5A382A]">
            <CheckCircle2 className="h-4 w-4 text-[#8B5943]" />
            <span>{syncSuccessBanner}</span>
          </div>
        </div>
      )}

      <section className="mx-auto max-w-6xl px-4 pt-6 pb-4">
        <div className="rounded-3xl border border-[#E2CFC2] bg-[#FFFDFC] p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C0B0] bg-[#FAF3EE] px-3 py-1 text-[11px] font-bold text-[#7C4F3C]">
                <Sparkles className="h-3.5 w-3.5 text-[#9D6B53]" />
                <span>{t.badgeTagline}</span>
              </div>
              <h2 className="text-2xl font-black text-[#3B261D]">
                {t.heroTitlePrefix} {storeName}
              </h2>
              <p className="text-xs text-[#6E5346]">{t.heroDesc}</p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute top-1/2 end-3 h-4 w-4 -translate-y-1/2 text-[#8B5943]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-2xl border border-[#D8C0B0] bg-white py-2.5 pe-10 ps-3 text-sm text-[#3B261D]"
              />
            </div>
          </div>

          <div className="mt-5 flex gap-3 overflow-x-auto pb-2">
            {categoriesBar.map((cat) => {
              const count =
                cat === 'الكل'
                  ? products.length
                  : products.filter((p) => p.category === cat).length;
              const rawThumb =
                cat === 'الكل'
                  ? INITIAL_PRODUCTS[0].image
                  : categoryImages[cat] || DEFAULT_CATEGORY_IMAGES[cat] || INITIAL_PRODUCTS[0].image;
              const thumb =
                brokenImages[`cat-${cat}`] || !isSafeUrl(rawThumb)
                  ? INITIAL_PRODUCTS[0].image
                  : rawThumb;
              const active = selectedCategory === cat;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex min-w-[112px] shrink-0 flex-col items-center gap-2 rounded-2xl border p-3 transition ${
                    active
                      ? 'border-[#6D4535] bg-[#FAF3EE] ring-2 ring-[#6D4535]/30'
                      : 'border-[#E6D5C9] bg-white hover:bg-[#FAF3EE]'
                  }`}
                >
                  <img
                    src={thumb}
                    alt={getCategoryLabel(cat)}
                    onError={() => setBrokenImages((prev) => ({ ...prev, [`cat-${cat}`]: true }))}
                    className="h-14 w-14 rounded-full object-cover ring-2 ring-[#D8C0B0]"
                  />
                  <span className="text-xs font-extrabold text-[#3B261D]">{getCategoryLabel(cat)}</span>
                  <span className="rounded-full bg-[#EFE2D8] px-2 py-0.5 text-[10px] font-bold text-[#6D4535]">
                    {t.itemsCountLabel(count)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-8 px-4 pb-14">
        {groupedSections.map(([cat, list]) => (
          <section key={cat} className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-[#E2CFC2] bg-[#FFFDFC] px-4 py-3">
              <div>
                <h3 className="border-s-4 border-[#6D4535] ps-3 text-base font-black text-[#3B261D]">
                  {getCategoryLabel(cat)}
                </h3>
                {t.categoryMeta?.[cat] && (
                  <p className="ps-4 text-[11px] text-[#7A5E50]">{t.categoryMeta[cat]}</p>
                )}
              </div>
              {selectedCategory === 'الكل' && CORE_CATEGORIES.includes(cat) && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className="rounded-xl border border-[#D8C0B0] bg-[#FAF3EE] px-3 py-1.5 text-xs font-bold text-[#5E4235]"
                >
                  {t.viewAll(list.length)}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {list.map((product) => {
                const rawImgSrc = customProductImages[product.id] || product.image;
                const imgSrc =
                  brokenImages[product.id] || !isSafeUrl(rawImgSrc)
                    ? INITIAL_PRODUCTS[0].image
                    : rawImgSrc;
                return (
                  <article
                    key={product.id}
                    className="overflow-hidden rounded-2xl border border-[#E6D5C9] bg-[#FFFDFC] shadow-sm transition hover:shadow-md"
                  >
                    <button
                      type="button"
                      onClick={() => openProductDetail(product)}
                      className="relative block aspect-[4/3] w-full overflow-hidden bg-[#F3E8E0] text-start"
                    >
                      <img
                        src={imgSrc}
                        alt={getProductTitle(product)}
                        onError={() => setBrokenImages((prev) => ({ ...prev, [product.id]: true }))}
                        className="h-full w-full object-cover"
                      />
                      {product.badge && (
                        <span className="absolute top-2.5 start-2.5 rounded-full bg-[#6D4535] px-2.5 py-1 text-[10px] font-bold text-white">
                          {storeName} ✦ {product.badge}
                        </span>
                      )}
                    </button>

                    <div className="p-3.5">
                      <span className="text-[10px] font-bold text-[#9A6952]">
                        {getCategoryLabel(product.category)}
                      </span>
                      <button
                        type="button"
                        onClick={() => openProductDetail(product)}
                        className="mt-0.5 block text-start text-sm font-bold text-[#3B261D] hover:underline"
                      >
                        {getProductTitle(product)}
                      </button>
                      {product.description && (
                        <p className="mt-1 line-clamp-2 text-[11px] text-[#6E5346]">
                          {product.description}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-black text-[#8B5943]">{product.price} DH</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openProductDetail(product)}
                            className="flex items-center gap-1 rounded-xl border border-[#D8C0B0] bg-[#FAF3EE] px-2.5 py-1.5 text-[11px] font-bold text-[#5E4235]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>{t.detailsBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => addToCart(product)}
                            className="rounded-xl bg-[#6F4635] px-3 py-1.5 text-[11px] font-extrabold text-white"
                          >
                            {t.addToCart}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </main>

      {activeProductDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1912]/70 p-4"
          onClick={() => setActiveProductDetail(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#FFFDFB] p-5 text-[#3B261D]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-extrabold">{getProductTitle(activeProductDetail)}</h3>
              <button type="button" onClick={() => setActiveProductDetail(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-2">
                {(() => {
                  const imgs = Array.from(
                    new Set(
                      [
                        customProductImages[activeProductDetail.id] || activeProductDetail.image,
                        ...(activeProductDetail.gallery || [])
                      ].filter(isSafeUrl)
                    )
                  );
                  const currentImg = imgs[detailImageIndex] || imgs[0] || INITIAL_PRODUCTS[0].image;
                  return (
                    <>
                      <img
                        src={currentImg}
                        alt={getProductTitle(activeProductDetail)}
                        className="aspect-square w-full rounded-2xl object-cover"
                      />
                      {imgs.length > 1 && (
                        <div className="flex gap-2">
                          {imgs.map((src, idx) => (
                            <button
                              key={src}
                              type="button"
                              onClick={() => setDetailImageIndex(idx)}
                              className={`h-14 w-14 overflow-hidden rounded-xl border ${
                                detailImageIndex === idx
                                  ? 'border-[#6F4635] ring-2 ring-[#6F4635]'
                                  : ''
                              }`}
                            >
                              <img src={src} alt="" className="h-full w-full object-cover" />
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>

              <div className="space-y-4">
                <p className="text-xl font-black text-[#8B5943]">{activeProductDetail.price} DH</p>
                <p className="text-xs leading-relaxed text-[#5E4235]">
                  {activeProductDetail.description}
                </p>

                <div>
                  <p className="mb-1.5 text-xs font-bold">{t.colorLabel}</p>
                  <div className="flex flex-wrap gap-2">
                    {(activeProductDetail.colors || ['افتراضي']).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setDetailColor(c)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
                          detailColor === c
                            ? 'border-[#6F4635] bg-[#6F4635] text-white'
                            : 'bg-[#FAF3EE]'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-xs font-bold">{t.variantLabel}</p>
                  <div className="flex flex-wrap gap-2">
                    {(activeProductDetail.variants || ['قياسي']).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setDetailVariant(v)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
                          detailVariant === v
                            ? 'border-[#6F4635] bg-[#6F4635] text-white'
                            : 'bg-[#FAF3EE]'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeProductDetail, {
                      color: detailColor,
                      variant: detailVariant
                    });
                    setActiveProductDetail(null);
                  }}
                  className="w-full rounded-2xl bg-[#6F4635] py-3 text-sm font-extrabold text-white"
                >
                  {t.addToCart}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1912]/65 p-4"
          onClick={() => setIsCartOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#FFFDFB] p-5 text-[#3B261D]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold">{t.cartTitle}</h3>
              <button type="button" onClick={() => setIsCartOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {cart.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#7A5E50]">{t.cartEmpty}</div>
            ) : (
              <form onSubmit={handleSendWhatsappOrder} className="mt-4 space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.cartKey}
                    className="flex items-center justify-between rounded-2xl bg-[#FAF3EE] p-3"
                  >
                    <div>
                      <p className="text-sm font-bold">{getProductTitle(item)}</p>
                      <p className="text-[11px] text-[#7A5E50]">
                        {[item.selectedColor, item.selectedVariant].filter(Boolean).join(' • ')}{' '}
                        • {item.price} {t.unitPriceSuffix}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item.cartKey, -1)}
                        className="rounded-lg bg-[#E6D3C6] p-2"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.cartKey, 1)}
                        className="rounded-lg bg-[#E6D3C6] p-2"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateQty(item.cartKey, -item.quantity)}
                        className="rounded-lg p-2 text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder={t.firstNamePh}
                    value={customer.firstName}
                    onChange={(e) => setCustomer({ ...customer, firstName: e.target.value })}
                    className="rounded-xl border px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder={t.lastNamePh}
                    value={customer.lastName}
                    onChange={(e) => setCustomer({ ...customer, lastName: e.target.value })}
                    className="rounded-xl border px-3 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    placeholder={t.phonePh}
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    className="rounded-xl border px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder={t.cityPh}
                    value={customer.city}
                    onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                    className="rounded-xl border px-3 py-2 text-sm"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={customer.confirmed}
                    onChange={(e) => setCustomer({ ...customer, confirmed: e.target.checked })}
                  />
                  <span>{t.confirmOrderLabel}</span>
                </label>

                {formError && <p className="text-xs font-semibold text-rose-600">{formError}</p>}

                <div className="flex justify-between border-t pt-2 text-sm font-black">
                  <span>{t.grandTotal}</span>
                  <span>{grandTotalAmount} DH</span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold"
                  >
                    <Copy className="h-4 w-4" />
                    {copiedMessage ? t.copied : t.copyMsg}
                  </button>
                  <button
                    type="submit"
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-extrabold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {t.sendWhatsapp}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {isAdminOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1912]/65 p-4"
          onClick={() => setIsAdminOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#FFFDFB] p-5 text-[#3B261D]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Store className="h-5 w-5 text-[#8B5943]" />
                <h3 className="font-extrabold">
                  {t.adminTitlePrefix} {storeName}
                </h3>
              </div>
              <button type="button" onClick={() => setIsAdminOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {!isAdminUnlocked ? (
              <form onSubmit={handleUnlockAdmin} className="mt-6 max-w-sm space-y-3">
                <p className="text-sm">{t.adminPrompt}</p>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••••"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                />
                {formError && <p className="text-xs font-semibold text-rose-600">{formError}</p>}
                <button
                  type="submit"
                  className="rounded-xl bg-[#6F4635] px-5 py-2.5 text-sm font-extrabold text-white"
                >
                  {t.unlockAdmin}
                </button>
              </form>
            ) : (
              <div className="mt-4 space-y-5">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'orders', label: t.tabOrders(ordersLog.length) },
                    { id: 'products', label: t.tabProducts(products.length) },
                    { id: 'wholesale', label: t.tabWholesale },
                    { id: 'settings', label: t.tabSettings }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setFormError('');
                        setAdminTab(tab.id);
                      }}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                        adminTab === tab.id ? 'bg-[#6F4635] text-white' : 'border bg-[#FAF3EE]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {adminTab === 'orders' && (
                  <div className="space-y-2">
                    {ordersLog.length === 0 ? (
                      <p className="rounded-2xl bg-[#FAF3EE] p-6 text-center text-xs">{t.noOrders}</p>
                    ) : (
                      ordersLog.map((order) => (
                        <div
                          key={order.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF3EE] p-3.5 text-xs"
                        >
                          <div>
                            <p className="font-extrabold text-[#8B5943]">
                              {order.id} • {order.createdAt}
                            </p>
                            <p>
                              {order.customer?.firstName} {order.customer?.lastName} —{' '}
                              {order.customer?.phone}
                            </p>
                            <p>
                              {t.itemsCountLabel(order.itemsCount)} • {order.total} DH
                            </p>
                          </div>
                          <select
                            value={order.status}
                            onChange={(e) =>
                              setOrdersLog((prev) => {
                                const next = prev.map((o) =>
                                  o.id === order.id ? { ...o, status: e.target.value } : o
                                );
                                writeJsonStorage(STORAGE_KEYS.orders, next);
                                return next;
                              })
                            }
                            className="rounded-xl border bg-white px-3 py-1.5 text-xs"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {t.statusMap?.[st] || st}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {adminTab === 'products' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#FAF3EE] p-3">
                      <button
                        type="button"
                        onClick={handleExportCatalog}
                        className="rounded-xl border bg-white px-3 py-1.5 text-xs font-bold"
                      >
                        {t.exportCatalog}
                      </button>
                      <label className="cursor-pointer rounded-xl border bg-white px-3 py-1.5 text-xs font-bold">
                        {t.importCatalog}
                        <input
                          type="file"
                          accept="application/json"
                          className="hidden"
                          onChange={handleImportCatalogFile}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleGenerateAllDescriptions}
                        className="rounded-xl bg-[#462B20] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        {t.autoDescAllBtn}
                      </button>
                    </div>

                    <form
                      onSubmit={handleAddProduct}
                      className="grid grid-cols-1 gap-2.5 rounded-2xl bg-[#FAF3EE] p-4 sm:grid-cols-2"
                    >
                      <input
                        type="text"
                        placeholder={t.newProdNamePh}
                        value={newProduct.name}
                        onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                        className="rounded-xl border bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="number"
                        placeholder={t.newProdPricePh}
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                        className="rounded-xl border bg-white px-3 py-2 text-xs"
                      />
                      <select
                        value={newProduct.category}
                        onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                        className="rounded-xl border bg-white px-3 py-2 text-xs"
                      >
                        {CORE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder={t.newProdColorsPh}
                        value={newProduct.colorsText}
                        onChange={(e) => setNewProduct({ ...newProduct, colorsText: e.target.value })}
                        className="rounded-xl border bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder={t.newProdVariantsPh}
                        value={newProduct.variantsText}
                        onChange={(e) =>
                          setNewProduct({ ...newProduct, variantsText: e.target.value })
                        }
                        className="rounded-xl border bg-white px-3 py-2 text-xs"
                      />
                      <select
                        value={studioFrameMode}
                        onChange={(e) => setStudioFrameMode(e.target.value)}
                        className="rounded-xl border bg-white px-3 py-2 text-xs"
                      >
                        <option value="none">{t.studioFrameNone}</option>
                        <option value="mocha">{t.studioFrameMocha}</option>
                        <option value="gold">{t.studioFrameGold}</option>
                      </select>
                      <input
                        type="url"
                        placeholder={t.newProdImgPh}
                        value={newProduct.image}
                        onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                        className="rounded-xl border bg-white px-3 py-2 text-xs"
                      />
                      <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border bg-white px-3 py-2 text-xs font-bold">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{t.studioFrameLabel}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleNewProductFileUpload}
                        />
                      </label>
                      <div className="col-span-full flex gap-2">
                        <textarea
                          rows={2}
                          placeholder="الوصف التلقائي أو اليدوي..."
                          value={newProduct.description}
                          onChange={(e) =>
                            setNewProduct({ ...newProduct, description: e.target.value })
                          }
                          className="flex-1 rounded-xl border bg-white px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={handleGenerateNewDesc}
                          className="rounded-xl border border-[#6F4635] bg-white px-3 py-2 text-xs font-bold text-[#6F4635]"
                        >
                          {t.autoDescBtn}
                        </button>
                      </div>
                      {formError && (
                        <p className="col-span-full text-xs font-semibold text-rose-600">
                          {formError}
                        </p>
                      )}
                      <button
                        type="submit"
                        className="col-span-full rounded-xl bg-[#6F4635] py-2 text-xs font-extrabold text-white"
                      >
                        {t.addProductBtn}
                      </button>
                    </form>

                    <div className="space-y-2">
                      {products.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between rounded-xl bg-[#FAF3EE] px-3 py-2 text-xs"
                        >
                          <div>
                            <p className="font-bold">{p.name}</p>
                            <p className="text-[#7A5E50]">
                              {p.category} • {p.price} DH
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setProducts((prev) => prev.filter((x) => x.id !== p.id))}
                            className="p-2 text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminTab === 'wholesale' && (
                  <div className="space-y-4">
                    <div className="space-y-2 rounded-2xl bg-[#FAF3EE] p-4">
                      <p className="text-xs font-extrabold">{t.suppliersTitle}</p>
                      <form onSubmit={handleAddSupplier} className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          placeholder="اسم المزود"
                          value={newSupplier.name}
                          onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
                          className="flex-1 rounded-xl border bg-white px-3 py-2 text-xs"
                        />
                        <input
                          type="url"
                          placeholder="https://..."
                          value={newSupplier.url}
                          onChange={(e) => setNewSupplier({ ...newSupplier, url: e.target.value })}
                          className="flex-1 rounded-xl border bg-white px-3 py-2 text-xs"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-[#6F4635] px-4 py-2 text-xs font-bold text-white"
                        >
                          +
                        </button>
                      </form>
                      <div className="flex flex-wrap gap-2">
                        {suppliers.map((s) => (
                          <a
                            key={s.id}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl border bg-white px-3 py-1.5 text-xs font-bold"
                          >
                            <Globe className="h-3.5 w-3.5" />
                            <span>{s.name}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 rounded-2xl bg-[#FAF3EE] p-4">
                      <textarea
                        rows={3}
                        value={wholesaleImportText}
                        onChange={(e) => setWholesaleImportText(e.target.value)}
                        placeholder={t.importJsonCsvPlaceholder}
                        className="w-full rounded-xl border bg-white px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleImportRawWholesale}
                        className="rounded-xl bg-[#462B20] px-4 py-2 text-xs font-bold text-white"
                      >
                        {t.importJsonCsvBtn}
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {WHOLESALER_FEED_ITEMS.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-2xl bg-[#FAF3EE] p-3.5 text-xs"
                        >
                          <div>
                            <p className="font-bold">{item.name}</p>
                            <p className="text-[#7A5E50]">
                              {item.supplier} • {item.category} • {item.wholesalePrice} →{' '}
                              {item.suggestedPrice} DH
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleImportWholesale(item)}
                            className="rounded-xl bg-[#6F4635] px-3 py-1.5 font-extrabold text-white"
                          >
                            {t.importWholesaleBtn}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminTab === 'settings' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs">{t.languageLabel}</label>
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="w-full rounded-xl border px-3 py-2 text-sm"
                        >
                          <option value="ar">العربية (RTL)</option>
                          <option value="fr">Français (LTR)</option>
                          <option value="en">English (LTR)</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs">{t.storeNameLabel}</label>
                        <input
                          type="text"
                          value={storeName}
                          onChange={(e) => setStoreName(e.target.value)}
                          className="w-full rounded-xl border px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs">{t.whatsappLabel}</label>
                        <input
                          type="text"
                          value={storeWhatsapp}
                          onChange={(e) => setStoreWhatsapp(e.target.value)}
                          className="w-full rounded-xl border px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs">{t.instagramLabel}</label>
                        <input
                          type="text"
                          value={instagramHandle}
                          onChange={(e) => setInstagramHandle(e.target.value)}
                          className="w-full rounded-xl border px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs">{t.shippingFeeLabel}</label>
                        <input
                          type="number"
                          min="0"
                          value={shippingFee}
                          onChange={(e) => setShippingFee(e.target.value)}
                          className="w-full rounded-xl border px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs">{t.logoLabel}</label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="w-full rounded-xl border px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 rounded-2xl bg-[#FAF3EE] p-4">
                      <p className="text-xs font-extrabold">{t.categoryImagesTitle}</p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {CORE_CATEGORIES.map((cat) => (
                          <div
                            key={cat}
                            className="flex items-center justify-between gap-2 rounded-xl border bg-white p-2.5"
                          >
                            <div className="flex items-center gap-2">
                              <img
                                src={categoryImages[cat] || DEFAULT_CATEGORY_IMAGES[cat]}
                                alt={cat}
                                className="h-10 w-10 rounded-full object-cover"
                              />
                              <span className="text-xs font-bold">{cat}</span>
                            </div>
                            <label className="cursor-pointer rounded-lg border bg-[#FAF3EE] px-2.5 py-1.5 text-[11px] font-bold">
                              تغيير
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleCategoryImageUpload(cat, e)}
                              />
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between border-t pt-3">
                  <span className="flex items-center gap-1.5 text-xs">
                    <Package className="h-4 w-4 text-[#8B5943]" />
                    {hasCloudinaryUpload ? t.cloudEnabled : t.localEnabled}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAdminUnlocked(false)}
                    className="rounded-xl border px-4 py-2 text-xs font-semibold"
                  >
                    {t.lockAdmin}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
