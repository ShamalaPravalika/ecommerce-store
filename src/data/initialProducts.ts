import { Product, Category } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'all', name: 'All Products' },
  { id: 'electronics', name: 'Electronics & Tech' },
  { id: 'audio', name: 'Audio & Sound' },
  { id: 'apparel', name: 'Apparel & Wear' },
  { id: 'home', name: 'Home & Living' },
  { id: 'accessories', name: 'Accessories' },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'AeroPulse Wireless Noise-Canceling Headphones',
    slug: 'aeropulse-wireless-headphones',
    description: 'Immersive sound with spatial audio processing and 40-hour continuous battery life.',
    fullDescription: 'Experience pure acoustic clarity with custom 40mm titanium drivers, ultra-soft memory foam ear cushions, and active noise cancellation that adapts dynamically to your environment. Features Bluetooth 5.3, multi-point connectivity, and quick-charging via USB-C.',
    price: 189.99,
    originalPrice: 249.99,
    category: 'audio',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80'
    ],
    stock: 25,
    rating: 4.8,
    reviewCount: 142,
    tags: ['wireless', 'audio', 'bestseller', 'sale'],
    isFeatured: true,
    isNew: false,
    specs: {
      'Battery Life': 'Up to 40 hours (ANC on)',
      'Connectivity': 'Bluetooth 5.3, 3.5mm Aux',
      'Noise Cancellation': 'Adaptive Hybrid Active Noise Cancelling',
      'Weight': '250g',
      'Warranty': '2 Years Limited'
    },
    reviews: [
      {
        id: 'rev-1',
        userId: 'u-1',
        userName: 'Alex R.',
        rating: 5,
        comment: 'Phenomenal bass and crisp highs. The ANC easily isolates flight engine noise.',
        date: '2026-07-15'
      },
      {
        id: 'rev-2',
        userId: 'u-2',
        userName: 'Elena M.',
        rating: 4,
        comment: 'Very comfortable for 8-hour work sessions. Battery lasts for days.',
        date: '2026-07-22'
      }
    ]
  },
  {
    id: 'prod-2',
    name: 'UltraChronos Smartwatch Series 5',
    slug: 'ultrachronos-smartwatch-series-5',
    description: 'Advanced health monitoring, AMOLED display, GPS tracking, and 7-day battery life.',
    fullDescription: 'Track your vital metrics in high definition. UltraChronos features heart rate variability monitoring, SPO2 sensor, sleep staging algorithms, and over 100 dedicated workout modes in an aerospace-grade aluminum chassis with sapphire glass.',
    price: 229.00,
    originalPrice: 279.00,
    category: 'electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80'
    ],
    stock: 18,
    rating: 4.7,
    reviewCount: 98,
    tags: ['fitness', 'smartwatch', 'featured'],
    isFeatured: true,
    isNew: true,
    specs: {
      'Display': '1.43-inch Always-On AMOLED',
      'Water Resistance': '5 ATM (50 meters)',
      'Sensors': 'Optical HR, SpO2, Accelerometer, Gyroscope, GPS',
      'Battery': '7 Days Typical Usage'
    },
    reviews: [
      {
        id: 'rev-3',
        userId: 'u-3',
        userName: 'Marcus T.',
        rating: 5,
        comment: 'Accurate GPS tracking during long runs. Sleek design looks great with suits too.',
        date: '2026-07-28'
      }
    ]
  },
  {
    id: 'prod-3',
    name: 'Lumina Craft Ergonomic Desk Lamp',
    slug: 'lumina-craft-desk-lamp',
    description: 'Dimmable LED architect light with wireless phone charging pad and color temperature control.',
    fullDescription: 'Elevate your workspace illumination. Crafted from anodized aluminum with 5 warmth temperatures (2700K - 6500K), touch dimmer controls, a 15W Qi fast wireless charging base, and auto-shutoff timer.',
    price: 64.50,
    originalPrice: 79.99,
    category: 'home',
    image: 'https://images.unsplash.com/photo-1534353473418-4cfa6c5df851?auto=format&fit=crop&w=800&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'
    ],
    stock: 30,
    rating: 4.6,
    reviewCount: 54,
    tags: ['home', 'desk', 'wireless-charging'],
    isFeatured: false,
    isNew: false,
    specs: {
      'Light Output': '800 Lumens',
      'Wireless Charger': '15W Fast Charge Qi Standard',
      'Power Source': '100-240V AC Adapter',
      'Material': 'Brushed Aluminum & Matte ABS'
    }
  },
  {
    id: 'prod-4',
    name: 'Minimalist Artisan Leather Backpack',
    slug: 'artisan-leather-backpack',
    description: 'Full-grain Italian leather rolltop daypack with padded 15" laptop sleeve and brass hardware.',
    fullDescription: 'Handcrafted durability meets timeless style. Features water-resistant canvas lining, quick-access side phone pocket, hidden back passport pocket, and reinforced ergonomic leather shoulder straps designed to age beautifully over time.',
    price: 149.99,
    originalPrice: 189.00,
    category: 'accessories',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80'
    ],
    stock: 12,
    rating: 4.9,
    reviewCount: 87,
    tags: ['leather', 'bag', 'premium'],
    isFeatured: true,
    isNew: false,
    specs: {
      'Material': '100% Full-Grain Cowhide Leather',
      'Capacity': '22 Liters',
      'Laptop Compartment': 'Fits up to 16" MacBook Pro',
      'Dimensions': '45cm x 30cm x 15cm'
    }
  },
  {
    id: 'prod-5',
    name: 'Veloce Mechanical Keyboard - RGB Tactile',
    slug: 'veloce-mechanical-keyboard',
    description: 'Hot-swappable tactile switches, double-shot PBT keycaps, and customizable RGB backlight.',
    fullDescription: 'Engineered for coders and gamers. Compact 75% layout with CNC machined aluminum frame, pre-lubed tactile switches, gasket mount for soft acoustics, multi-device Bluetooth/2.4Ghz/USB-C connection, and custom QMK/VIA key mapping.',
    price: 119.00,
    originalPrice: 139.99,
    category: 'electronics',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    stock: 22,
    rating: 4.8,
    reviewCount: 112,
    tags: ['keyboard', 'gaming', 'tech'],
    isFeatured: true,
    isNew: true,
    specs: {
      'Switch Type': 'Pre-lubed Brown Tactile Switches',
      'Layout': '75% Layout (84 keys)',
      'Connectivity': 'Triple Mode: USB-C, 2.4G Wireless, Bluetooth 5.0',
      'Battery': '4000 mAh'
    }
  },
  {
    id: 'prod-6',
    name: 'Organic Heavyweight Fleece Hoodie',
    slug: 'organic-heavyweight-fleece-hoodie',
    description: '450 GSM combed organic cotton sweater with double-lined hood and relaxed fit.',
    fullDescription: 'The ultimate essential pullover hoodie. Crafted from 100% GOTS certified organic cotton, brushed fleece interior, heavy-duty ribbing at cuffs and hem, and zero synthetic plastics or polyesters.',
    price: 78.00,
    originalPrice: 95.00,
    category: 'apparel',
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80',
    stock: 40,
    rating: 4.7,
    reviewCount: 63,
    tags: ['cotton', 'apparel', 'cozy'],
    isFeatured: false,
    isNew: false,
    specs: {
      'Fabric Weight': '450 GSM Organic Cotton',
      'Fit': 'Relaxed Unisex Fit',
      'Care': 'Machine wash cold, tumble dry low'
    }
  },
  {
    id: 'prod-7',
    name: 'Kanso Ceramic Pour-Over Coffee Dripper Set',
    slug: 'kanso-coffee-dripper-set',
    description: 'Handmade stoneware ceramic dripper with thermal carafe and glass mug set.',
    fullDescription: 'Craft the perfect artisanal morning cup. Engineered internal ribbing accelerates extraction speed for optimal blooming and flavor extraction. Includes heat-resistant borosilicate glass server and 50 unbleached paper filters.',
    price: 48.99,
    originalPrice: 59.99,
    category: 'home',
    image: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=800&q=80',
    stock: 15,
    rating: 4.9,
    reviewCount: 76,
    tags: ['coffee', 'kitchen', 'ceramic'],
    isFeatured: false,
    isNew: true,
    specs: {
      'Capacity': '600 ml (2-4 cups)',
      'Material': 'High-fire Matte Stoneware',
      'Dishwasher Safe': 'Yes'
    }
  },
  {
    id: 'prod-8',
    name: 'Nordic Polarized Titanium Sunglasses',
    slug: 'nordic-polarized-sunglasses',
    description: 'Ultra-lightweight titanium frame with UV400 anti-glare TAC polarized lenses.',
    fullDescription: 'Sleek Scandinavian design weighing just 18 grams. Eliminates harsh glare from snow and water while enhancing contrast and visual clarity. Includes magnetic hardshell leather folding case.',
    price: 89.00,
    originalPrice: 110.00,
    category: 'accessories',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
    stock: 28,
    rating: 4.5,
    reviewCount: 39,
    tags: ['eyewear', 'style', 'summer'],
    isFeatured: false,
    isNew: false,
    specs: {
      'Frame Material': 'Beta-Titanium',
      'Lens Protection': '100% UV400 Polarized (Cat 3)',
      'Weight': '18g'
    }
  }
];
