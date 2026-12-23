import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Category, slugifyText } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { Cart } from '../models/Cart.js';
import { Wishlist } from '../models/Wishlist.js';
import { Order } from '../models/Order.js';
import { Payment } from '../models/Payment.js';
import { Review } from '../models/Review.js';
import { calculateOrderPricing } from '../services/pricingService.js';

const categoriesData = [
  {
    name: 'Mobiles',
    description: 'Latest 5G smartphones, budget champions, tablets, and mobile accessories.',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Electronics',
    description: 'Audio gear, laptops, smart TVs, power banks, wearables, and everyday tech.',
    image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Fashion',
    description: 'Modern apparel, footwear, jackets, and timeless wardrobe essentials.',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Home & Living',
    description: 'Minimalist decor, smart lighting, kitchen appliances, and cozy bedding.',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Beauty & Care',
    description: 'Daily skincare, fragrances, grooming kits, and self-care favorites.',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Sports & Fitness',
    description: 'Training gear, yoga essentials, running shoes, and outdoor accessories.',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Books & Stationery',
    description: 'Bestselling tech & fiction reads, journals, and desk organizers.',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Gaming',
    description: 'Controllers, RGB mice, mechanical keyboards, and high-refresh monitors.',
    image: 'https://images.unsplash.com/photo-1600861194942-f883de0dfe96?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Kitchen Appliances',
    description: 'Electric kettles, blenders, mixer grinders, toasters, and air fryers.',
    image: 'https://images.unsplash.com/photo-1570222094114-d02fcf48464d?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Sneakers & Shoes',
    description: 'Adidas Samba, Nike Air Force 1, Jordan, Puma One8, and running shoes.',
    image: 'https://images.unsplash.com/photo-1656944227421-416b1d2186c9?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Clothing',
    description: 'Streetwear tees, hoodies, cargo joggers, shirts, denim, and ethnic wear.',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
  },
];

function buildProducts(catMap) {
  return [
    {
      name: 'AeroSound Pro ANC Wireless Headphones',
      sku: 'KH-EL-1001',
      brand: 'AeroSound',
      category: catMap['electronics'],
      description:
        'Experience studio-grade clarity with 42dB hybrid active noise cancellation, plush memory-foam earcups, and an impressive 48-hour battery life. Built for long commutes, coding marathons, and crisp conference calls.',
      highlights: [
        '42dB Hybrid Active Noise Cancellation',
        '48 hours playtime with USB-C fast charging',
        'Bluetooth 5.3 with dual-device multipoint pairing',
        '40mm custom titanium-coated dynamic drivers',
      ],
      specifications: [
        { key: 'Driver Size', value: '40 mm Dynamic' },
        { key: 'Battery Life', value: '48 Hours (ANC Off) / 34 Hours (ANC On)' },
        { key: 'Connectivity', value: 'Bluetooth 5.3 + 3.5mm AUX' },
        { key: 'Weight', value: '248 g' },
        { key: 'Warranty', value: '1 Year Manufacturer Warranty' },
      ],
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 6999,
      price: 3999,
      stock: 34,
      soldCount: 284,
      ratingsAverage: 4.8,
      ratingsCount: 2,
      isTrending: true,
      isBestSeller: true,
      isFeatured: true,
    },
    {
      name: 'NovaWatch Series 5 AMOLED Smartwatch',
      sku: 'KH-EL-1002',
      brand: 'NovaTech',
      category: catMap['electronics'],
      description:
        'A sleek aerospace-aluminum smartwatch featuring a vivid 1.96-inch Always-On AMOLED display, built-in GPS, SpO2 & heart-rate tracking, and Bluetooth calling straight from your wrist.',
      highlights: [
        '1.96" Always-On AMOLED (1000 nits brightness)',
        '100+ sports modes & automatic workout detection',
        '7-day typical battery life with magnetic charger',
        'IP68 water and dust resistant',
      ],
      specifications: [
        { key: 'Display', value: '1.96-inch AMOLED, 410x502 px' },
        { key: 'Water Resistance', value: 'IP68' },
        { key: 'Sensors', value: 'Heart Rate, SpO2, Sleep, Accelerometer' },
        { key: 'Compatibility', value: 'Android 8.0+ & iOS 13+' },
        { key: 'Warranty', value: '1 Year' },
      ],
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 5499,
      price: 2999,
      stock: 6,
      lowStockThreshold: 8,
      soldCount: 412,
      ratingsAverage: 4.6,
      ratingsCount: 1,
      isTrending: true,
      isBestSeller: true,
      isFeatured: true,
    },
    {
      name: 'ZenBook UltraSlim 14" Laptop (16GB / 512GB)',
      sku: 'KH-EL-1003',
      brand: 'CoreCraft',
      category: catMap['electronics'],
      description:
        'Engineered for students, developers, and creators. Feather-light aluminum chassis weighing just 1.29 kg with a crisp 2.2K anti-glare display, backlit keyboard, and all-day battery.',
      highlights: [
        '13th Gen Core i5 / 16GB LPDDR5 RAM / 512GB NVMe SSD',
        '14" 2.2K IPS anti-glare display (100% sRGB)',
        'Up to 12 hours battery with 65W USB-C charging',
        'Fingerprint power button & Wi-Fi 6E',
      ],
      specifications: [
        { key: 'Processor', value: '10-Core Mobile Processor up to 4.6 GHz' },
        { key: 'Memory', value: '16 GB LPDDR5' },
        { key: 'Storage', value: '512 GB PCIe Gen4 SSD' },
        { key: 'Weight', value: '1.29 kg' },
        { key: 'OS', value: 'Windows 11 Home' },
      ],
      images: [
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 68990,
      price: 52990,
      stock: 4,
      lowStockThreshold: 6,
      soldCount: 95,
      ratingsAverage: 4.9,
      ratingsCount: 1,
      isFeatured: true,
      isBestSeller: true,
    },
    {
      name: 'KeyFlow 75% Wireless Mechanical Keyboard',
      sku: 'KH-EL-1004',
      brand: 'KeyFlow',
      category: catMap['electronics'],
      description:
        'Hot-swappable gasket-mounted mechanical keyboard crafted for developers and gamers alike. Pre-lubed tactile switches, PBT double-shot keycaps, and tri-mode wireless connectivity.',
      highlights: [
        'Compact 75% layout with CNC volume knob',
        'Tri-mode: Bluetooth 5.1, 2.4GHz dongle, USB-C wired',
        'Hot-swappable PCB (supports 3-pin & 5-pin switches)',
        '4000mAh battery with customizable per-key backlight',
      ],
      specifications: [
        { key: 'Layout', value: '82 Keys (75%)' },
        { key: 'Switch Type', value: 'Tactile Brown (Pre-lubed)' },
        { key: 'Keycaps', value: 'Double-shot PBT' },
        { key: 'Battery', value: '4000 mAh' },
      ],
      images: [
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 5999,
      price: 4199,
      stock: 22,
      soldCount: 163,
      ratingsAverage: 4.7,
      ratingsCount: 0,
      isTrending: true,
    },
    {
      name: 'PixelLens Mirrorless Camera Kit (24MP)',
      sku: 'KH-EL-1005',
      brand: 'PixelLens',
      category: catMap['electronics'],
      description:
        'Capture razor-sharp 4K video and vibrant low-light photos with a compact 24.2MP APS-C sensor, fast eye-tracking autofocus, and vari-angle flip screen.',
      highlights: [
        '24.2MP APS-C CMOS sensor with 16-50mm kit lens',
        '4K 30fps video recording with clean HDMI output',
        'Fast real-time eye autofocus',
        'Built-in Wi-Fi for instant phone transfers',
      ],
      specifications: [
        { key: 'Resolution', value: '24.2 MP' },
        { key: 'Video', value: '4K @ 30fps / 1080p @ 120fps' },
        { key: 'Screen', value: '3.0" Flip Touchscreen LCD' },
        { key: 'Weight', value: '343 g (Body Only)' },
      ],
      images: [
        'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 59999,
      price: 46999,
      stock: 9,
      soldCount: 44,
      ratingsAverage: 4.8,
      ratingsCount: 0,
      isFeatured: true,
    },
    {
      name: 'PulseMini Portable Bluetooth Speaker',
      sku: 'KH-EL-1006',
      brand: 'AeroSound',
      category: catMap['electronics'],
      description:
        'Pocket-sized speaker that delivers room-filling 360° sound with punchy bass, IP67 waterproof shell, and 18-hour battery life.',
      highlights: [
        '16W RMS dual passive radiator output',
        'IP67 waterproof, dustproof & floatable',
        'Stereo pairing support with a second PulseMini',
        '18 hours playtime on a single charge',
      ],
      specifications: [
        { key: 'Output Power', value: '16W RMS' },
        { key: 'Water Rating', value: 'IP67' },
        { key: 'Charging', value: 'USB-C (2.5 Hours)' },
        { key: 'Weight', value: '390 g' },
      ],
      images: [
        'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2999,
      price: 1599,
      stock: 52,
      soldCount: 330,
      ratingsAverage: 4.5,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'StrideAir Everyday Knit Sneakers',
      sku: 'KH-FA-2001',
      brand: 'UrbanStride',
      category: catMap['fashion'],
      description:
        'Breathable engineered-knit sneakers with cloud-foam midsoles designed for effortless all-day walking, campus commutes, and weekend travel.',
      highlights: [
        'Breathable seamless mesh upper',
        'Responsive EVA + memory foam insole',
        'Anti-slip rubber outsole traction pods',
        'Ultra-lightweight at 265g per shoe',
      ],
      specifications: [
        { key: 'Upper Material', value: 'Engineered Knit Mesh' },
        { key: 'Sole', value: 'High-rebound EVA + Rubber' },
        { key: 'Closure', value: 'Lace-Up' },
        { key: 'Care', value: 'Wipe with damp cloth' },
      ],
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 3999,
      price: 1999,
      stock: 41,
      soldCount: 518,
      ratingsAverage: 4.7,
      ratingsCount: 1,
      isTrending: true,
      isBestSeller: true,
      isFeatured: true,
    },
    {
      name: 'Nomad Classic Cotton Overshirt Jacket',
      sku: 'KH-FA-2002',
      brand: 'NorthLoft',
      category: catMap['fashion'],
      description:
        'Heavyweight brushed-twill overshirt crafted from 100% organic cotton. Versatile enough to layer over a crisp tee or wear solo as a smart-casual shirt.',
      highlights: [
        '100% breathable organic cotton twill (280 GSM)',
        'Relaxed regular fit with dual chest pockets',
        'Matte tortoiseshell buttons',
        'Pre-shrunk & enzyme-washed for softness',
      ],
      specifications: [
        { key: 'Fabric', value: '100% Organic Cotton' },
        { key: 'Fit', value: 'Relaxed Regular' },
        { key: 'Pattern', value: 'Solid' },
        { key: 'Wash Care', value: 'Cold Machine Wash' },
      ],
      images: [
        'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2999,
      price: 1699,
      stock: 19,
      soldCount: 148,
      ratingsAverage: 4.5,
      ratingsCount: 0,
      isTrending: true,
    },
    {
      name: 'MetroPack Water-Resistant Laptop Backpack (26L)',
      sku: 'KH-FA-2003',
      brand: 'NomadGear',
      category: catMap['fashion'],
      description:
        'Clean minimalist daily backpack with a padded 16" laptop sleeve, hidden passport pocket, trolley strap, and durable recycled Oxford fabric.',
      highlights: [
        'Fits up to 16-inch laptops comfortably',
        'Water-resistant recycled polyester fabric',
        'USB pass-through port & luggage strap',
        'Ergonomic breathable mesh shoulder straps',
      ],
      specifications: [
        { key: 'Capacity', value: '26 Litres' },
        { key: 'Material', value: '900D Recycled Polyester' },
        { key: 'Dimensions', value: '46 x 31 x 16 cm' },
        { key: 'Warranty', value: '2 Years' },
      ],
      images: [
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2499,
      price: 1399,
      stock: 28,
      soldCount: 276,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'Solis Polarized Wayfarer Sunglasses',
      sku: 'KH-FA-2004',
      brand: 'Solis',
      category: catMap['fashion'],
      description:
        'Hand-finished acetate sunglasses with UV400 polarized lenses that cut harsh glare while staying featherlight on your nose bridge.',
      highlights: [
        '100% UV400 polarized glare-free lenses',
        'Durable bio-acetate frame with spring hinges',
        'Includes vegan leather hard case & microfiber cloth',
      ],
      specifications: [
        { key: 'Frame Material', value: 'Bio-Acetate' },
        { key: 'Lens Type', value: 'Polarized UV400' },
        { key: 'Fit', value: 'Medium / Unisex' },
      ],
      images: [
        'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 1999,
      price: 899,
      stock: 60,
      soldCount: 198,
      ratingsAverage: 4.4,
      ratingsCount: 0,
    },
    {
      name: 'LumenArc Minimalist LED Desk Lamp',
      sku: 'KH-HL-3001',
      brand: 'LumenArc',
      category: catMap['home-living'],
      description:
        'Eye-care architect desk lamp with stepless dimming, 5 color temperature presets (2700K–6500K), memory function, and a brushed aluminum arm.',
      highlights: [
        'Zero-flicker CRI 95+ eye-comfort LEDs',
        '5 color modes & smooth touch dimmer slider',
        'Built-in 10W USB-A charging port in base',
        'Adjustable dual-hinge anodized aluminum frame',
      ],
      specifications: [
        { key: 'Power', value: '12W LED' },
        { key: 'Color Temp', value: '2700K - 6500K' },
        { key: 'Material', value: 'Aluminum Alloy & ABS' },
        { key: 'Warranty', value: '2 Years' },
      ],
      images: [
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2999,
      price: 1799,
      stock: 25,
      soldCount: 221,
      ratingsAverage: 4.7,
      ratingsCount: 0,
      isTrending: true,
      isFeatured: true,
    },
    {
      name: 'BrewCraft Pour-Over Ceramic Coffee Set',
      sku: 'KH-HL-3002',
      brand: 'BrewCraft',
      category: catMap['home-living'],
      description:
        'Start your mornings right with a stoneware ceramic dripper, borosilicate glass carafe (600ml), and two insulated minimalist mugs.',
      highlights: [
        '600ml heat-resistant borosilicate glass server',
        'Lead-free matte glazed ceramic V60 dripper',
        'Includes 40 unbleached paper filters',
        'Dishwasher safe',
      ],
      specifications: [
        { key: 'Capacity', value: '600 ml (3-4 Cups)' },
        { key: 'Material', value: 'Ceramic & Borosilicate Glass' },
        { key: 'In the Box', value: 'Dripper, Server, 2 Mugs, Filters' },
      ],
      images: [
        'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2299,
      price: 1299,
      stock: 5,
      lowStockThreshold: 8,
      soldCount: 112,
      ratingsAverage: 4.8,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'CloudWeave 400TC Cotton Bedsheet Set (Queen)',
      sku: 'KH-HL-3003',
      brand: 'CloudWeave',
      category: catMap['home-living'],
      description:
        'Hotel-grade 400 thread-count long-staple cotton sateen bedsheet with two matching pillow covers. Naturally cooling, breathable, and wrinkle-resistant.',
      highlights: [
        '100% combed long-staple cotton sateen',
        'OEKO-TEX certified skin-friendly dyes',
        'Fits mattresses up to 12 inches deep',
      ],
      specifications: [
        { key: 'Size', value: 'Queen (90 x 100 inches)' },
        { key: 'Thread Count', value: '400 TC' },
        { key: 'Contents', value: '1 Bedsheet + 2 Pillow Covers' },
      ],
      images: [
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 3499,
      price: 1899,
      stock: 18,
      soldCount: 139,
      ratingsAverage: 4.5,
      ratingsCount: 0,
    },
    {
      name: 'Botanica Vitamin C Glow Serum (30ml)',
      sku: 'KH-BC-4001',
      brand: 'BotanicaLab',
      category: catMap['beauty-care'],
      description:
        'Dermatologist-tested daily serum powered by 10% stabilized Vitamin C, Niacinamide, and Hyaluronic Acid to brighten dull skin and boost hydration.',
      highlights: [
        '10% Ethyl Ascorbic Acid + 5% Niacinamide',
        'Fragrance-free, paraben-free & vegan formula',
        'Suitable for all skin types including sensitive skin',
      ],
      specifications: [
        { key: 'Volume', value: '30 ml' },
        { key: 'Key Ingredients', value: 'Vitamin C, Niacinamide, Hyaluronic Acid' },
        { key: 'Skin Type', value: 'All Skin Types' },
      ],
      images: [
        'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 899,
      price: 549,
      stock: 72,
      soldCount: 389,
      ratingsAverage: 4.7,
      ratingsCount: 0,
      isBestSeller: true,
      isTrending: true,
    },
    {
      name: 'AmberWood Eau de Parfum (100ml)',
      sku: 'KH-BC-4002',
      brand: 'AuraMaison',
      category: catMap['beauty-care'],
      description:
        'A warm, modern unisex fragrance opening with crisp bergamot and cardamom, settling smoothly into cedarwood, amber, and soft musk.',
      highlights: [
        'Long-lasting 20% Eau de Parfum concentration',
        'Up to 10 hours wear time',
        'Cruelty-free & IFRA compliant oils',
      ],
      specifications: [
        { key: 'Volume', value: '100 ml' },
        { key: 'Notes', value: 'Bergamot, Cardamom, Cedarwood, Amber' },
        { key: 'Type', value: 'Unisex EDP' },
      ],
      images: [
        'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2499,
      price: 1499,
      stock: 16,
      soldCount: 154,
      ratingsAverage: 4.6,
      ratingsCount: 0,
    },
    {
      name: 'FlexGrip Eco TPE Yoga Mat (6mm)',
      sku: 'KH-SF-5001',
      brand: 'ZenFlex',
      category: catMap['sports-fitness'],
      description:
        'Dual-layer non-slip eco-friendly TPE yoga mat with laser-etched alignment lines and 6mm joint-cushioning thickness for home workouts and studios.',
      highlights: [
        'Biodegradable, PVC-free TPE material',
        'Laser alignment guides for better posture',
        'Sweat-resistant dual textured grip',
        'Free carrying strap included',
      ],
      specifications: [
        { key: 'Thickness', value: '6 mm' },
        { key: 'Dimensions', value: '183 x 61 cm' },
        { key: 'Weight', value: '880 g' },
      ],
      images: [
        'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 1599,
      price: 799,
      stock: 46,
      soldCount: 247,
      ratingsAverage: 4.5,
      ratingsCount: 0,
      isTrending: true,
    },
    {
      name: 'HydroSteel Insulated Water Bottle (1L)',
      sku: 'KH-SF-5002',
      brand: 'HydroSteel',
      category: catMap['sports-fitness'],
      description:
        'Double-wall vacuum-insulated stainless steel bottle keeping drinks ice cold for 24 hours or steaming hot for 12 hours. Zero condensation, BPA-free.',
      highlights: [
        'Food-grade 18/8 stainless steel',
        '24h Cold / 12h Hot vacuum insulation',
        'Powder-coated sweat-proof matte finish',
        'Leakproof wide-mouth flip cap',
      ],
      specifications: [
        { key: 'Capacity', value: '1000 ml' },
        { key: 'Material', value: '304 Stainless Steel' },
        { key: 'BPA Free', value: 'Yes' },
      ],
      images: [
        'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 1199,
      price: 699,
      stock: 85,
      soldCount: 410,
      ratingsAverage: 4.8,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'HexCore Adjustable Dumbbell Pair (2x10kg)',
      sku: 'KH-SF-5003',
      brand: 'IronPeak',
      category: catMap['sports-fitness'],
      description:
        'Versatile home-gym dumbbell kit with anti-roll rubberized hex plates, knurled steel grips, and secure spin-lock collars.',
      highlights: [
        'Total 20kg adjustable weight set',
        'Floor-safe anti-roll hex plates',
        'Ergonomic non-slip chrome handles',
      ],
      specifications: [
        { key: 'Total Weight', value: '20 kg (2 x 10 kg)' },
        { key: 'Grip', value: 'Knurled Chrome Steel' },
        { key: 'Coating', value: 'Odor-free Rubber' },
      ],
      images: [
        'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 4499,
      price: 2699,
      stock: 3,
      lowStockThreshold: 6,
      soldCount: 82,
      ratingsAverage: 4.6,
      ratingsCount: 0,
    },
    {
      name: 'Designing Clean Full-Stack Systems (Paperback)',
      sku: 'KH-BS-6001',
      brand: 'CodePress',
      category: catMap['books-stationery'],
      description:
        'A hands-on modern guide covering REST APIs, database modeling, caching, payment webhooks, and deployment architectures with practical JavaScript examples.',
      highlights: [
        '420 richly illustrated pages',
        'Real-world e-commerce & fintech case studies',
        'Companion GitHub exercises included',
      ],
      specifications: [
        { key: 'Format', value: 'Paperback' },
        { key: 'Pages', value: '420' },
        { key: 'Language', value: 'English' },
        { key: 'Edition', value: '2nd Edition (2026)' },
      ],
      images: [
        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 899,
      price: 599,
      stock: 38,
      soldCount: 192,
      ratingsAverage: 4.9,
      ratingsCount: 0,
      isTrending: true,
    },
    {
      name: 'CraftGrid Hardcover Dot-Grid Journal (A5)',
      sku: 'KH-BS-6002',
      brand: 'CraftGrid',
      category: catMap['books-stationery'],
      description:
        'Linen-bound A5 notebook with 192 bleed-resistant 120 GSM ivory pages, flat-lay stitching, dual ribbon bookmarks, and an expandable rear pocket.',
      highlights: [
        '120 GSM fountain-pen friendly ivory paper',
        '180° flat-lay thread-sewn binding',
        'Includes elastic closure & sticker index sheet',
      ],
      specifications: [
        { key: 'Size', value: 'A5 (14.8 x 21 cm)' },
        { key: 'Pages', value: '192 Numbered Dot-Grid Pages' },
        { key: 'Paper Weight', value: '120 GSM' },
      ],
      images: [
        'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 599,
      price: 349,
      stock: 94,
      soldCount: 315,
      ratingsAverage: 4.7,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'VoltX 14 5G Smartphone (8GB RAM / 256GB, Midnight Black)',
      sku: 'KH-MB-7001',
      brand: 'VoltX',
      category: catMap['mobiles'],
      description:
        'Flagship-grade 5G smartphone featuring a 120Hz LTPO AMOLED display, 50MP OIS triple camera system, blazing 4nm processor, and 67W SuperCharge battery that reaches 50% in 18 minutes.',
      highlights: [
        '6.67" 1.5K 120Hz AMOLED Display (1800 nits peak)',
        '50MP Sony OIS Main + 8MP Ultra-Wide Camera',
        '5500mAh Battery with 67W Fast Charger in box',
        '8GB LPDDR5X RAM + 256GB UFS 4.0 Storage',
      ],
      specifications: [
        { key: 'RAM / Storage', value: '8 GB / 256 GB' },
        { key: 'Display', value: '6.67 inch AMOLED, 120Hz' },
        { key: 'Rear Camera', value: '50MP OIS + 8MP + 2MP' },
        { key: 'Battery', value: '5500 mAh, 67W Fast Charge' },
        { key: 'Warranty', value: '1 Year Manufacturer Warranty' },
      ],
      images: [
        'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 32999,
      price: 23999,
      stock: 19,
      soldCount: 642,
      ratingsAverage: 4.7,
      ratingsCount: 0,
      isTrending: true,
      isBestSeller: true,
      isFeatured: true,
    },
    {
      name: 'ApexPhone Neo 5G (6GB RAM / 128GB, Ocean Blue)',
      sku: 'KH-MB-7002',
      brand: 'ApexMobile',
      category: catMap['mobiles'],
      description:
        'Value-packed 5G bestseller built for smooth multitasking, crisp social photography, and 2-day battery endurance — complete with stereo speakers and side fingerprint unlock.',
      highlights: [
        '6.5" Full HD+ 90Hz Display with Gorilla Glass 5',
        '50MP Dual AI Rear Camera + 16MP Selfie Camera',
        '5000mAh All-Day Battery with 33W Charger',
        'Expandable storage up to 1TB via microSD',
      ],
      specifications: [
        { key: 'RAM / Storage', value: '6 GB / 128 GB' },
        { key: 'Network', value: 'Dual 5G SIM' },
        { key: 'Battery', value: '5000 mAh' },
        { key: 'OS', value: 'Android 15' },
      ],
      images: [
        'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 18999,
      price: 13499,
      stock: 31,
      soldCount: 825,
      ratingsAverage: 4.4,
      ratingsCount: 0,
      isBestSeller: true,
      isTrending: true,
    },
    {
      name: 'SonicPods Pro TWS Wireless Earbuds (40h Playtime)',
      sku: 'KH-EL-1007',
      brand: 'AeroSound',
      category: catMap['electronics'],
      description:
        'Pocket-friendly true wireless earbuds with 32dB Active Noise Cancellation, quad-mic ENC for crystal clear calls, low-latency gaming mode, and IPX5 sweat protection.',
      highlights: [
        '32dB ANC + Transparency Mode',
        '40 hours combined battery with fast charging',
        '10mm deep bass drivers + 50ms Gaming Mode',
        'IPX5 water and sweat resistant',
      ],
      specifications: [
        { key: 'Driver', value: '10 mm Dynamic Bass' },
        { key: 'Playback', value: '40 Hours Total' },
        { key: 'Bluetooth', value: 'v5.3' },
        { key: 'Water Resistance', value: 'IPX5' },
      ],
      images: [
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 3999,
      price: 1499,
      stock: 64,
      soldCount: 1120,
      ratingsAverage: 4.5,
      ratingsCount: 0,
      isTrending: true,
      isBestSeller: true,
    },
    {
      name: 'VisionMax 43" 4K Ultra HD Smart Google LED TV',
      sku: 'KH-EL-1008',
      brand: 'VisionMax',
      category: catMap['electronics'],
      description:
        'Bezel-less 4K HDR10 smart television with Dolby Audio 24W speakers, built-in Chromecast, voice remote, and instant access to Prime Video, Netflix, YouTube, and Hotstar.',
      highlights: [
        '43-inch 4K UHD (3840x2160) HDR10 Bezel-Less Display',
        '24W Dolby Audio Stereo Box Speakers',
        'Google TV OS with Voice Remote & Wi-Fi',
        '3 HDMI + 2 USB Ports for consoles & soundbars',
      ],
      specifications: [
        { key: 'Screen Size', value: '43 Inches (108 cm)' },
        { key: 'Resolution', value: '4K Ultra HD (3840 x 2160)' },
        { key: 'Sound Output', value: '24W Dolby Audio' },
        { key: 'Warranty', value: '1 Year Comprehensive' },
      ],
      images: [
        'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 36999,
      price: 22999,
      stock: 7,
      lowStockThreshold: 8,
      soldCount: 214,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isFeatured: true,
      isBestSeller: true,
    },
    {
      name: 'VoltCore 20000mAh 22.5W Fast Charging Power Bank',
      sku: 'KH-MB-7003',
      brand: 'VoltCore',
      category: catMap['mobiles'],
      description:
        'Compact triple-output lithium-polymer power bank capable of charging smartphones up to 4 times with PD 3.0 & QC 3.0 two-way fast charging.',
      highlights: [
        '20000mAh high-density Li-Polymer cell',
        '22.5W fast charging (Dual USB-A + USB-C PD)',
        '12-layer short-circuit & temperature protection',
        'Digital LED battery percentage display',
      ],
      specifications: [
        { key: 'Capacity', value: '20000 mAh' },
        { key: 'Max Output', value: '22.5W PD / QC 3.0' },
        { key: 'Weight', value: '412 g' },
      ],
      images: [
        'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2999,
      price: 1299,
      stock: 48,
      soldCount: 730,
      ratingsAverage: 4.5,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'CrispAir 4.2L Digital Air Fryer (1400W)',
      sku: 'KH-HL-3004',
      brand: 'CookEasy',
      category: catMap['home-living'],
      description:
        'Cook crispy samosas, fries, paneer tikka, and roasted veggies with up to 90% less oil using rapid 360° hot-air circulation and 8 one-touch presets.',
      highlights: [
        '4.2L non-stick dishwasher-safe frying basket',
        '8 smart presets + digital touchscreen timer',
        'Up to 90% less oil with even crispiness',
        'Auto shut-off & cool-touch handle',
      ],
      specifications: [
        { key: 'Capacity', value: '4.2 Litres' },
        { key: 'Power', value: '1400W' },
        { key: 'Temperature', value: '80°C – 200°C' },
        { key: 'Warranty', value: '2 Years' },
      ],
      images: [
        'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 6999,
      price: 3699,
      stock: 15,
      soldCount: 348,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isTrending: true,
      isBestSeller: true,
    },
    {
      name: 'TrimEdge Pro Cordless Beard Trimmer (120 Min Runtime)',
      sku: 'KH-BC-4003',
      brand: 'TrimEdge',
      category: catMap['beauty-care'],
      description:
        'Precision self-sharpening stainless steel trimmer with 40 length settings (0.5mm–20mm), USB-C quick charge, and travel lock.',
      highlights: [
        '40 lock-in length settings (0.5mm precision)',
        '120 minutes cordless use per charge',
        'Skin-friendly washable blades',
        'USB-C charging with travel lock',
      ],
      specifications: [
        { key: 'Runtime', value: '120 Minutes' },
        { key: 'Blade Material', value: 'Stainless Steel' },
        { key: 'Length Settings', value: '40 Steps (0.5 – 20 mm)' },
      ],
      images: [
        'https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2499,
      price: 1199,
      stock: 54,
      soldCount: 590,
      ratingsAverage: 4.4,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'ErgoFlex High-Back Mesh Office & Study Chair',
      sku: 'KH-HL-3005',
      brand: 'ErgoFlex',
      category: catMap['home-living'],
      description:
        'Breathable ergonomic mesh desk chair with adjustable lumbar support, cushioned seat foam, 360° swivel base, and smooth height adjustment for long coding sessions.',
      highlights: [
        'Dynamic lumbar support & breathable Korean mesh',
        'Heavy-duty BIFMA-certified hydraulic gas lift',
        '135° tilt lock with padded armrests',
        'Supports up to 120 kg weight capacity',
      ],
      specifications: [
        { key: 'Material', value: 'Breathable Mesh & Steel Base' },
        { key: 'Max Load', value: '120 kg' },
        { key: 'Assembly', value: 'DIY in 15 mins (Tools Included)' },
        { key: 'Warranty', value: '3 Years' },
      ],
      images: [
        'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 11999,
      price: 6499,
      stock: 5,
      lowStockThreshold: 8,
      soldCount: 176,
      ratingsAverage: 4.7,
      ratingsCount: 0,
      isFeatured: true,
    },
    {
      name: 'TabPro 11" 2K Android Tablet (8GB / 128GB, Wi-Fi)',
      sku: 'KH-MB-7004',
      brand: 'VoltX',
      category: catMap['mobiles'],
      description:
        'Ultra-thin metal tablet built for notes, split-screen multitasking, and binge-watching with quad Dolby Atmos speakers and a massive 8600mAh battery.',
      highlights: [
        '11-inch 2K 90Hz eye-care LCD display',
        'Quad speakers with Dolby Atmos tuning',
        '8600mAh all-day battery with 33W fast charge',
        'Supports optional stylus & Bluetooth keyboard',
      ],
      specifications: [
        { key: 'RAM / Storage', value: '8 GB / 128 GB' },
        { key: 'Display', value: '11 inch 2K, 90Hz' },
        { key: 'Battery', value: '8600 mAh' },
        { key: 'Weight', value: '485 g' },
      ],
      images: [
        'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 29999,
      price: 21499,
      stock: 16,
      soldCount: 412,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isTrending: true,
      isBestSeller: true,
      isFeatured: true,
    },
    {
      name: 'ProPad Wireless Gaming Controller (PC / Console)',
      sku: 'KH-GM-8001',
      brand: 'PlayZone',
      category: catMap['gaming'],
      description:
        'Ergonomic low-latency wireless gamepad with Hall-effect drift-free joysticks, dual haptic motors, and 18-hour rechargeable battery.',
      highlights: [
        'Zero-drift Hall-effect analog sticks',
        'Dual vibration motors & pressure-sensitive triggers',
        'Works wirelessly with PC, Android, and consoles',
      ],
      specifications: [
        { key: 'Connectivity', value: '2.4GHz / Bluetooth / USB-C' },
        { key: 'Battery Life', value: '18 Hours' },
        { key: 'Compatibility', value: 'Windows, Android, Console' },
      ],
      images: [
        'https://images.unsplash.com/photo-1600861194942-f883de0dfe96?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 4499,
      price: 2699,
      stock: 27,
      soldCount: 530,
      ratingsAverage: 4.7,
      ratingsCount: 0,
      isTrending: true,
      isBestSeller: true,
    },
    {
      name: 'HyperClick RGB Ultralight Gaming Mouse (16000 DPI)',
      sku: 'KH-GM-8002',
      brand: 'KeyFlow',
      category: catMap['gaming'],
      description:
        'Precision 59-gram gaming mouse with optical 16000 DPI sensor, PTFE glide skates, braided flex cable, and 6 programmable buttons.',
      highlights: [
        '16000 DPI optical sensor (400 IPS tracking)',
        'Featherlight 59g honeycomb-free shell',
        '80M-click optical microswitches',
      ],
      specifications: [
        { key: 'Max DPI', value: '16000 DPI' },
        { key: 'Weight', value: '59 g' },
        { key: 'Polling Rate', value: '1000 Hz' },
      ],
      images: [
        'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2999,
      price: 1599,
      stock: 38,
      soldCount: 615,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'UltraView 27" QHD 165Hz IPS Gaming Monitor',
      sku: 'KH-GM-8003',
      brand: 'VisionMax',
      category: catMap['gaming'],
      description:
        'Fluid 165Hz refresh rate with 1ms response time, HDR400 support, 99% sRGB color accuracy, and height-adjustable stand built for both gaming and coding.',
      highlights: [
        '27" QHD (2560x1440) Fast IPS Panel',
        '165Hz Refresh Rate & 1ms GtG Response',
        'AMD FreeSync Premium & G-Sync Compatible',
      ],
      specifications: [
        { key: 'Resolution', value: '2560 x 1440 (2K QHD)' },
        { key: 'Refresh Rate', value: '165 Hz' },
        { key: 'Ports', value: '2× HDMI 2.0, 1× DisplayPort 1.4' },
      ],
      images: [
        'https://images.unsplash.com/photo-1547082299-de196ea013d6?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 28999,
      price: 19499,
      stock: 6,
      lowStockThreshold: 8,
      soldCount: 198,
      ratingsAverage: 4.8,
      ratingsCount: 0,
      isFeatured: true,
    },
    {
      name: 'UrbanCore Heavyweight Cotton T-Shirt (Pack of 2)',
      sku: 'KH-FA-2005',
      brand: 'UrbanCore',
      category: catMap['fashion'],
      description:
        'Breathable 220 GSM combed cotton crew-neck tees designed for everyday wear with zero shrinkage and durable double-stitched collars.',
      highlights: [
        '100% bio-washed combed cotton (220 GSM)',
        'Relaxed regular fit, pre-shrunk',
        'Value pack of 2 solid essentials',
      ],
      specifications: [
        { key: 'Fabric', value: '100% Cotton' },
        { key: 'Fit', value: 'Regular Fit' },
        { key: 'Pack Size', value: '2 T-Shirts' },
      ],
      images: [
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 1599,
      price: 799,
      stock: 80,
      soldCount: 1290,
      ratingsAverage: 4.4,
      ratingsCount: 0,
      isBestSeller: true,
      isTrending: true,
    },
    {
      name: 'DenimCraft Slim-Fit Stretch Jeans (Indigo Blue)',
      sku: 'KH-FA-2006',
      brand: 'DenimCraft',
      category: catMap['fashion'],
      description:
        'Classic five-pocket indigo denim blended with 2% elastane for unrestricted movement and all-day comfort from lectures to weekends.',
      highlights: [
        '98% Cotton / 2% Elastane comfort stretch',
        'Mid-rise slim tapered silhouette',
        'Fade-resistant indigo wash',
      ],
      specifications: [
        { key: 'Fit', value: 'Slim Tapered' },
        { key: 'Wash', value: 'Medium Indigo' },
        { key: 'Wash Care', value: 'Machine Wash Cold' },
      ],
      images: [
        'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2999,
      price: 1499,
      stock: 46,
      soldCount: 745,
      ratingsAverage: 4.5,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'Roadster Vintage Washed Denim Trucker Jacket',
      sku: 'KH-FA-2007',
      brand: 'NorthLoft',
      category: catMap['fashion'],
      description:
        'Timeless button-down trucker jacket crafted from rugged 12oz washed cotton denim with buttoned chest flaps and dual side pockets.',
      highlights: [
        '12oz durable washed cotton denim',
        'Metal shank buttons & adjustable waist tabs',
        'Easy layering across three seasons',
      ],
      specifications: [
        { key: 'Fabric', value: '100% Cotton Denim' },
        { key: 'Closure', value: 'Metal Buttons' },
        { key: 'Fit', value: 'Regular' },
      ],
      images: [
        'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 3499,
      price: 1899,
      stock: 23,
      soldCount: 380,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isTrending: true,
    },
    {
      name: 'CloudFleece Pullover Hoodie (Charcoal)',
      sku: 'KH-FA-2008',
      brand: 'UrbanStride',
      category: catMap['fashion'],
      description:
        'Cozy brushed-fleece hoodie with double-lined drawstring hood, kangaroo pocket, and ribbed cuffs built for cool evenings.',
      highlights: [
        '320 GSM soft brushed cotton-blend fleece',
        'Anti-pilling finish for long-lasting softness',
        'Relaxed unisex silhouette',
      ],
      specifications: [
        { key: 'Weight', value: '320 GSM Fleece' },
        { key: 'Fit', value: 'Relaxed Unisex' },
      ],
      images: [
        'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2499,
      price: 1299,
      stock: 52,
      soldCount: 610,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'BoilFast 1.8L Stainless Steel Electric Kettle',
      sku: 'KH-KA-9001',
      brand: 'CookEasy',
      category: catMap['kitchen-appliances'],
      description:
        'Rapid 1500W concealed heating kettle boils water in under 3 minutes for tea, coffee, oats, or instant noodles — ideal for homes and hostels.',
      highlights: [
        '1.8L food-grade 304 stainless steel interior',
        'Auto shut-off & boil-dry protection',
        '360° cordless swivel base with LED indicator',
      ],
      specifications: [
        { key: 'Capacity', value: '1.8 Litres' },
        { key: 'Power', value: '1500W' },
        { key: 'Warranty', value: '1 Year' },
      ],
      images: [
        'https://images.unsplash.com/photo-1594213114663-d94db9b17125?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 1499,
      price: 749,
      stock: 68,
      soldCount: 1450,
      ratingsAverage: 4.5,
      ratingsCount: 0,
      isBestSeller: true,
      isTrending: true,
    },
    {
      name: 'BlendMax 750W Kitchen Blender & Mixer Grinder',
      sku: 'KH-KA-9002',
      brand: 'CookEasy',
      category: catMap['kitchen-appliances'],
      description:
        'High-torque 750W copper-wound motor built for smooth smoothies, spice grinding, chutneys, and dosa batter with 3 stainless jars.',
      highlights: [
        '750W pure copper motor with overload protection',
        'Hardened surgical-grade stainless blades',
        '3 speed settings + Pulse function',
      ],
      specifications: [
        { key: 'Power', value: '750W' },
        { key: 'Jars', value: '3 Stainless Steel Jars' },
        { key: 'Warranty', value: '2 Years Motor Warranty' },
      ],
      images: [
        'https://images.unsplash.com/photo-1570222094114-d02fcf48464d?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 5499,
      price: 3199,
      stock: 21,
      soldCount: 520,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'CrispToast 2-Slice Pop-Up Toaster (850W)',
      sku: 'KH-KA-9003',
      brand: 'BrewCraft',
      category: catMap['kitchen-appliances'],
      description:
        'Compact matte-finish pop-up toaster with 7 browning levels, cancel/defrost/reheat buttons, and a slide-out crumb tray for easy cleaning.',
      highlights: [
        '7 variable browning control settings',
        'Wide slots fit thick artisan & sandwich bread',
        'Removable crumb tray & cool-touch body',
      ],
      specifications: [
        { key: 'Capacity', value: '2 Slices' },
        { key: 'Power', value: '850W' },
        { key: 'Warranty', value: '1 Year' },
      ],
      images: [
        'https://images.unsplash.com/photo-1588854337236-6889d631faa8?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2299,
      price: 1399,
      stock: 30,
      soldCount: 280,
      ratingsAverage: 4.4,
      ratingsCount: 0,
    },
    {
      name: 'NordicComfort 3-Seater Fabric Sofa (Emerald)',
      sku: 'KH-HL-3006',
      brand: 'CloudWeave',
      category: catMap['home-living'],
      description:
        'Modern Scandinavian 3-seater living room sofa with kiln-dried hardwood frame, high-density pocket cushions, and stain-resistant upholstery.',
      highlights: [
        'Solid hardwood frame with 5-year structural warranty',
        'High-resilience dual-layer foam seating',
        'Stain-resistant woven velvet fabric',
      ],
      specifications: [
        { key: 'Seating Capacity', value: '3 Seater' },
        { key: 'Frame Material', value: 'Solid Hardwood' },
        { key: 'Width', value: '198 cm' },
      ],
      images: [
        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 39999,
      price: 24999,
      stock: 4,
      lowStockThreshold: 6,
      soldCount: 84,
      ratingsAverage: 4.8,
      ratingsCount: 0,
      isFeatured: true,
    },
    {
      name: 'HydraPure Ceramide Daily Moisturizer (100g)',
      sku: 'KH-BC-4004',
      brand: 'BotanicaLab',
      category: catMap['beauty-care'],
      description:
        'Lightweight barrier-repair moisturizer packed with 5 essential ceramides, squalane, and hyaluronic acid for 48-hour non-greasy hydration.',
      highlights: [
        '5 Ceramides + Squalane barrier complex',
        'Non-comedogenic & fragrance-free',
        'Dermatologist recommended for dry to oily skin',
      ],
      specifications: [
        { key: 'Weight', value: '100 g' },
        { key: 'Skin Type', value: 'All Skin Types' },
      ],
      images: [
        'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 799,
      price: 499,
      stock: 92,
      soldCount: 870,
      ratingsAverage: 4.7,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'ChronoClassic Minimalist Leather Analog Watch',
      sku: 'KH-FA-2009',
      brand: 'Solis',
      category: catMap['fashion'],
      description:
        'Refined Japanese quartz analog timepiece with sapphire-coated glass, brushed steel dial, and genuine stitched leather strap.',
      highlights: [
        'Precision Japanese Quartz Movement',
        '3 ATM splash & rain resistant',
        'Scratch-resistant mineral crystal glass',
      ],
      specifications: [
        { key: 'Dial Diameter', value: '40 mm' },
        { key: 'Strap', value: 'Genuine Leather' },
        { key: 'Warranty', value: '2 Years' },
      ],
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 4999,
      price: 2299,
      stock: 29,
      soldCount: 412,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isTrending: true,
    },
    // ==================== SNEAKERS & SHOES ====================
    {
      name: 'Adidas Samba OG Classic Sneakers (Cloud White / Core Black / Gum)',
      sku: 'KH-SN-1001',
      brand: 'Adidas',
      category: catMap['sneakers-shoes'],
      description:
        'The timeless terrace icon crafted with full-grain leather upper, signature suede T-toe overlay, serrated 3-Stripes, and classic gum rubber cupsole. Official Indian retail pricing.',
      highlights: [
        'Full-grain leather upper with suede T-toe guard',
        'Reinforced leather lining & OrthoLite sockliner',
        'Iconic gum rubber outsole for grippy traction',
        'Regular fit with classic lace closure',
      ],
      specifications: [
        { key: 'Brand', value: 'Adidas Originals' },
        { key: 'Upper Material', value: 'Full-Grain Leather & Suede' },
        { key: 'Sole', value: 'Gum Rubber' },
        { key: 'Colorway', value: 'Cloud White / Core Black' },
        { key: 'Sizes Available', value: 'UK 6, 7, 8, 9, 10, 11' },
      ],
      images: [
        'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 10999,
      price: 9499,
      stock: 18,
      soldCount: 940,
      ratingsAverage: 4.8,
      ratingsCount: 0,
      isTrending: true,
      isBestSeller: true,
      isFeatured: true,
    },
    {
      name: 'Nike Air Force 1 \'07 Low Sneakers (Triple White)',
      sku: 'KH-SN-1002',
      brand: 'Nike',
      category: catMap['sneakers-shoes'],
      description:
        'The undisputed basketball-born streetwear legend. Crisp stitched leather overlays, perforated toe box, encapsulated Air-Sole cushioning, and padded low-cut collar.',
      highlights: [
        'Crisp stitched leather overlays for heritage durability',
        'Nike Air cushioning for lightweight all-day comfort',
        'Non-marking rubber pivot-circle outsole',
        'Low-cut padded collar for a sleek everyday look',
      ],
      specifications: [
        { key: 'Brand', value: 'Nike' },
        { key: 'Upper Material', value: 'Real & Synthetic Leather' },
        { key: 'Cushioning', value: 'Nike Air-Sole Unit' },
        { key: 'Colorway', value: 'Triple White' },
        { key: 'Sizes Available', value: 'UK 6, 7, 8, 9, 10, 11' },
      ],
      images: [
        'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 9695,
      price: 8495,
      stock: 22,
      soldCount: 1280,
      ratingsAverage: 4.8,
      ratingsCount: 0,
      isTrending: true,
      isBestSeller: true,
      isFeatured: true,
    },
    {
      name: 'Nike Air Jordan 1 Low Retro (Chicago / Bred Colorway)',
      sku: 'KH-SN-1003',
      brand: 'Nike Jordan',
      category: catMap['sneakers-shoes'],
      description:
        'Inspired by the original 1985 classic, featuring genuine leather paneling, iconic Wings logo on the heel, encapsulated Air unit, and solid rubber traction.',
      highlights: [
        'Genuine leather and textile upper for premium structure',
        'Encapsulated Air-Sole unit for responsive cushioning',
        'Classic Wings logo embroidered on heel counter',
      ],
      specifications: [
        { key: 'Brand', value: 'Nike Air Jordan' },
        { key: 'Midsole', value: 'Foam with Encapsulated Air' },
        { key: 'Style Code', value: '553558-AJ1' },
        { key: 'Sizes Available', value: 'UK 7, 8, 9, 10, 11' },
      ],
      images: [
        'https://images.unsplash.com/photo-1656944227421-416b1d2186c9?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 10795,
      price: 9295,
      stock: 11,
      lowStockThreshold: 8,
      soldCount: 815,
      ratingsAverage: 4.9,
      ratingsCount: 0,
      isTrending: true,
      isBestSeller: true,
      isFeatured: true,
    },
    {
      name: 'Nike Dunk Low Retro Sneakers (Panda Black / White)',
      sku: 'KH-SN-1004',
      brand: 'Nike',
      category: catMap['sneakers-shoes'],
      description:
        'Created for the hardwood and remastered for the streets. Crisp two-tone leather overlays break in beautifully with a plush foam midsole and heritage pivot outsole.',
      highlights: [
        'Iconic Panda Black & White two-tone leather',
        'Lightweight responsive foam midsole',
        'Padded low-cut collar with breathable perforations',
      ],
      specifications: [
        { key: 'Brand', value: 'Nike' },
        { key: 'Upper', value: 'Smooth Leather' },
        { key: 'Colorway', value: 'Black / White (Panda)' },
        { key: 'Sizes Available', value: 'UK 6, 7, 8, 9, 10' },
      ],
      images: [
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 8695,
      price: 7895,
      stock: 14,
      soldCount: 1140,
      ratingsAverage: 4.7,
      ratingsCount: 0,
      isBestSeller: true,
      isTrending: true,
    },
    {
      name: 'Puma One8 Virat Kohli Court Sneakers (White / Gold)',
      sku: 'KH-SN-1005',
      brand: 'Puma x one8',
      category: catMap['sneakers-shoes'],
      description:
        'Signature Virat Kohli one8 lifestyle sneakers engineered with Puma SoftFoam+ cushioning, clean synthetic leather upper, gold one8 branding, and durable cup sole.',
      highlights: [
        'Official Puma × one8 by Virat Kohli collection',
        'SoftFoam+ comfort sockliner for instant step-in feel',
        'Contrast Formstrip & metallic one8 heel badge',
        'Perfect pairing for jeans, cargos, and smart-casual wear',
      ],
      specifications: [
        { key: 'Brand', value: 'Puma (one8 Collection)' },
        { key: 'Upper Material', value: 'Synthetic Leather' },
        { key: 'Insole', value: 'SoftFoam+ Cushioning' },
        { key: 'Sizes Available', value: 'UK 6, 7, 8, 9, 10, 11' },
      ],
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 4999,
      price: 3499,
      stock: 36,
      soldCount: 1490,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isTrending: true,
      isBestSeller: true,
      isFeatured: true,
    },
    {
      name: 'Puma Suede Classic XXI Sneakers (Black / White)',
      sku: 'KH-SN-1006',
      brand: 'Puma',
      category: catMap['sneakers-shoes'],
      description:
        'An icon since 1968. Full suede upper with classic white Formstrip, gold foil Puma branding, and grippy rubber sole built for daily street wear.',
      highlights: [
        'Soft full-suede upper with textile lining',
        'Includes secondary matching flat laces',
        'Timeless low-profile rubber cupsole',
      ],
      specifications: [
        { key: 'Brand', value: 'Puma' },
        { key: 'Upper Material', value: '100% Genuine Suede' },
        { key: 'Colorway', value: 'Puma Black / White' },
        { key: 'Sizes Available', value: 'UK 6, 7, 8, 9, 10' },
      ],
      images: [
        'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 6999,
      price: 4799,
      stock: 25,
      soldCount: 685,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'Adidas Ultraboost Light Running Shoes (Core Black)',
      sku: 'KH-SN-1007',
      brand: 'Adidas',
      category: catMap['sneakers-shoes'],
      description:
        '30% lighter Boost midsole delivers epic energy return with every stride. Wrapped in breathable Primeknit+ upper and Continental rubber outsole for wet/dry grip.',
      highlights: [
        'Lightest Boost midsole ever for explosive return',
        'Sock-like breathable Primeknit+ upper',
        'Continental Rubber outsole for superior grip',
      ],
      specifications: [
        { key: 'Brand', value: 'Adidas Performance' },
        { key: 'Use Case', value: 'Daily Running & Marathon Training' },
        { key: 'Weight', value: '299 g' },
        { key: 'Sizes Available', value: 'UK 7, 8, 9, 10, 11' },
      ],
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 18999,
      price: 12999,
      stock: 7,
      lowStockThreshold: 8,
      soldCount: 410,
      ratingsAverage: 4.8,
      ratingsCount: 0,
      isFeatured: true,
    },
    // ==================== CLOTHING SECTION ====================
    {
      name: 'Oversized Heavyweight Graphic Streetwear T-Shirt (240 GSM)',
      sku: 'KH-CL-1101',
      brand: 'StreetCraft',
      category: catMap['clothing'],
      description:
        'Relaxed drop-shoulder oversized tee crafted from 240 GSM French terry cotton with crack-resistant high-density puff back print.',
      highlights: [
        '240 GSM 100% combed cotton jersey',
        'Drop-shoulder boxy streetwear fit',
        'Pre-shrunk & colorfast print',
      ],
      specifications: [
        { key: 'Fabric', value: '100% Cotton (240 GSM)' },
        { key: 'Fit', value: 'Oversized / Relaxed' },
        { key: 'Sizes Available', value: 'S, M, L, XL, XXL' },
      ],
      images: [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 1499,
      price: 699,
      stock: 75,
      soldCount: 1620,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isTrending: true,
      isBestSeller: true,
    },
    {
      name: 'Urban Utility Olive Cargo Joggers (6-Pocket Relaxed Fit)',
      sku: 'KH-CL-1102',
      brand: 'NorthLoft',
      category: catMap['clothing'],
      description:
        'Everyday rugged cotton-twill cargo joggers with 6 spacious utility pockets, adjustable drawstring waist, and tapered ankle cuffs — pairs effortlessly with Samba or AF1 sneakers.',
      highlights: [
        'Breathable 98% cotton twill with 2% stretch',
        '6 deep pockets including buttoned flap cargos',
        'Elasticized ankle cuffs & waist drawstring',
      ],
      specifications: [
        { key: 'Fabric', value: 'Cotton Twill Blend' },
        { key: 'Fit', value: 'Relaxed Tapered' },
        { key: 'Sizes Available', value: '28, 30, 32, 34, 36' },
      ],
      images: [
        'https://images.unsplash.com/photo-1517445312882-bc9910d016b7?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2799,
      price: 1499,
      stock: 44,
      soldCount: 980,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isTrending: true,
      isBestSeller: true,
    },
    {
      name: 'Essential Boxy Pullover Street Hoodie (Washed Black)',
      sku: 'KH-CL-1103',
      brand: 'StreetCraft',
      category: catMap['clothing'],
      description:
        'Heavyweight 360 GSM brushed fleece hoodie with double-layer hood, tonal drawstrings, reinforced kangaroo pocket, and vintage enzyme wash.',
      highlights: [
        'Ultra-plush 360 GSM brushed fleece',
        'Oversized drop-shoulder silhouette',
        'Ribbed hem & cuffs retain shape after wash',
      ],
      specifications: [
        { key: 'Material', value: '80% Cotton, 20% Polyester' },
        { key: 'GSM', value: '360 GSM' },
        { key: 'Sizes Available', value: 'S, M, L, XL' },
      ],
      images: [
        'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2999,
      price: 1599,
      stock: 39,
      soldCount: 830,
      ratingsAverage: 4.7,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'Classic Plaid Flannel Overshirt (Red / Black Check)',
      sku: 'KH-CL-1104',
      brand: 'Roadster Studio',
      category: catMap['clothing'],
      description:
        'Soft yarn-dyed brushed flannel button-down shirt built to wear buttoned up or layered openly over a white tee with sneakers.',
      highlights: [
        '100% brushed yarn-dyed cotton flannel',
        'Dual buttoned chest pockets & curved hem',
        'Soft warmth without feeling bulky',
      ],
      specifications: [
        { key: 'Fabric', value: '100% Brushed Cotton' },
        { key: 'Pattern', value: 'Yarn-Dyed Check' },
        { key: 'Sizes Available', value: 'S, M, L, XL, XXL' },
      ],
      images: [
        'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 2499,
      price: 1299,
      stock: 32,
      soldCount: 640,
      ratingsAverage: 4.5,
      ratingsCount: 0,
      isBestSeller: true,
    },
    {
      name: 'Puma one8 Active Zip-Up Track Jacket (Navy / White)',
      sku: 'KH-CL-1105',
      brand: 'Puma x one8',
      category: catMap['clothing'],
      description:
        'Sporty full-zip athletic jacket with moisture-wicking dryCELL fabric, stand-up collar, zippered side pockets, and signature one8 branding.',
      highlights: [
        'dryCELL moisture-wicking breathable knit',
        'Full zip closure with zippered pockets',
        'Official one8 athletic streetwear silhouette',
      ],
      specifications: [
        { key: 'Brand', value: 'Puma (one8 Collection)' },
        { key: 'Fabric', value: '100% Recycled Polyester' },
        { key: 'Fit', value: 'Regular Athletic Fit' },
        { key: 'Sizes Available', value: 'S, M, L, XL' },
      ],
      images: [
        'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
      ],
      mrp: 3999,
      price: 2299,
      stock: 27,
      soldCount: 520,
      ratingsAverage: 4.6,
      ratingsCount: 0,
      isTrending: true,
    },
  ];
}

export async function runSeedData() {
  console.log('Clearing existing Khareedo.com collections...');
    await Promise.all([
      Review.deleteMany({}),
      Payment.deleteMany({}),
      Order.deleteMany({}),
      Cart.deleteMany({}),
      Wishlist.deleteMany({}),
      Product.deleteMany({}),
      Category.deleteMany({}),
      User.deleteMany({}),
    ]);

    console.log('Seeding demo users...');
    const admin = await User.create({
      name: 'Aarav Admin',
      email: env.seedAdminEmail,
      password: env.seedAdminPassword,
      phone: '9876543210',
      role: 'admin',
      addresses: [
        {
          label: 'Work',
          fullName: 'Aarav Admin',
          phone: '9876543210',
          street: '42 Tech Park Boulevard, Whitefield',
          landmark: 'Near Metro Station',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560066',
          isDefault: true,
        },
      ],
    });

    const customer = await User.create({
      name: 'Priya Sharma',
      email: env.seedCustomerEmail,
      password: env.seedCustomerPassword,
      phone: '9812345678',
      role: 'customer',
      addresses: [
        {
          label: 'Home',
          fullName: 'Priya Sharma',
          phone: '9812345678',
          street: '18 Rosewood Apartments, Indiranagar',
          landmark: 'Opposite Central Park',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560038',
          isDefault: true,
        },
        {
          label: 'Work',
          fullName: 'Priya Sharma',
          phone: '9812345678',
          street: '7th Floor, Orbit Tower, HSR Layout',
          landmark: 'Sector 2',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560102',
          isDefault: false,
        },
      ],
    });

    const customer2 = await User.create({
      name: 'Rohan Verma',
      email: 'rohan@khareedo.com',
      password: 'Password@123',
      phone: '9822334455',
      role: 'customer',
      addresses: [
        {
          label: 'Home',
          fullName: 'Rohan Verma',
          phone: '9822334455',
          street: '104 Lakeview Enclave, Baner',
          landmark: 'Near High Street',
          city: 'Pune',
          state: 'Maharashtra',
          postalCode: '411045',
          isDefault: true,
        },
      ],
    });

    console.log('Seeding categories...');
    const createdCategories = await Category.insertMany(
      categoriesData.map((c) => ({ ...c, slug: slugifyText(c.name) }))
    );
    const catMap = {};
    for (const cat of createdCategories) {
      catMap[cat.slug] = cat._id;
    }

    console.log('Seeding products...');
    const productsData = buildProducts(catMap).map((p) => ({
      ...p,
      slug: `${slugifyText(p.name)}`,
      discountPercent: Math.round(((p.mrp - p.price) / p.mrp) * 100),
    }));
    const products = await Product.insertMany(productsData);

    console.log('Seeding sample reviews...');
    await Review.insertMany([
      {
        product: products[0]._id,
        user: customer._id,
        rating: 5,
        title: 'Incredible ANC for the price!',
        comment:
          'I use these every day on the metro and while studying in the library. Battery genuinely lasts all week and the ear cushions stay super comfortable.',
        isVerifiedPurchase: true,
      },
      {
        product: products[0]._id,
        user: customer2._id,
        rating: 5,
        title: 'Warm sound and great mic clarity',
        comment:
          'Multipoint Bluetooth switching between my laptop and phone works seamlessly. Totally worth it.',
        isVerifiedPurchase: true,
      },
      {
        product: products[1]._id,
        user: customer._id,
        rating: 5,
        title: 'Bright AMOLED screen even outdoors',
        comment:
          'Love how sleek it feels on the wrist. Step counting and sleep insights are very consistent.',
        isVerifiedPurchase: true,
      },
      {
        product: products[2]._id,
        user: customer2._id,
        rating: 5,
        title: 'Fastest laptop I have owned for coding',
        comment:
          'Builds React and Node projects effortlessly, whisper-quiet fans, and easily lasts a full day of college lectures.',
        isVerifiedPurchase: true,
      },
      {
        product: products[6]._id,
        user: customer._id,
        rating: 5,
        title: 'Like walking on clouds',
        comment:
          'Bought these for daily campus walks and they look great with jeans and joggers alike.',
        isVerifiedPurchase: true,
      },
    ]);

    console.log('Seeding sample orders for analytics & demo history...');
    const now = new Date();
    const monthsAgo = (m, dayOffset = 0) => {
      const d = new Date(now.getFullYear(), now.getMonth() - m, Math.min(25, 10 + dayOffset));
      return d;
    };

    const sampleOrderSpecs = [
      {
        user: customer,
        items: [
          { product: products[0], qty: 1 },
          { product: products[19], qty: 2 },
        ],
        status: 'Delivered',
        paymentMethod: 'RAZORPAY',
        paymentStatus: 'Paid',
        coupon: 'KHAREEDO10',
        date: monthsAgo(4, 2),
      },
      {
        user: customer2,
        items: [{ product: products[2], qty: 1 }],
        status: 'Delivered',
        paymentMethod: 'RAZORPAY',
        paymentStatus: 'Paid',
        coupon: 'BIGSAVE15',
        date: monthsAgo(3, 5),
      },
      {
        user: customer,
        items: [
          { product: products[6], qty: 2 },
          { product: products[16], qty: 1 },
        ],
        status: 'Delivered',
        paymentMethod: 'COD',
        paymentStatus: 'Paid',
        coupon: 'KHAREEDO200',
        date: monthsAgo(2, 1),
      },
      {
        user: customer2,
        items: [
          { product: products[3], qty: 1 },
          { product: products[10], qty: 1 },
        ],
        status: 'Delivered',
        paymentMethod: 'RAZORPAY',
        paymentStatus: 'Paid',
        coupon: '',
        date: monthsAgo(1, 3),
      },
      {
        user: customer,
        items: [
          { product: products[1], qty: 1 },
          { product: products[13], qty: 2 },
        ],
        status: 'Shipped',
        paymentMethod: 'RAZORPAY',
        paymentStatus: 'Paid',
        coupon: 'KHAREEDO10',
        date: monthsAgo(0, -4),
      },
      {
        user: customer,
        items: [{ product: products[11], qty: 1 }],
        status: 'Confirmed',
        paymentMethod: 'COD',
        paymentStatus: 'Pending',
        coupon: '',
        date: new Date(Date.now() - 1000 * 60 * 60 * 18),
      },
      {
        user: customer2,
        items: [{ product: products[8], qty: 1 }],
        status: 'Cancelled',
        paymentMethod: 'COD',
        paymentStatus: 'Pending',
        coupon: '',
        date: monthsAgo(1, 10),
      },
    ];

    for (let i = 0; i < sampleOrderSpecs.length; i += 1) {
      const spec = sampleOrderSpecs[i];
      const addr = spec.user.addresses[0];
      const items = spec.items.map(({ product, qty }) => ({
        product: product._id,
        name: product.name,
        brand: product.brand,
        image: product.images[0],
        sku: product.sku,
        mrp: product.mrp,
        price: product.price,
        quantity: qty,
        lineTotal: product.price * qty,
      }));
      const pricing = calculateOrderPricing(items, spec.coupon);
      const orderNumber = `KH-DEMO-${String(1001 + i)}`;

      const history = [{ status: 'Pending', note: 'Order created', updatedAt: spec.date }];
      if (['Confirmed', 'Shipped', 'Delivered'].includes(spec.status)) {
        history.push({ status: 'Confirmed', note: 'Order confirmed', updatedAt: spec.date });
      }
      if (['Shipped', 'Delivered'].includes(spec.status)) {
        history.push({ status: 'Shipped', note: 'Dispatched via Khareedo.com Express', updatedAt: spec.date });
      }
      if (spec.status === 'Delivered') {
        history.push({ status: 'Delivered', note: 'Delivered to customer', updatedAt: spec.date });
      }
      if (spec.status === 'Cancelled') {
        history.push({ status: 'Cancelled', note: 'Cancelled by customer', updatedAt: spec.date });
      }

      const order = await Order.create({
        orderNumber,
        user: spec.user._id,
        items,
        shippingAddress: {
          label: addr.label,
          fullName: addr.fullName,
          phone: addr.phone,
          street: addr.street,
          landmark: addr.landmark,
          city: addr.city,
          state: addr.state,
          postalCode: addr.postalCode,
          country: addr.country,
        },
        paymentMethod: spec.paymentMethod,
        paymentStatus: spec.paymentStatus,
        orderStatus: spec.status,
        pricing: {
          mrpTotal: pricing.mrpTotal,
          subtotal: pricing.subtotal,
          catalogDiscount: pricing.catalogDiscount,
          couponCode: pricing.couponCode,
          couponDiscount: pricing.couponDiscount,
          deliveryCharge: pricing.deliveryCharge,
          gstIncluded: pricing.gstIncluded,
          totalAmount: pricing.totalAmount,
        },
        inventoryDeducted: spec.status !== 'Cancelled',
        statusHistory: history,
        ...(spec.status === 'Delivered' ? { deliveredAt: spec.date } : {}),
        ...(spec.status === 'Cancelled'
          ? { cancelledAt: spec.date, cancelledReason: 'Changed my mind' }
          : {}),
        createdAt: spec.date,
        updatedAt: spec.date,
      });

      await Payment.create({
        order: order._id,
        user: spec.user._id,
        method: spec.paymentMethod,
        provider: spec.paymentMethod === 'RAZORPAY' ? 'razorpay' : 'cod',
        razorpayOrderId: spec.paymentMethod === 'RAZORPAY' ? `order_demo_${1001 + i}` : '',
        razorpayPaymentId:
          spec.paymentMethod === 'RAZORPAY' && spec.paymentStatus === 'Paid'
            ? `pay_demo_${1001 + i}`
            : '',
        amount: pricing.totalAmount,
        currency: 'INR',
        status: spec.paymentStatus === 'Paid' ? 'captured' : 'created',
        ...(spec.paymentStatus === 'Paid' ? { verifiedAt: spec.date } : {}),
        createdAt: spec.date,
      });
    }

    // Seed a wishlist item for demo customer so the page immediately feels alive
    await Wishlist.create({
      user: customer._id,
      products: [products[0]._id, products[6]._id, products[10]._id],
    });

    console.log('\n✅ Khareedo.com database seeded successfully!');
    console.log('-------------------------------------------');
    console.log(`Admin Login    : ${admin.email} / ${env.seedAdminPassword}`);
    console.log(`Customer Login : ${customer.email} / ${env.seedCustomerPassword}`);
    console.log(`Categories     : ${createdCategories.length}`);
    console.log(`Products       : ${products.length}`);
    console.log(`Orders         : ${sampleOrderSpecs.length}`);
    console.log('-------------------------------------------');

    return {
      categories: createdCategories.length,
      products: products.length,
      orders: sampleOrderSpecs.length,
      adminEmail: admin.email,
      customerEmail: customer.email,
    };
}

// Run as CLI only when invoked directly via `npm run seed`
const isDirectRun =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isDirectRun) {
  (async () => {
    try {
      await connectDB();
      await runSeedData();
    } catch (error) {
      console.error('❌ Seed failed:', error);
      process.exitCode = 1;
    } finally {
      await mongoose.disconnect();
    }
  })();
}
