import User from '../models/User.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';

const USD_TO_INR = 84;

const CATEGORY_MAP = {
  laptops: 'Laptops',
  smartphones: 'Smartphones',
  tablets: 'Tablets',
  'mobile-accessories': 'Audio & Accessories',
  'mens-watches': 'Watches',
  'womens-watches': 'Watches',
  fragrances: 'Fragrances & Gifts',
  beauty: 'Beauty & Care',
  'skin-care': 'Beauty & Care',
  furniture: 'Home & Living',
  'home-decoration': 'Home & Living',
  'kitchen-accessories': 'Home & Living',
  sunglasses: 'Fashion & Accessories',
  'mens-shirts': 'Fashion & Accessories',
  'womens-bags': 'Fashion & Accessories',
  'womens-dresses': 'Fashion & Accessories',
  'mens-shoes': 'Footwear',
  'womens-shoes': 'Footwear',
  'sports-accessories': 'Sports & Fitness',
};

const CURATED_ESSENTIALS = [
  {
    externalId: 'enera-curated-1',
    title: 'Enera Studio ANC Wireless Headphones',
    description:
      'Active noise-cancelling over-ear wireless headphones engineered for studio-grade music clarity, 45-hour battery life, multipoint Bluetooth 5.3, and plush memory-foam earcups.',
    price: 7499,
    discountPercentage: 18,
    category: 'Audio & Accessories',
    brand: 'Enera Audio',
    thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80',
    ],
    stock: 28,
    rating: 4.8,
    isFeatured: true,
    isTrending: true,
    tags: ['headphones', 'music', 'anc', 'wireless', 'bluetooth', 'audio'],
    specifications: {
      Driver: '40mm Custom Neodymium',
      Battery: '45 Hours (ANC On)',
      Connectivity: 'Bluetooth 5.3 + USB-C Audio',
      Weight: '254g',
    },
  },
  {
    externalId: 'enera-curated-2',
    title: 'PulseSound Pro Hi-Fi Wireless Earbuds',
    description:
      'True wireless audiophile earbuds featuring LDAC high-resolution audio, adaptive noise cancellation, crystal-clear 6-mic calls, and IPX5 water resistance.',
    price: 3999,
    discountPercentage: 20,
    category: 'Audio & Accessories',
    brand: 'PulseSound',
    thumbnail: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
    ],
    stock: 42,
    rating: 4.6,
    isFeatured: false,
    isTrending: true,
    tags: ['earbuds', 'headphones', 'music', 'wireless', 'hi-fi'],
    specifications: {
      Codec: 'LDAC / AAC / SBC',
      Battery: '36 Hours with Case',
      WaterResistance: 'IPX5',
    },
  },
  {
    externalId: 'enera-curated-3',
    title: 'DevBook Air 14 Programming Laptop (16GB / 512GB SSD)',
    description:
      'Lightweight aluminum ultrabook built for software developers and students. Powered by an 8-core Ryzen 7 processor, 16GB LPDDR5 RAM, 512GB NVMe SSD, and an anti-glare 14-inch FHD+ IPS display.',
    price: 54999,
    discountPercentage: 12,
    category: 'Laptops',
    brand: 'Enera Compute',
    thumbnail: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    ],
    stock: 15,
    rating: 4.8,
    isFeatured: true,
    isTrending: true,
    tags: ['laptop', 'programming', 'coding', 'developer', 'ultrabook', '16gb'],
    specifications: {
      Processor: 'AMD Ryzen 7 7730U (8 Cores)',
      RAM: '16GB LPDDR5',
      Storage: '512GB PCIe 4.0 NVMe SSD',
      Display: '14-inch FHD+ IPS Anti-Glare',
      Weight: '1.35 kg',
    },
  },
  {
    externalId: 'enera-curated-4',
    title: 'CodeCraft Pro 15 Developer Workstation (16GB / 1TB SSD)',
    description:
      'High-performance coding and multitasking laptop featuring Intel Core i5 13th Gen H-series processor, 16GB DDR5 RAM, 1TB SSD, backlit keyboard, and Thunderbolt 4 port.',
    price: 58999,
    discountPercentage: 15,
    category: 'Laptops',
    brand: 'CodeCraft',
    thumbnail: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=800&q=80',
    ],
    stock: 11,
    rating: 4.7,
    isFeatured: true,
    isTrending: false,
    tags: ['laptop', 'programming', 'developer', 'workstation', 'intel'],
    specifications: {
      Processor: 'Intel Core i5-13500H',
      RAM: '16GB DDR5',
      Storage: '1TB NVMe SSD',
      Display: '15.6-inch 100% sRGB IPS',
    },
  },
  {
    externalId: 'enera-curated-5',
    title: 'Artisan Ceramic Coffee Pour-Over Gift Set',
    description:
      'Minimalist handcrafted matte ceramic coffee dripper, server carafe, and two matching cups packaged in a ready-to-gift keepsake box. Ideal gift for coffee lovers and remote professionals.',
    price: 1499,
    discountPercentage: 15,
    category: 'Fragrances & Gifts',
    brand: 'HearthCraft',
    thumbnail: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    ],
    stock: 35,
    rating: 4.7,
    isFeatured: false,
    isTrending: true,
    tags: ['gift', 'coffee', 'ceramic', 'home', 'under 2000'],
    specifications: {
      Material: 'Stoneware Ceramic',
      Capacity: '600ml Carafe + 2x 220ml Cups',
      Packaging: 'Premium Gift Box Included',
    },
  },
  {
    externalId: 'enera-curated-6',
    title: 'Velvet Amber & Cedar Luxury Scented Candle Gift Box',
    description:
      'Hand-poured soy wax scented candle with warm notes of amber, sandalwood, and Himalayan cedarwood. Burns cleanly for 50 hours in a reusable smoked-glass vessel.',
    price: 1199,
    discountPercentage: 10,
    category: 'Fragrances & Gifts',
    brand: 'AromaEra',
    thumbnail: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
    ],
    stock: 50,
    rating: 4.5,
    isFeatured: false,
    isTrending: false,
    tags: ['gift', 'candle', 'fragrance', 'home', 'decor'],
    specifications: {
      Wax: '100% Natural Soy Wax',
      BurnTime: '50 Hours',
      FragranceNotes: 'Amber, Cedarwood, Vanilla',
    },
  },
  {
    externalId: 'enera-curated-7',
    title: 'Nordic Minimalist Smart Desk Lamp with Wireless Charger',
    description:
      'Stepless dimming LED architect desk lamp featuring 3 color temperatures, eye-care flicker-free illumination, and a built-in 15W Qi wireless charging pad.',
    price: 1899,
    discountPercentage: 22,
    category: 'Home & Living',
    brand: 'Lumina',
    thumbnail: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    ],
    stock: 24,
    rating: 4.6,
    isFeatured: true,
    isTrending: false,
    tags: ['gift', 'desk lamp', 'workspace', 'charger', 'home'],
    specifications: {
      Brightness: '800 Lumens Stepless Dimming',
      WirelessCharging: '15W Qi Fast Charge',
      ColorTemp: '3000K / 4500K / 6000K',
    },
  },
  {
    externalId: 'enera-curated-8',
    title: 'Chronos Minimalist Sapphire Wristwatch',
    description:
      'Precision Japanese quartz movement housed in a brushed 316L stainless steel 40mm case with sapphire crystal glass and interchangeable Italian leather strap.',
    price: 6499,
    discountPercentage: 14,
    category: 'Watches',
    brand: 'Chronos',
    thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    ],
    stock: 19,
    rating: 4.7,
    isFeatured: true,
    isTrending: true,
    tags: ['watch', 'minimalist', 'leather', 'gift', 'fashion'],
    specifications: {
      Movement: 'Miyota Japanese Quartz',
      Glass: 'Scratch-Resistant Sapphire',
      WaterResistance: '5 ATM (50m)',
    },
  },
];

const normalizeCategory = (rawCategory) => {
  if (!rawCategory) return 'General';
  return (
    CATEGORY_MAP[rawCategory] ||
    rawCategory
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  );
};

const convertUsdToInr = (usdPrice, category) => {
  let priceInr = Math.round(usdPrice * USD_TO_INR);
  if (category === 'Laptops' && priceInr > 60000) {
    // Keep realistic mid-range pricing variety
    priceInr = Math.min(priceInr, 129999);
  }
  if (priceInr < 299) priceInr = 399;
  // Round to neat 99 or 49 endings for clean e-commerce pricing
  return Math.max(299, Math.round(priceInr / 50) * 50 - 1);
};

export const fetchDummyJsonProducts = async () => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch('https://dummyjson.com/products?limit=60', {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`DummyJSON responded with status ${response.status}`);
    }

    const data = await response.json();
    const rawProducts = Array.isArray(data.products) ? data.products : [];

    return rawProducts
      .filter((item) => item.category !== 'groceries')
      .slice(0, 40)
      .map((item, idx) => {
        const mappedCategory = normalizeCategory(item.category);
        const price = convertUsdToInr(item.price, mappedCategory);
        const discount = Math.min(Math.round(item.discountPercentage || 0), 45);
        const originalPrice =
          discount > 0 ? Math.round(price / (1 - discount / 100)) : price;

        const specs = {};
        if (item.brand) specs.Brand = item.brand;
        if (item.warrantyInformation) specs.Warranty = item.warrantyInformation;
        if (item.shippingInformation) specs.Shipping = item.shippingInformation;
        if (item.dimensions) {
          specs.Dimensions = `${item.dimensions.width} x ${item.dimensions.height} x ${item.dimensions.depth} cm`;
        }

        return {
          externalId: `dummyjson-${item.id}`,
          title: item.title,
          description: item.description,
          price,
          originalPrice,
          discountPercentage: discount,
          category: mappedCategory,
          brand: item.brand || 'Enera Partner',
          thumbnail: item.thumbnail,
          images:
            Array.isArray(item.images) && item.images.length > 0
              ? item.images
              : [item.thumbnail],
          stock: typeof item.stock === 'number' ? item.stock : 20,
          rating: Number((item.rating || 4.3).toFixed(1)),
          numReviews: Array.isArray(item.reviews) ? item.reviews.length : 0,
          popularityScore: Math.round((item.rating || 4) * 20 + (idx % 15)),
          isFeatured: idx < 6 || (item.rating >= 4.6 && idx % 3 === 0),
          isTrending: idx % 4 === 0,
          tags: Array.isArray(item.tags) ? item.tags : [mappedCategory.toLowerCase()],
          specifications: specs,
          _rawReviews: Array.isArray(item.reviews) ? item.reviews : [],
        };
      });
  } catch (error) {
    clearTimeout(timeout);
    console.warn(
      `Warning: Could not fetch DummyJSON API (${error.message}). Falling back to curated Enera catalog.`
    );
    return [];
  }
};

export const runSeed = async ({ reset = false } = {}) => {
  console.log('Starting Enera database seed...');

  // 1. Seed Admin & Demo User
  let adminUser = await User.findOne({ email: 'admin@enera.com' });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'Enera Admin',
      email: 'admin@enera.com',
      password: 'Admin@1234',
      role: 'admin',
      phone: '+91 9876543210',
      address: {
        street: '100 Enera Commerce Park',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
        country: 'India',
      },
    });
    console.log('Created admin account: admin@enera.com / Admin@1234');
  }

  let demoUser = await User.findOne({ email: 'demo@enera.com' });
  if (!demoUser) {
    demoUser = await User.create({
      name: 'Aarav Sharma',
      email: 'demo@enera.com',
      password: 'Demo@1234',
      role: 'user',
      phone: '+91 9123456789',
      address: {
        street: '42 Indiranagar 12th Main',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        country: 'India',
      },
    });
    console.log('Created demo shopper account: demo@enera.com / Demo@1234');
  }

  if (reset) {
    await Product.deleteMany({});
    await Review.deleteMany({});
    await Cart.deleteMany({});
    await Wishlist.deleteMany({});
    console.log('Cleared existing products, reviews, carts, and wishlists.');
  }

  // 2. Fetch external DummyJSON catalog + merge curated essentials
  const externalProducts = await fetchDummyJsonProducts();
  const combinedCatalog = [...CURATED_ESSENTIALS, ...externalProducts];

  let insertedCount = 0;
  for (const item of combinedCatalog) {
    const existing = await Product.findOne({ externalId: item.externalId });
    if (existing) continue;

    const { _rawReviews, ...productPayload } = item;
    if (!productPayload.originalPrice && productPayload.discountPercentage > 0) {
      productPayload.originalPrice = Math.round(
        productPayload.price / (1 - productPayload.discountPercentage / 100)
      );
    }

    const createdProduct = await Product.create(productPayload);
    insertedCount += 1;

    // Seed an initial review on curated/popular items
    if (_rawReviews && _rawReviews.length > 0) {
      const firstRev = _rawReviews[0];
      try {
        await Review.create({
          product: createdProduct._id,
          user: demoUser._id,
          userName: firstRev.reviewerName || demoUser.name,
          rating: Math.min(5, Math.max(1, Math.round(firstRev.rating || 4))),
          title: 'Verified Purchase',
          comment: firstRev.comment || 'Great build quality and fast delivery from Enera.',
        });
        createdProduct.numReviews = 1;
        await createdProduct.save();
      } catch {
        // Ignore duplicate review conflicts
      }
    } else if (item.externalId.startsWith('enera-curated-')) {
      try {
        await Review.create({
          product: createdProduct._id,
          user: demoUser._id,
          userName: demoUser.name,
          rating: 5,
          title: 'Exceptional quality!',
          comment: `Really impressed with ${createdProduct.title}. Works seamlessly and looks premium.`,
        });
        createdProduct.numReviews = 1;
        await createdProduct.save();
      } catch {
        // Ignore
      }
    }
  }

  const totalProducts = await Product.countDocuments();
  console.log(`Seed complete. Inserted ${insertedCount} new products. Total catalog size: ${totalProducts}`);
  return { insertedCount, totalProducts };
};
