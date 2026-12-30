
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
    if (typeof globalThis !== 'undefined' && globalThis.__VITE_ENV__) {
      return globalThis.__VITE_ENV__;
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
    price: 249,
    category: 'إلكترونيات',
    badge: 'الأكثر مبيعاً',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ns-2',
    name: 'سماعات لاسلكية Studio',
    price: 199,
    category: 'صوتيات',
    badge: 'جديد',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ns-3',
    name: 'حقيبة ظهر مقاومة للماء',
    price: 179,
    category: 'إكسسوارات',
    badge: 'مختار',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80'
  }
];

const readJsonStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) ?? fallback;
  } catch (_err) {
    return fallback;
  }
};

const writeJsonStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_err) {
    // تجاهل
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
        shippingFee: 25
      }),
    []
  );

  const [storeName, setStoreName] = useState(savedSettings.storeName || 'NADASHOOP');
  const [storeWhatsapp, setStoreWhatsapp] = useState(savedSettings.storeWhatsapp || '212701690997');
  const [instagramHandle, setInstagramHandle] = useState(savedSettings.instagramHandle || '@nadashoop.ma');
  const [shippingFee, setShippingFee] = useState(Number(savedSettings.shippingFee) || 25);
  const [products, setProducts] = useState(() => readJsonStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS));
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [banner, setBanner] = useState('');
  const [customer, setCustomer] = useState({ firstName: '', phone: '', city: '' });

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.settings, {
      storeName,
      storeWhatsapp,
      instagramHandle,
      shippingFee
    });
  }, [storeName, storeWhatsapp, instagramHandle, shippingFee]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.products, products);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => String(p.name || '').toLowerCase().includes(q));
  }, [products, searchQuery]);

  const addToCart = (product) => {
    setCart((prev) => {
      const found = prev.find((i) => i.id === product.id);
      if (found) {
        return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setBanner(`تمت إضافة "${product.name}" إلى السلة.`);
    setTimeout(() => setBanner(''), 2500);
  };

  const subtotal = cart.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0);
  const total = subtotal + (cart.length ? shippingFee : 0);

  const sendOrder = (e) => {
    e.preventDefault();
    if (!cart.length || !customer.firstName.trim() || !customer.phone.trim()) return;
    const lines = cart.map((i) => `- ${i.name} ×${i.quantity} = ${i.price * i.quantity} DH`);
    const msg = [
      `طلبية جديدة من ${storeName}`,
      `الاسم: ${customer.firstName}`,
      `الهاتف: ${customer.phone}`,
      customer.city ? `المدينة: ${customer.city}` : null,
      ...lines,
      `المجموع النهائي: ${total} DH`
    ]
      .filter(Boolean)
      .join('\n');
    const digits = String(storeWhatsapp || '').replace(/[^\d]/g, '');
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    setCart([]);
    setIsCartOpen(false);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F6EFEA] text-[#3B261D]">
      <header className="sticky top-0 z-30 bg-[#5A382A] text-white shadow">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-lg font-extrabold">{storeName}</h1>
            <p className="text-xs text-[#EEDCD1]">{instagramHandle}</p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#5A382A]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>السلة ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
          </button>
        </div>
      </header>

      {banner && (
        <div className="mx-auto mt-3 max-w-6xl px-4">
          <div className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#5A382A] shadow">
            {banner}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6 flex items-center gap-2 rounded-2xl bg-white p-3 shadow-sm">
          <Search className="h-4 w-4 text-[#8B5943]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن منتج..."
            className="w-full text-sm focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((p) => (
            <article key={p.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <img
                src={isSafeUrl(p.image) ? p.image : INITIAL_PRODUCTS[0].image}
                alt={p.name}
                className="h-52 w-full object-cover"
              />
              <div className="p-4">
                <h2 className="text-base font-bold">{p.name}</h2>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-base font-black text-[#8B5943]">{p.price} DH</span>
                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className="rounded-xl bg-[#6F4635] px-3.5 py-2 text-xs font-bold text-white"
                  >
                    أضف للسلة
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-5">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold">سلة المشتريات</h3>
              <button type="button" onClick={() => setIsCartOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {cart.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500">السلة فارغة.</p>
            ) : (
              <form onSubmit={sendOrder} className="mt-4 space-y-3">
                {cart.map((i) => (
                  <div key={i.id} className="flex justify-between text-xs font-bold">
                    <span>{i.name} ×{i.quantity}</span>
                    <span>{i.price * i.quantity} DH</span>
                  </div>
                ))}
                <input
                  type="text"
                  placeholder="الاسم *"
                  value={customer.firstName}
                  onChange={(e) => setCustomer({ ...customer, firstName: e.target.value })}
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                />
                <input
                  type="tel"
                  placeholder="رقم الهاتف *"
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="المدينة"
                  value={customer.city}
                  onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                />
                <div className="flex justify-between border-t pt-2 text-sm font-black">
                  <span>المجموع مع التوصيل ({shippingFee} DH):</span>
                  <span>{total} DH</span>
                </div>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>إرسال عبر واتساب</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
