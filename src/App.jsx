
import React, { useEffect, useMemo, useState } from 'react';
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
  Store
} from 'lucide-react';

// التحقق من صحة الروابط الآمنة فقط لتفادي روابط خطيرة مثل javascript:
const isSafeUrl = (value) => {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  );
};

// قراءة متغيرات البيئة بأمان لتفادي مشاكل import.meta في بيئات التجميع القديمة
const getSafeEnv = () => {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.__VITE_ENV__) {
      return globalThis.__VITE_ENV__;
    }
  } catch (_err) {
    // تجاهل
  }
  try {
    if (typeof process !== 'undefined' && process && process.env) {
      return process.env;
    }
  } catch (_err) {
    // تجاهل
  }
  return {};
};

const STORAGE_KEYS = {
  logo: 'nadashoop_custom_logo_v1',
  productImages: 'nadashoop_custom_images_v1',
  orders: 'nadashoop_orders_v1',
  settings: 'nadashoop_settings_v1',
  products: 'nadashoop_products_v1'
};

const INITIAL_PRODUCTS = [
  {
    id: 'ns-1',
    name: 'ساعة ذكية NADASHOOP Pro',
    name_fr: 'Montre connectée NADASHOOP Pro',
    name_en: 'NADASHOOP Pro Smart Watch',
    price: 249,
    wholesalePrice: 155,
    category: 'الساعات',
    badge: 'الأكثر مبيعاً',
    badge_fr: 'Best-seller',
    badge_en: 'Best seller',
    description:
      'ساعة ذكية NADASHOOP Pro ضمن تشكيلة الساعات بجودة عالية وتصميم أنيق عملي للاستعمال اليومي. متوفرة الآن في NADASHOOP مع توصيل سريع والدفع عند الاستلام.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ns-2',
    name: 'عباية سوداء أنيقة مطرزة',
    name_fr: 'Abaya noire élégante',
    name_en: 'Elegant Black Abaya',
    price: 299,
    wholesalePrice: 180,
    category: 'الملابس',
    badge: 'جديد',
    badge_fr: 'Nouveau',
    badge_en: 'New',
    description:
      'عباية سوداء أنيقة مطرزة ضمن تشكيلة الملابس بجودة عالية وتصميم أنيق عملي للاستعمال اليومي. متوفرة الآن في NADASHOOP مع توصيل سريع والدفع عند الاستلام.',
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ns-3',
    name: 'طقم مكياج متكامل Matte Glow',
    name_fr: 'Coffret maquillage Matte Glow',
    name_en: 'Matte Glow Makeup Set',
    price: 189,
    wholesalePrice: 105,
    category: 'المكياج',
    badge: 'مختار',
    badge_fr: 'Sélection',
    badge_en: 'Picked',
    description:
      'طقم مكياج متكامل Matte Glow ضمن تشكيلة المكياج بجودة عالية وتصميم أنيق عملي للاستعمال اليومي. متوفرة الآن في NADASHOOP مع توصيل سريع والدفع عند الاستلام.',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ns-4',
    name: 'طقم فرش وأدوات التجميل الاحترافية',
    name_fr: 'Kit pinceaux et outils beauté',
    name_en: 'Pro Beauty Tools & Brushes Kit',
    price: 139,
    wholesalePrice: 75,
    category: 'أدوات التجميل',
    badge: 'عملي',
    badge_fr: 'Pratique',
    badge_en: 'Practical',
    description:
      'طقم فرش وأدوات التجميل الاحترافية ضمن تشكيلة أدوات التجميل بجودة عالية وتصميم أنيق عملي للاستعمال اليومي. متوفرة الآن في NADASHOOP مع توصيل سريع والدفع عند الاستلام.',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ns-5',
    name: 'عقد وخاتم مطلي بالذهب الفاخر',
    name_fr: 'Parure collier et bague dorée',
    name_en: 'Luxury Gold-Plated Jewelry Set',
    price: 169,
    wholesalePrice: 90,
    category: 'المجوهرات',
    badge: 'راقي',
    badge_fr: 'Chic',
    badge_en: 'Elegant',
    description:
      'عقد وخاتم مطلي بالذهب الفاخر ضمن تشكيلة المجوهرات بجودة عالية وتصميم أنيق عملي للاستعمال اليومي. متوفرة الآن في NADASHOOP مع توصيل سريع والدفع عند الاستلام.',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80'
  }
];

const STORE_SECTIONS = ['الملابس', 'المكياج', 'الساعات', 'أدوات التجميل', 'المجوهرات'];

const SECTION_META = {
  الكل: {
    subtitle: 'جميع التشكيلات المختارة',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=300&q=80'
  },
  الملابس: {
    subtitle: 'أزياء عصرية وعبايات راقية',
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=300&q=80'
  },
  المكياج: {
    subtitle: 'لمسات جمالية تدوم طويلاً',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=300&q=80'
  },
  الساعات: {
    subtitle: 'أناقة ودقة في كل لحظة',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80'
  },
  'أدوات التجميل': {
    subtitle: 'عناية احترافية لبشرتك',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=300&q=80'
  },
  المجوهرات: {
    subtitle: 'قطع فاخرة تزيدك تألقاً',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=300&q=80'
  }
};

const WHOLESALER_FEED_ITEMS = [
  {
    id: 'ws-1',
    name: 'ساعة رياضية GPS',
    name_fr: 'Montre sport GPS',
    name_en: 'GPS Sports Watch',
    supplier: 'مخزن الدار البيضاء',
    supplier_fr: 'Entrepôt Casablanca',
    supplier_en: 'Casablanca Hub',
    wholesalePrice: 140,
    suggestedPrice: 249
  },
  {
    id: 'ws-2',
    name: 'سماعات ANC رياضية',
    name_fr: 'Écouteurs sport ANC',
    name_en: 'ANC Sport Earbuds',
    supplier: 'مخزن طنجة',
    supplier_fr: 'Entrepôt Tanger',
    supplier_en: 'Tangier Hub',
    wholesalePrice: 110,
    suggestedPrice: 199
  },
  {
    id: 'ws-3',
    name: 'حقيبة لابتوب مضادة للصدمات',
    name_fr: 'Sac PC antichoc',
    name_en: 'Shockproof Laptop Bag',
    supplier: 'مخزن الرباط',
    supplier_fr: 'Entrepôt Rabat',
    supplier_en: 'Rabat Hub',
    wholesalePrice: 95,
    suggestedPrice: 179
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
      'اختر منتجاتك، أضفها إلى السلة، وأرسل طلبيتك مباشرة عبر واتساب مع تسجيلها في لوحة المتجر.',
    searchPlaceholder: 'ابحث عن منتج...',
    categoriesAria: 'تصنيفات المنتجات',
    allCategories: 'الكل',
    noProducts: 'لا توجد منتجات مطابقة للبحث الحالي.',
    resetFilters: 'إعادة عرض كل المنتجات',
    addToCart: 'أضف للسلة',
    addedToCart: (name) => `تمت إضافة "${name}" إلى السلة.`,
    cartTitle: 'سلة المشتريات',
    closeCart: 'إغلاق السلة',
    cartEmpty: 'السلة فارغة حالياً.',
    unitPriceSuffix: 'DH للوحدة',
    decreaseQty: 'إنقاص الكمية',
    increaseQty: 'زيادة الكمية',
    removeItem: 'حذف المنتج من السلة',
    firstNamePh: 'الاسم *',
    lastNamePh: 'النسب',
    phonePh: 'رقم الهاتف *',
    cityPh: 'المدينة',
    confirmOrderLabel: 'أؤكد صحة معلوماتي وأرغب في إرسال الطلبية عبر واتساب.',
    subtotal: 'مجموع المنتجات:',
    shipping: 'التوصيل:',
    grandTotal: 'المجموع الإجمالي:',
    copyMsg: 'نسخ الرسالة',
    copied: 'تم النسخ',
    copyFailed: 'تعذر النسخ التلقائي، يمكنك نسخ النص يدوياً.',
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
    closeAdmin: 'إغلاق لوحة التاجر',
    adminPrompt: 'أدخل الرمز السري لفتح لوحة التاجر.',
    adminPinAria: 'الرمز السري للوحة التاجر',
    wrongPinErr: 'الرمز السري غير صحيح.',
    unlockAdmin: 'فتح اللوحة',
    lockAdmin: 'قفل اللوحة',
    tabOrders: (n) => `الطلبيات (${n})`,
    tabProducts: (n) => `المنتجات (${n})`,
    tabWholesale: 'الجملة',
    tabSettings: 'الإعدادات',
    noOrders: 'لا توجد طلبيات مسجلة بعد.',
    itemsCountLabel: (n) => `${n} منتج`,
    exportCatalog: 'تصدير الكتالوج (JSON)',
    importCatalog: 'استيراد كتالوج',
    exportSuccess: 'تم تصدير ملف الكتالوج بنجاح.',
    exportFailed: 'تعذر تصدير الكتالوج.',
    importInvalidFile: 'ملف الكتالوج غير صالح.',
    importNoValid: 'لم يتم العثور على منتجات صالحة في الملف.',
    importSuccess: (n) => `تم استيراد ${n} منتج بنجاح.`,
    importReadFailed: 'تعذر قراءة ملف الكتالوج.',
    newProdNamePh: 'اسم المنتج *',
    newProdPricePh: 'ثمن البيع (DH) *',
    newProdCatPh: 'التصنيف',
    newProdImgPh: 'رابط صورة (اختياري)',
    newProdErr: 'أدخل اسم المنتج وثمناً صحيحاً.',
    addProductBtn: 'إضافة منتج جديد',
    productAdded: (name) => `تمت إضافة "${name}" إلى المتجر.`,
    deleteProductAria: 'حذف المنتج',
    productDeleted: 'تم حذف المنتج.',
    wholesaleMeta: (sup, ws, sug) => `${sup} • جملة: ${ws} DH • مقترح: ${sug} DH`,
    importWholesaleBtn: 'استيراد للمتجر',
    wholesaleExists: (name) => `"${name}" موجود مسبقاً في المتجر.`,
    wholesaleImported: (name) => `تم استيراد "${name}" إلى المتجر.`,
    badgeAdded: 'مضاف',
    badgeImported: 'مستورد',
    storeNameLabel: 'اسم المتجر',
    whatsappLabel: 'رقم واتساب',
    instagramLabel: 'حساب إنستغرام',
    shippingFeeLabel: 'ثمن التوصيل (DH)',
    logoLabel: 'شعار المتجر (اللوغو)',
    logoTooBig: 'حجم صورة اللوغو كبير بزاف (الحد الأقصى 6MB).',
    logoCloudOk: 'تم رفع اللوغو سحابياً بنجاح.',
    logoLocalOk: 'تم حفظ اللوغو محلياً.',
    logoErr: 'وقع خطأ أثناء معالجة شعار المتجر.',
    prodImgTooBig: 'حجم صورة المنتج كبير بزاف (الحد الأقصى 8MB).',
    prodImgCloudOk: 'تم تحديث صورة المنتج سحابياً.',
    prodImgLocalOk: 'تم تحديث صورة المنتج محلياً.',
    prodImgErr: 'تعذر تحديث صورة المنتج.',
    cloudEnabled: 'رفع سحابي مفعّل',
    localEnabled: 'وضع التخزين المحلي مفعّل',
    statusMap: {
      جديدة: 'جديدة',
      'قيد التجهيز': 'قيد التجهيز',
      'في الطريق': 'في الطريق',
      'تم التسليم': 'تم التسليم',
      ملغاة: 'ملغاة'
    },
    categoryMap: {
      الملابس: 'الملابس',
      المكياج: 'المكياج',
      الساعات: 'الساعات',
      'أدوات التجميل': 'أدوات التجميل',
      المجوهرات: 'المجوهرات',
      إلكترونيات: 'إلكترونيات',
      صوتيات: 'صوتيات',
      إكسسوارات: 'إكسسوارات',
      أزياء: 'أزياء',
      المنزل: 'المنزل',
      عناية: 'عناية',
      'جملة مختارة': 'جملة مختارة'
    }
  }
};

const THEME_GRADIENTS = {
  page: [
    {
      id: 'mocha-cream',
      css: 'linear-gradient(135deg, #F6EFEA 0%, #EFE2D8 55%, #E6D3C5 100%)',
      textColor: '#3B261D'
    },
    {
      id: 'rose-gold',
      css: 'linear-gradient(135deg, #FDF4F0 0%, #F7E2DA 55%, #EAD0C5 100%)',
      textColor: '#3A231D'
    },
    {
      id: 'royal-night',
      css: 'linear-gradient(135deg, #161214 0%, #261B20 55%, #382528 100%)',
      textColor: '#F8EFEA'
    },
    {
      id: 'emerald-sand',
      css: 'linear-gradient(135deg, #EEF6F3 0%, #DCECE6 55%, #CFE3DC 100%)',
      textColor: '#1B332C'
    }
  ],
  accent: [
    {
      id: 'espresso-copper',
      css: 'linear-gradient(90deg, #462B20 0%, #6D4535 52%, #9D6B53 100%)'
    },
    {
      id: 'sunset-gold',
      css: 'linear-gradient(90deg, #5A2E1C 0%, #9E5A38 55%, #D49A5A 100%)'
    },
    {
      id: 'berry-plum',
      css: 'linear-gradient(90deg, #3B1D2E 0%, #6B334E 55%, #9B566E 100%)'
    },
    {
      id: 'ocean-teal',
      css: 'linear-gradient(90deg, #133B36 0%, #1F6158 55%, #2E8A7D 100%)'
    }
  ],
  text: [
    { id: 'auto', value: '' },
    { id: 'espresso', value: '#3B261D' },
    { id: 'charcoal', value: '#1E1B1A' },
    { id: 'ivory', value: '#FAF3EE' },
    { id: 'gold-text', value: '#E8C58E' }
  ]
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
    // تجاهل أخطاء التخزين المحلي
  }
};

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
        pageGradientId: 'mocha-cream',
        accentGradientId: 'espresso-copper',
        textColorId: 'auto',
        language: 'ar'
      }),
    []
  );

  const [storeName, setStoreName] = useState(savedSettings.storeName || 'NADASHOOP');
  const [storeWhatsapp, setStoreWhatsapp] = useState(savedSettings.storeWhatsapp || '212701690997');
  const [instagramHandle, setInstagramHandle] = useState(savedSettings.instagramHandle || '@nadashoop.ma');
  const [adminPin, setAdminPin] = useState(savedSettings.adminPin || 'nada&ziko2024');
  const [shippingFee, setShippingFee] = useState(
    Number.isFinite(Number(savedSettings.shippingFee)) ? Number(savedSettings.shippingFee) : 25
  );
  const [cloudNameInput, setCloudNameInput] = useState(savedSettings.cloudinaryCloudName || envCloudName);
  const [uploadPresetInput, setUploadPresetInput] = useState(savedSettings.cloudinaryUploadPreset || envUploadPreset);
  const [pageGradientId, setPageGradientId] = useState(savedSettings.pageGradientId || 'mocha-cream');
  const [accentGradientId, setAccentGradientId] = useState(savedSettings.accentGradientId || 'espresso-copper');
  const [textColorId, setTextColorId] = useState(savedSettings.textColorId || 'auto');
  const [pinInput, setPinInput] = useState('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);

  const t = UI_TRANSLATIONS.ar;
  const formatCategory = (cat) => (cat === 'الكل' ? t.allCategories : t.categoryMap?.[cat] || cat);
  const formatStatus = (st) => t.statusMap?.[st] || st;

  const [products, setProducts] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_PRODUCTS;
  });

  const [customLogoUrl, setCustomLogoUrl] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.logo);
      return saved && isSafeUrl(saved) ? saved : '';
    } catch (_err) {
      return '';
    }
  });

  const [customProductImages, setCustomProductImages] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.productImages, {});
    return saved && typeof saved === 'object' ? saved : {};
  });

  const activeCloudName = String(cloudNameInput || envCloudName || '').trim();
  const activeUploadPreset = String(uploadPresetInput || envUploadPreset || '').trim();
  const hasCloudinaryUpload = Boolean(activeCloudName && activeUploadPreset);

  const activePageGradient = useMemo(
    () => THEME_GRADIENTS.page.find((g) => g.id === pageGradientId) || THEME_GRADIENTS.page[0],
    [pageGradientId]
  );
  const activeAccentGradient = useMemo(
    () => THEME_GRADIENTS.accent.find((g) => g.id === accentGradientId) || THEME_GRADIENTS.accent[0],
    [accentGradientId]
  );
  const activeTextOption = useMemo(
    () => THEME_GRADIENTS.text.find((opt) => opt.id === textColorId) || THEME_GRADIENTS.text[0],
    [textColorId]
  );
  const resolvedTextColor = activeTextOption.value || activePageGradient.textColor;

  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState('orders');
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [formError, setFormError] = useState('');
  const [syncSuccessBanner, setSyncSuccessBanner] = useState('');
  const [, setLogoTapCount] = useState(0);

  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    city: '',
    confirmed: false
  });

  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    wholesalePrice: '',
    category: 'الملابس',
    badge: '',
    description: '',
    image: ''
  });
  const [newProductImagePreview, setNewProductImagePreview] = useState('');
  const [brokenImages, setBrokenImages] = useState({});

  const [ordersLog, setOrdersLog] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.orders, []);
    return Array.isArray(saved) ? saved : [];
  });

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.settings, {
      storeName: String(storeName || 'NADASHOOP').slice(0, 60),
      storeWhatsapp: String(storeWhatsapp || '').replace(/[^\d]/g, '').slice(0, 20),
      instagramHandle: String(instagramHandle || '').slice(0, 40),
      adminPin: String(adminPin || 'nada&ziko2024').slice(0, 24),
      shippingFee: Number.isFinite(Number(shippingFee)) && Number(shippingFee) >= 0 ? Number(shippingFee) : 25,
      cloudinaryCloudName: String(cloudNameInput || '').trim().slice(0, 80),
      cloudinaryUploadPreset: String(uploadPresetInput || '').trim().slice(0, 80),
      pageGradientId,
      accentGradientId,
      textColorId,
      language: 'ar'
    });
  }, [
    storeName,
    storeWhatsapp,
    instagramHandle,
    adminPin,
    shippingFee,
    cloudNameInput,
    uploadPresetInput,
    pageGradientId,
    accentGradientId,
    textColorId
  ]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.productImages, customProductImages);
  }, [customProductImages]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsCartOpen(false);
        setIsAdminOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    if (isCartOpen || isAdminOpen) document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isCartOpen, isAdminOpen]);

  const showBanner = (text) => {
    setSyncSuccessBanner(text);
    setTimeout(() => setSyncSuccessBanner(''), 3200);
  };

  const uploadImageToCloudOrLocal = async (dataUrl, folder = 'nadashoop') => {
    if (!hasCloudinaryUpload || !dataUrl || !dataUrl.startsWith('data:image/')) {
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
      if (!response.ok) return { url: dataUrl, isCloud: false };
      const data = await response.json();
      if (data && isSafeUrl(data.secure_url)) return { url: data.secure_url, isCloud: true };
      return { url: dataUrl, isCloud: false };
    } catch (_err) {
      return { url: dataUrl, isCloud: false };
    }
  };

  const compressImageFile = (file, maxDim, quality) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read_failed'));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error('decode_failed'));
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            const scale = Math.min(maxDim / img.width, maxDim / img.height, 1);
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('canvas_failed'));
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', quality));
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
    if (file.size > 6 * 1024 * 1024) {
      setFormError(t.logoTooBig);
      inputEl.value = '';
      return;
    }
    setFormError('');
    try {
      const compressed = await compressImageFile(file, 240, 0.75);
      const uploaded = await uploadImageToCloudOrLocal(compressed, 'nadashoop/logo');
      const finalUrl = uploaded.url || compressed;
      setCustomLogoUrl(finalUrl);
      try {
        localStorage.setItem(STORAGE_KEYS.logo, finalUrl);
      } catch (_err) {
        // تجاهل
      }
      showBanner(uploaded.isCloud ? t.logoCloudOk : t.logoLocalOk);
    } catch (_err) {
      setFormError(t.logoErr);
    } finally {
      inputEl.value = '';
    }
  };

  const handleProductImageUpload = async (productId, e) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setFormError(t.prodImgTooBig);
      inputEl.value = '';
      return;
    }
    setFormError('');
    try {
      const compressed = await compressImageFile(file, 840, 0.72);
      const uploaded = await uploadImageToCloudOrLocal(compressed, 'nadashoop/products');
      const finalUrl = uploaded.url || compressed;
      setCustomProductImages((prev) => ({ ...prev, [productId]: finalUrl }));
      setBrokenImages((prev) => ({ ...prev, [productId]: false }));
      showBanner(uploaded.isCloud ? t.prodImgCloudOk : t.prodImgLocalOk);
    } catch (_err) {
      setFormError(t.prodImgErr);
    } finally {
      inputEl.value = '';
    }
  };

  const categories = useMemo(() => {
    const set = new Set(['الكل', ...STORE_SECTIONS]);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = selectedCategory === 'الكل' || p.category === selectedCategory;
      const matchQ =
        !q ||
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, selectedCategory, searchQuery]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    showBanner(t.addedToCart(product.name));
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.quantity || 1), 0),
    [cart]
  );

  const totalAmount = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0),
    [cart]
  );

  const activeShippingFee = cart.length > 0 ? Math.max(0, Number(shippingFee) || 0) : 0;
  const grandTotalAmount = totalAmount + activeShippingFee;

  const buildOrderMessage = () => {
    const lines = cart.map(
      (item) => `- ${item.name} ×${item.quantity} = ${Number(item.price) * Number(item.quantity)} DH`
    );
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

  const recordOrderInLog = (customerData, items, amount) => {
    const newOrder = {
      id: `NS-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toLocaleString('ar-MA'),
      status: 'جديدة',
      customer: {
        firstName: customerData.firstName.trim(),
        lastName: customerData.lastName.trim(),
        phone: customerData.phone.trim(),
        city: customerData.city.trim()
      },
      itemsCount: items.reduce((s, i) => s + Number(i.quantity || 1), 0),
      total: Number(amount) || 0
    };
    setOrdersLog((prev) => {
      const next = [newOrder, ...prev].slice(0, 150);
      writeJsonStorage(STORAGE_KEYS.orders, next);
      return next;
    });
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    setOrdersLog((prev) => {
      const next = prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o));
      writeJsonStorage(STORAGE_KEYS.orders, next);
      return next;
    });
  };

  const handleCopyMessage = async () => {
    if (cart.length === 0) return;
    try {
      await navigator.clipboard.writeText(buildOrderMessage());
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2000);
    } catch (_err) {
      setFormError(t.copyFailed);
    }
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

  const handleSendWhatsappOrder = (e) => {
    e.preventDefault();
    if (cart.length === 0) return setFormError(t.cartEmptyErr);
    if (!customer.firstName.trim() || !customer.phone.trim()) return setFormError(t.missingCustomerErr);
    if (!customer.confirmed) return setFormError(t.missingConfirmErr);
    setFormError('');
    recordOrderInLog(customer, cart, grandTotalAmount);
    const digits = String(storeWhatsapp || '').replace(/[^\d]/g, '');
    const text = encodeURIComponent(buildOrderMessage());
    const url = digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
    try {
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (_err) {
      // تجاهل
    }
    setCart([]);
    setCustomer({ firstName: '', lastName: '', phone: '', city: '', confirmed: false });
    setIsCartOpen(false);
    showBanner(t.orderSentBanner);
  };

  const handleNewProductFileUpload = async (e) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setFormError(t.prodImgTooBig);
      inputEl.value = '';
      return;
    }
    setFormError('');
    try {
      const compressed = await compressImageFile(file, 840, 0.72);
      const uploaded = await uploadImageToCloudOrLocal(compressed, 'nadashoop/products');
      const finalUrl = uploaded.url || compressed;
      setNewProductImagePreview(finalUrl);
      setNewProduct((prev) => ({ ...prev, image: finalUrl }));
      showBanner(uploaded.isCloud ? t.prodImgCloudOk : t.prodImgLocalOk);
    } catch (_err) {
      setFormError(t.prodImgErr);
    } finally {
      inputEl.value = '';
    }
  };

  const generateAutoDescription = (name, category) => {
    const cleanName = String(name || '').trim() || 'منتج مميز';
    const cleanCat = String(category || '').trim();
    const catNote = cleanCat ? ` ضمن تشكيلة ${cleanCat}` : '';
    return `${cleanName}${catNote} بجودة عالية وتصميم أنيق عملي للاستعمال اليومي. متوفر الآن في ${storeName} مع توصيل سريع والدفع عند الاستلام.`;
  };

  const handleGenerateNewProductDesc = () => {
    if (!newProduct.name.trim()) {
      setFormError('اكتب اسم المنتج أولاً لتوليد الوصف التلقائي.');
      return;
    }
    setFormError('');
    setNewProduct((prev) => ({
      ...prev,
      description: generateAutoDescription(prev.name, prev.category)
    }));
  };

  const handleAutoFillMissingDescriptions = () => {
    setProducts((prev) =>
      prev.map((p) =>
        p.description && p.description.trim()
          ? p
          : { ...p, description: generateAutoDescription(p.name, p.category) }
      )
    );
    showBanner('تم توليد الوصف التلقائي لجميع المنتجات.');
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    const priceNum = Number(newProduct.price);
    const wsNum = Number(newProduct.wholesalePrice || Math.round(priceNum * 0.6));
    if (!newProduct.name.trim() || !Number.isFinite(priceNum) || priceNum <= 0) {
      setFormError(t.newProdErr);
      return;
    }
    const candidateImg = newProductImagePreview || newProduct.image;
    const imageUrl = isSafeUrl(candidateImg) ? candidateImg.trim() : INITIAL_PRODUCTS[0].image;
    const productId = `ns-${Date.now()}`;
    const item = {
      id: productId,
      name: newProduct.name.trim(),
      description:
        newProduct.description.trim() ||
        generateAutoDescription(newProduct.name, newProduct.category),
      price: priceNum,
      wholesalePrice: Number.isFinite(wsNum) && wsNum >= 0 ? wsNum : 0,
      category: newProduct.category || 'الملابس',
      badge: (newProduct.badge || t.badgeAdded).trim(),
      image: imageUrl
    };
    setProducts((prev) => [item, ...prev]);
    setCustomProductImages((prev) => ({ ...prev, [productId]: imageUrl }));
    setNewProduct({
      name: '',
      price: '',
      wholesalePrice: '',
      category: 'الملابس',
      badge: '',
      description: '',
      image: ''
    });
    setNewProductImagePreview('');
    setFormError('');
    showBanner(t.productAdded(item.name));
  };

  const handleImportWholesale = (item) => {
    const exists = products.some((p) => p.name === item.name);
    if (exists) return showBanner(t.wholesaleExists(item.name));
    const imported = {
      id: `ns-ws-${Date.now()}`,
      name: item.name,
      description: generateAutoDescription(item.name, 'جملة مختارة'),
      price: item.suggestedPrice,
      wholesalePrice: item.wholesalePrice,
      category: 'جملة مختارة',
      badge: 'جملة',
      image: INITIAL_PRODUCTS[0].image
    };
    setProducts((prev) => [imported, ...prev]);
    showBanner(t.wholesaleImported(item.name));
  };

  const handleDeleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showBanner(t.productDeleted);
  };

  const handleExportCatalog = () => {
    try {
      const payload = {
        storeName,
        exportedAt: new Date().toISOString(),
        products: products.map((p) => ({ ...p, image: customProductImages[p.id] || p.image }))
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'nadashoop-catalog.json';
      a.click();
      URL.revokeObjectURL(url);
      showBanner(t.exportSuccess);
    } catch (_err) {
      setFormError(t.exportFailed);
    }
  };

  const handleImportCatalogFile = async (e) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const incoming = Array.isArray(parsed) ? parsed : parsed?.products;
      if (!Array.isArray(incoming) || incoming.length === 0) return setFormError(t.importInvalidFile);
      const cleaned = incoming
        .filter((item) => item && item.name)
        .map((item, idx) => ({
          id: String(item.id || `ns-imp-${Date.now()}-${idx}`),
          name: String(item.name).trim(),
          description:
            String(item.description || '').trim() ||
            generateAutoDescription(item.name, item.category || 'الملابس'),
          price: Number(item.price) > 0 ? Number(item.price) : 99,
          wholesalePrice: Number(item.wholesalePrice) >= 0 ? Number(item.wholesalePrice) : 0,
          category: String(item.category || 'الملابس'),
          badge: String(item.badge || t.badgeImported),
          image: isSafeUrl(item.image) ? item.image.trim() : INITIAL_PRODUCTS[0].image
        }));
      if (cleaned.length === 0) return setFormError(t.importNoValid);
      setProducts(cleaned);
      setFormError('');
      showBanner(t.importSuccess(cleaned.length));
    } catch (_err) {
      setFormError(t.importReadFailed);
    } finally {
      inputEl.value = '';
    }
  };

  const renderProductCard = (product, headingTag = 'h3') => {
    const Heading = headingTag;
    const rawImgSrc = customProductImages[product.id] || product.image;
    const imgSrc =
      brokenImages[product.id] || !isSafeUrl(rawImgSrc)
        ? INITIAL_PRODUCTS[0].image
        : rawImgSrc;

    return (
      <article
        key={product.id}
        className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E6D5C9] bg-[#FFFDFC] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <div>
          <div className="relative aspect-square w-full overflow-hidden bg-[#F3E8E0] sm:aspect-[4/3]">
            <img
              src={imgSrc}
              alt={product.name}
              onError={() => setBrokenImages((prev) => ({ ...prev, [product.id]: true }))}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            {product.badge && (
              <span className="absolute top-2.5 start-2.5 rounded-full bg-[#462B20]/90 px-2.5 py-1 text-[10px] font-bold text-[#FBF5F1] backdrop-blur-sm">
                ✦ {product.badge}
              </span>
            )}
          </div>

          <div className="p-3 sm:p-4">
            <span className="text-[10px] font-bold text-[#9A6952]">
              {formatCategory(product.category)}
            </span>
            <Heading className="mt-0.5 line-clamp-1 text-sm font-extrabold text-[#3B261D] sm:text-base">
              {product.name}
            </Heading>
            {product.description && (
              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#6E5346]">
                {product.description}
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-[#F0E3DA] px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-base font-black text-[#6F4635] sm:text-lg">
              {product.price} <span className="text-xs font-bold">DH</span>
            </span>
            <button
              type="button"
              onClick={() => addToCart(product)}
              style={{ background: activeAccentGradient.css }}
              className="rounded-xl px-3 py-2 text-[11px] font-extrabold text-white shadow-sm transition active:scale-95 sm:px-4 sm:text-xs"
            >
              {t.addToCart}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div dir="rtl" style={{ background: activePageGradient.css, color: resolvedTextColor }} className="min-h-screen">
      <header style={{ background: activeAccentGradient.css }} className="sticky top-0 z-30 border-b border-[#D8C0B0]/80 text-[#FBF5F1] shadow-md">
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
              <img src={customLogoUrl} alt={storeName} className="h-12 w-12 rounded-2xl object-cover ring-2 ring-[#E8D5C7]/70" />
            ) : (
              <DefaultStoreLogo alt={storeName} />
            )}
            <div>
              <h1 className="text-lg font-extrabold text-[#FFFDFC]">{storeName}</h1>
              <p className="text-[11px] text-[#EEDCD1]">{instagramHandle} • {t.deliveryFast}</p>
            </div>
          </button>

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
              <h2 className="text-2xl font-black text-[#3B261D]">{t.heroTitlePrefix} {storeName}</h2>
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

          <div className="mt-6">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-extrabold tracking-wide text-[#7C4F3C]">
                تصفح حسب القسم
              </span>
              {selectedCategory !== 'الكل' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory('الكل')}
                  className="text-[11px] font-bold text-[#8B5943] underline"
                >
                  عرض الكل
                </button>
              )}
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                const meta = SECTION_META[cat] || SECTION_META['الكل'];
                const count =
                  cat === 'الكل'
                    ? products.length
                    : products.filter((p) => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`group flex min-w-[92px] shrink-0 flex-col items-center rounded-2xl border p-2.5 transition ${
                      isActive
                        ? 'border-[#6F4635] bg-gradient-to-b from-[#FAF3EE] to-[#EFE0D5] shadow-md ring-2 ring-[#8B5943]/30'
                        : 'border-[#E6D5C9] bg-white/90 hover:border-[#C79A7B] hover:bg-[#FAF3EE]'
                    }`}
                  >
                    <div
                      className={`h-14 w-14 overflow-hidden rounded-full p-0.5 transition ${
                        isActive
                          ? 'bg-gradient-to-tr from-[#5A3526] to-[#C88E68]'
                          : 'bg-[#E6D5C9]'
                      }`}
                    >
                      <img
                        src={meta.image}
                        alt={formatCategory(cat)}
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>
                    <span className="mt-2 text-xs font-extrabold text-[#3B261D]">
                      {formatCategory(cat)}
                    </span>
                    <span className="mt-0.5 rounded-full bg-[#EFE2D8] px-2 py-0.5 text-[10px] font-bold text-[#6E5346]">
                      {count} منتج
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pb-12">
        {selectedCategory === 'الكل' && !searchQuery.trim() ? (
          <div className="space-y-10">
            {categories
              .filter((cat) => cat !== 'الكل')
              .map((sectionCat) => {
                const sectionItems = products.filter((p) => p.category === sectionCat);
                const meta = SECTION_META[sectionCat] || { subtitle: '' };
                return (
                  <section key={sectionCat} className="space-y-4">
                    <div className="flex items-center justify-between rounded-2xl border border-[#E2CFC2] bg-[#FFFDFC]/90 px-4 py-3 shadow-sm">
                      <div className="flex items-center gap-3">
                        <span className="h-8 w-1.5 rounded-full bg-gradient-to-b from-[#6F4635] to-[#B6846B]" />
                        <div>
                          <h3 className="text-base font-black text-[#3B261D] sm:text-lg">
                            {formatCategory(sectionCat)}
                          </h3>
                          {meta.subtitle && (
                            <p className="text-[11px] text-[#7A5E50]">{meta.subtitle}</p>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(sectionCat)}
                        className="rounded-xl border border-[#D8C0B0] bg-[#FAF3EE] px-3 py-1.5 text-xs font-extrabold text-[#6F4635] transition hover:bg-[#EFE2D8]"
                      >
                        عرض الكل ({sectionItems.length})
                      </button>
                    </div>
                    {sectionItems.length === 0 ? (
                      <p className="rounded-2xl border border-[#E6D5C9] bg-[#FFFDFC] p-6 text-center text-xs text-[#7A5E50]">
                        لا توجد منتجات في قسم {formatCategory(sectionCat)} حالياً.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                        {sectionItems.map((product) => renderProductCard(product, 'h4'))}
                      </div>
                    )}
                  </section>
                );
              })}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="space-y-3 rounded-2xl border border-[#E2CFC2] bg-[#FFFDFC] p-10 text-center text-sm text-[#7A5E50]">
            <p>{t.noProducts}</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('الكل');
              }}
              className="rounded-xl border border-[#D8C0B0] bg-[#FAF3EE] px-4 py-2 text-xs font-bold text-[#5C4134]"
            >
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {filteredProducts.map((product) => renderProductCard(product, 'h3'))}
          </div>
        )}
      </main>

      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1912]/65 p-4" onClick={() => setIsCartOpen(false)}>
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#FFFDFB] p-5 text-[#3B261D]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold">{t.cartTitle}</h3>
              <button type="button" onClick={() => setIsCartOpen(false)} aria-label={t.closeCart}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {cart.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#7A5E50]">{t.cartEmpty}</div>
            ) : (
              <form onSubmit={handleSendWhatsappOrder} className="mt-4 space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-2xl bg-[#FAF3EE] p-3">
                    <div>
                      <p className="text-sm font-bold">{item.name}</p>
                      <p className="text-xs text-[#7A5E50]">{item.price} {t.unitPriceSuffix}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => updateQty(item.id, -1)} className="rounded-lg bg-[#E6D3C6] p-2" aria-label={t.decreaseQty}>
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                      <button type="button" onClick={() => updateQty(item.id, 1)} className="rounded-lg bg-[#E6D3C6] p-2" aria-label={t.increaseQty}>
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => updateQty(item.id, -item.quantity)} className="rounded-lg p-2 text-rose-600" aria-label={t.removeItem}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input type="text" placeholder={t.firstNamePh} value={customer.firstName} onChange={(e) => setCustomer({ ...customer, firstName: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
                  <input type="text" placeholder={t.lastNamePh} value={customer.lastName} onChange={(e) => setCustomer({ ...customer, lastName: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
                  <input type="tel" placeholder={t.phonePh} value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
                  <input type="text" placeholder={t.cityPh} value={customer.city} onChange={(e) => setCustomer({ ...customer, city: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={customer.confirmed} onChange={(e) => setCustomer({ ...customer, confirmed: e.target.checked })} />
                  <span>{t.confirmOrderLabel}</span>
                </label>
                {formError && <p className="text-xs font-semibold text-rose-600">{formError}</p>}
                <div className="flex justify-between border-t pt-2 text-sm font-black">
                  <span>{t.grandTotal}</span>
                  <span>{grandTotalAmount} DH</span>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={handleCopyMessage} className="flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold">
                    <Copy className="h-4 w-4" />
                    {copiedMessage ? t.copied : t.copyMsg}
                  </button>
                  <button type="submit" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-extrabold text-white">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1912]/65 p-4" onClick={() => setIsAdminOpen(false)}>
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#FFFDFB] p-5 text-[#3B261D]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Store className="h-5 w-5 text-[#8B5943]" />
                <h3 className="font-extrabold">{t.adminTitlePrefix} {storeName}</h3>
              </div>
              <button type="button" onClick={() => setIsAdminOpen(false)} aria-label={t.closeAdmin}>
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
                  aria-label={t.adminPinAria}
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                />
                {formError && <p className="text-xs font-semibold text-rose-600">{formError}</p>}
                <button type="submit" className="rounded-xl bg-[#6F4635] px-5 py-2.5 text-sm font-extrabold text-white">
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
                        <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF3EE] p-3.5 text-xs">
                          <div>
                            <p className="font-extrabold text-[#8B5943]">{order.id} • {order.createdAt}</p>
                            <p>{order.customer?.firstName} {order.customer?.lastName} — {order.customer?.phone}</p>
                            <p>{t.itemsCountLabel(order.itemsCount)} • {order.total} DH</p>
                          </div>
                          <select value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value)} className="rounded-xl border bg-white px-3 py-1.5 text-xs">
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>{formatStatus(st)}</option>
                            ))}
                          </select>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {adminTab === 'products' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF3EE] p-3">
                      <button type="button" onClick={handleExportCatalog} className="rounded-xl border bg-white px-3 py-1.5 text-xs font-bold">
                        {t.exportCatalog}
                      </button>
                      <button
                        type="button"
                        onClick={handleAutoFillMissingDescriptions}
                        className="rounded-xl border border-[#C79A7B] bg-[#F3E6DC] px-3 py-1.5 text-xs font-bold text-[#6F4635]"
                      >
                        ✨ وصف تلقائي لكل المنتجات
                      </button>
                      <label className="cursor-pointer rounded-xl border bg-white px-3 py-1.5 text-xs font-bold">
                        {t.importCatalog}
                        <input type="file" accept="application/json" className="hidden" onChange={handleImportCatalogFile} />
                      </label>
                    </div>

                    <form onSubmit={handleAddProduct} className="grid grid-cols-1 gap-2.5 rounded-2xl bg-[#FAF3EE] p-4 sm:grid-cols-2">
                      <input type="text" placeholder={t.newProdNamePh} value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="rounded-xl border bg-white px-3 py-2 text-xs" />
                      <input type="number" placeholder={t.newProdPricePh} value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} className="rounded-xl border bg-white px-3 py-2 text-xs" />
                      <select
                        value={newProduct.category}
                        onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                        className="rounded-xl border bg-white px-3 py-2 text-xs font-semibold text-[#3B261D]"
                      >
                        {STORE_SECTIONS.map((sec) => (
                          <option key={sec} value={sec}>
                            {sec}
                          </option>
                        ))}
                      </select>
                      <input type="text" placeholder="شارة المنتج" value={newProduct.badge} onChange={(e) => setNewProduct({ ...newProduct, badge: e.target.value })} className="rounded-xl border bg-white px-3 py-2 text-xs" />
                      <input type="url" placeholder={t.newProdImgPh} value={newProduct.image} onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })} className="rounded-xl border bg-white px-3 py-2 text-xs" />
                      <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border bg-white px-3 py-2 text-xs font-bold">
                        <Upload className="h-3.5 w-3.5" />
                        <span>رفع صورة</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handleNewProductFileUpload} />
                      </label>
                      <div className="col-span-full flex gap-2">
                        <textarea
                          rows={2}
                          placeholder="وصف المنتج (أو اتركه فارغاً للتوليد التلقائي)"
                          value={newProduct.description}
                          onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                          className="flex-1 rounded-xl border bg-white px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={handleGenerateNewProductDesc}
                          className="shrink-0 rounded-xl border border-[#C79A7B] bg-[#F3E6DC] px-3 py-2 text-xs font-bold text-[#6F4635]"
                        >
                          ✨ وصف تلقائي
                        </button>
                      </div>
                      {formError && <p className="col-span-full text-xs font-semibold text-rose-600">{formError}</p>}
                      <button type="submit" className="col-span-full rounded-xl bg-[#6F4635] py-2 text-xs font-extrabold text-white">
                        {t.addProductBtn}
                      </button>
                    </form>

                    <div className="space-y-2">
                      {products.map((p) => (
                        <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF3EE] px-3 py-2 text-xs">
                          <div className="min-w-0">
                            <p className="font-bold">{p.name}</p>
                            <p className="text-[#7A5E50]">{p.category} • {p.price} DH</p>
                            {p.description && <p className="truncate text-[11px] text-[#6E5346]">{p.description}</p>}
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <label className="cursor-pointer rounded-lg border bg-white p-2 text-[#6F4635]" title="تغيير صورة المنتج">
                              <Upload className="h-4 w-4" />
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleProductImageUpload(p.id, e)} />
                            </label>
                            <button type="button" onClick={() => handleDeleteProduct(p.id)} className="p-2 text-rose-600" aria-label={t.deleteProductAria}>
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminTab === 'wholesale' && (
                  <div className="space-y-2.5">
                    {WHOLESALER_FEED_ITEMS.map((item) => (
                      <div key={item.id} className="flex items-center justify-between rounded-2xl bg-[#FAF3EE] p-3.5 text-xs">
                        <div>
                          <p className="font-bold">{item.name}</p>
                          <p className="text-[#7A5E50]">{t.wholesaleMeta(item.supplier, item.wholesalePrice, item.suggestedPrice)}</p>
                        </div>
                        <button type="button" onClick={() => handleImportWholesale(item)} className="rounded-xl bg-[#6F4635] px-3 py-1.5 font-extrabold text-white">
                          {t.importWholesaleBtn}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === 'settings' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs">{t.storeNameLabel}</label>
                      <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} className="w-full rounded-xl border px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs">{t.whatsappLabel}</label>
                      <input type="text" value={storeWhatsapp} onChange={(e) => setStoreWhatsapp(e.target.value)} className="w-full rounded-xl border px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs">{t.instagramLabel}</label>
                      <input type="text" value={instagramHandle} onChange={(e) => setInstagramHandle(e.target.value)} className="w-full rounded-xl border px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs">{t.shippingFeeLabel}</label>
                      <input type="number" min="0" value={shippingFee} onChange={(e) => setShippingFee(e.target.value)} className="w-full rounded-xl border px-3 py-2 text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs">{t.logoLabel}</label>
                      <input type="file" accept="image/*" onChange={handleLogoUpload} className="w-full rounded-xl border px-3 py-2 text-xs" />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between border-t pt-3">
                  <span className="flex items-center gap-1.5 text-xs">
                    <Package className="h-4 w-4 text-[#8B5943]" />
                    {hasCloudinaryUpload ? t.cloudEnabled : t.localEnabled}
                  </span>
                  <button type="button" onClick={() => setIsAdminUnlocked(false)} className="rounded-xl border px-4 py-2 text-xs font-semibold">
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
