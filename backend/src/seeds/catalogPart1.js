// Part 1 of Khareedo.com 120-Product Catalog (Categories 1–6, 60 unique products)

const U = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

export const CATALOG_CATEGORIES = [
  {
    name: 'Mobiles & Accessories',
    description: '5G smartphones, tablets, chargers, power banks, cases, and mobile gear.',
    image: U('1511707171634-5f897ff02aa9'),
  },
  {
    name: 'Laptops & Computers',
    description: 'Ultrabooks, gaming laptops, monitors, keyboards, mice, and SSD storage.',
    image: U('1496181133206-80ce9b88a853'),
  },
  {
    name: 'Electronics',
    description: 'Smart TVs, headphones, TWS earbuds, speakers, cameras, and smartwatches.',
    image: U('1505740420928-5e560c06d30e'),
  },
  {
    name: "Men's Fashion",
    description: 'Streetwear tees, shirts, denim, hoodies, cargos, jackets, and ethnic wear.',
    image: U('1521572163474-6864f9cf17ab'),
  },
  {
    name: "Women's Fashion",
    description: 'Dresses, tops, co-ord sets, kurtis, denim, handbags, and everyday style.',
    image: U('1445205170230-053b83016050'),
  },
  {
    name: 'Footwear',
    description: 'Adidas Samba, Nike Air Force 1, Jordan, Puma One8, boots, and loafers.',
    image: U('1656944227421-416b1d2186c9'),
  },
  {
    name: 'Home & Kitchen',
    description: 'Cookware, ceramic coffee sets, lighting, bedding, furniture, and decor.',
    image: U('1513694203232-719a280e022f'),
  },
  {
    name: 'Home Appliances',
    description: 'Air fryers, mixer grinders, kettles, microwaves, vacuums, and purifiers.',
    image: U('1570222094114-d02fcf48464d'),
  },
  {
    name: 'Beauty & Personal Care',
    description: 'Vitamin C serums, moisturizers, perfumes, trimmers, and grooming essentials.',
    image: U('1522335789203-aabd1fc54bc9'),
  },
  {
    name: 'Grocery & Food',
    description: 'Specialty coffee, raw honey, dry fruits, green tea, dark chocolate, and staples.',
    image: U('1510586909270-7b3ba37fd565'),
  },
  {
    name: 'Sports & Fitness',
    description: 'Yoga mats, dumbbells, insulated bottles, gym bags, and workout gear.',
    image: U('1517836357463-d25dfeac3438'),
  },
  {
    name: 'Books & Stationery',
    description: 'Tech & self-help books, dot-grid journals, pens, calculators, and desk gear.',
    image: U('1512820790803-83ca734da794'),
  },
];

export const CATALOG_PART_1 = [
  // ==================== 1. MOBILES & ACCESSORIES (10) ====================
  { sku: 'KH-MA-001', name: 'VoltX 14 5G Smartphone (8GB / 256GB, Midnight Black)', brand: 'VoltX', cat: 'mobiles-accessories', sub: 'Smartphones', img: U('1598327105666-5b89351aff97'), mrp: 32999, price: 23999, rating: 4.7, reviews: 1842, stock: 24, trending: true, best: true, featured: true, desc: 'Flagship 6.67-inch 120Hz AMOLED display, 50MP Sony OIS triple camera, 5500mAh battery, and 67W SuperCharge in box.' },
  { sku: 'KH-MA-002', name: 'ApexPhone Neo 5G (6GB / 128GB, Ocean Blue)', brand: 'ApexMobile', cat: 'mobiles-accessories', sub: 'Smartphones', img: U('1592899677977-9c10ca588bbd'), mrp: 18999, price: 13499, rating: 4.4, reviews: 2410, stock: 38, trending: true, best: true, desc: 'Value-packed 5G phone with 90Hz FHD+ screen, 50MP dual AI camera, stereo speakers, and 2-day 5000mAh battery.' },
  { sku: 'KH-MA-003', name: 'NovaPhone Ultra Pro 5G (12GB / 512GB, Titanium Grey)', brand: 'NovaTech', cat: 'mobiles-accessories', sub: 'Smartphones', img: U('1511707171634-5f897ff02aa9'), mrp: 64999, price: 54999, rating: 4.8, reviews: 965, stock: 12, featured: true, desc: 'Titanium frame flagship featuring periscope 5x optical zoom, 120W hyper-charge, and IP68 water resistance.' },
  { sku: 'KH-MA-004', name: 'LiteCall M3 5G (4GB / 64GB, Forest Green)', brand: 'ApexMobile', cat: 'mobiles-accessories', sub: 'Smartphones', img: U('1565849904461-04a58ad377e0'), mrp: 12999, price: 8999, rating: 4.2, reviews: 3120, stock: 55, best: true, desc: 'Affordable 5G daily phone with large HD+ display, clean Android experience, and long-lasting 5000mAh battery.' },
  { sku: 'KH-MA-005', name: 'TabPro 11" 2K Android Tablet (8GB / 128GB, Wi-Fi)', brand: 'VoltX', cat: 'mobiles-accessories', sub: 'Tablets', img: U('1544244015-0df4b3ffc6b0'), mrp: 29999, price: 21499, rating: 4.6, reviews: 780, stock: 16, trending: true, best: true, desc: 'Slim aluminum tablet with 90Hz 2K display, quad Dolby Atmos speakers, and 8600mAh battery for study and media.' },
  { sku: 'KH-MA-006', name: 'VoltCore 20000mAh 22.5W Fast Charging Power Bank', brand: 'VoltCore', cat: 'mobiles-accessories', sub: 'Power Banks', img: U('1609091839311-d5365f9ff1c5'), mrp: 2999, price: 1299, rating: 4.5, reviews: 4210, stock: 62, best: true, desc: 'Triple-output PD 3.0 & QC 3.0 lithium-polymer power bank with digital LED battery percentage indicator.' },
  { sku: 'KH-MA-007', name: 'VoltCore MagSlim 10000mAh Wireless Power Bank', brand: 'VoltCore', cat: 'mobiles-accessories', sub: 'Power Banks', img: U('1609091839311-d5365f9ff1c5'), mrp: 3499, price: 1899, rating: 4.4, reviews: 690, stock: 31, desc: 'Magnetic snap-on 15W wireless power bank with foldable kickstand and 20W USB-C pass-through charging.' },
  { sku: 'KH-MA-008', name: 'ChargeJet 65W GaN 3-Port Fast Wall Adapter', brand: 'VoltCore', cat: 'mobiles-accessories', sub: 'Chargers & Cables', img: U('1598327105666-5b89351aff97'), mrp: 2499, price: 1499, rating: 4.7, reviews: 1125, stock: 49, desc: 'Compact GaN fast charger powering phones, tablets, and USB-C laptops simultaneously with surge protection.' },
  { sku: 'KH-MA-009', name: 'ArmorShield Matte Silicone Case & Tempered Glass Combo', brand: 'ArmorShield', cat: 'mobiles-accessories', sub: 'Cases & Covers', img: U('1511707171634-5f897ff02aa9'), mrp: 999, price: 449, rating: 4.3, reviews: 2650, stock: 120, desc: 'Shock-absorbing microfiber-lined bumper case bundled with 9H edge-to-edge anti-fingerprint glass guard.' },
  { sku: 'KH-MA-010', name: 'FlexDrive Braided USB-C to USB-C 100W Cable (2m)', brand: 'CoreCraft', cat: 'mobiles-accessories', sub: 'Chargers & Cables', img: U('1592899677977-9c10ca588bbd'), mrp: 799, price: 349, rating: 4.6, reviews: 3890, stock: 150, desc: 'Double-braided nylon E-Marker fast charging cable tested for 25,000+ bends and 480Mbps data sync.' },

  // ==================== 2. LAPTOPS & COMPUTERS (10) ====================
  { sku: 'KH-LC-001', name: 'ZenBook UltraSlim 14" Laptop (i5 / 16GB / 512GB SSD)', brand: 'CoreCraft', cat: 'laptops-computers', sub: 'Laptops', img: U('1496181133206-80ce9b88a853'), mrp: 68990, price: 52990, rating: 4.9, reviews: 642, stock: 7, featured: true, best: true, desc: 'Feather-light 1.29kg aluminum laptop with 2.2K anti-glare IPS display, backlit keyboard, and 12-hour battery.' },
  { sku: 'KH-LC-002', name: 'StudioBook Pro 16" Creator Laptop (i7 / 32GB / 1TB SSD)', brand: 'CoreCraft', cat: 'laptops-computers', sub: 'Laptops', img: U('1517336714731-489689fd1ca8'), mrp: 124990, price: 99990, rating: 4.8, reviews: 215, stock: 5, featured: true, desc: 'High-performance creator notebook with 100% DCI-P3 color-accurate display, RTX graphics, and dual Thunderbolt 4 ports.' },
  { sku: 'KH-LC-003', name: 'TitanX 15.6" Gaming Laptop (Ryzen 7 / 16GB / RTX 4050)', brand: 'TitanX', cat: 'laptops-computers', sub: 'Gaming Laptops', img: U('1496181133206-80ce9b88a853'), mrp: 98990, price: 76990, rating: 4.7, reviews: 488, stock: 9, trending: true, desc: '144Hz FHD gaming display with dual-fan vapor cooling, RGB 4-zone keyboard, and Wi-Fi 6 connectivity.' },
  { sku: 'KH-LC-004', name: 'StudyMate Chromebook 14" (8GB / 128GB, Featherweight)', brand: 'NovaTech', cat: 'laptops-computers', sub: 'Laptops', img: U('1517336714731-489689fd1ca8'), mrp: 28990, price: 21990, rating: 4.3, reviews: 830, stock: 22, desc: 'Fast boot student laptop built for Google Docs, coding labs, and online classes with 14-hour battery endurance.' },
  { sku: 'KH-LC-005', name: 'UltraView 27" QHD 165Hz IPS Gaming Monitor', brand: 'VisionMax', cat: 'laptops-computers', sub: 'Monitors', img: U('1547082299-de196ea013d6'), mrp: 28999, price: 19499, rating: 4.8, reviews: 512, stock: 11, trending: true, best: true, desc: '2560x1440 Fast IPS panel with 1ms response time, HDR400 support, 99% sRGB, and ergonomic height stand.' },
  { sku: 'KH-LC-006', name: 'ClearDesk 24" Borderless Full HD Office Monitor', brand: 'VisionMax', cat: 'laptops-computers', sub: 'Monitors', img: U('1547082299-de196ea013d6'), mrp: 13999, price: 8999, rating: 4.5, reviews: 1240, stock: 27, desc: 'Flicker-free eye-comfort 75Hz IPS monitor with HDMI & VGA inputs, ideal for WFH and dual-screen setups.' },
  { sku: 'KH-LC-007', name: 'KeyFlow 75% Wireless Mechanical Keyboard (Brown Switches)', brand: 'KeyFlow', cat: 'laptops-computers', sub: 'Keyboards', img: U('1587829741301-dc798b83add3'), mrp: 5999, price: 4199, rating: 4.7, reviews: 924, stock: 22, trending: true, best: true, desc: 'Gasket-mounted hot-swappable keyboard with PBT keycaps, CNC volume knob, and tri-mode wireless connectivity.' },
  { sku: 'KH-LC-008', name: 'KeyFlow Silent Low-Profile Wireless Keyboard & Mouse Combo', brand: 'KeyFlow', cat: 'laptops-computers', sub: 'Keyboards', img: U('1618384887929-16ec33fab9ef'), mrp: 2499, price: 1499, rating: 4.4, reviews: 1650, stock: 45, desc: 'Whisper-quiet scissor-switch keyboard paired with ergonomic 2.4GHz optical mouse for clutter-free desks.' },
  { sku: 'KH-LC-009', name: 'HyperClick RGB Ultralight Gaming Mouse (16000 DPI)', brand: 'KeyFlow', cat: 'laptops-computers', sub: 'Mice', img: U('1615663245857-ac93bb7c39e7'), mrp: 2999, price: 1599, rating: 4.6, reviews: 1380, stock: 38, best: true, desc: 'Featherlight 59g gaming mouse with 16000 DPI optical sensor, PTFE skates, and 6 programmable buttons.' },
  { sku: 'KH-LC-010', name: 'ProPad Wireless Gaming Controller (Hall-Effect Sticks)', brand: 'PlayZone', cat: 'laptops-computers', sub: 'Gaming Accessories', img: U('1600861194942-f883de0dfe96'), mrp: 4499, price: 2699, rating: 4.7, reviews: 870, stock: 29, trending: true, desc: 'Drift-free Hall-effect joysticks, dual haptic motors, and 18-hour battery compatible with PC, Android, and console.' },

  // ==================== 3. ELECTRONICS (10) ====================
  { sku: 'KH-EL-001', name: 'AeroSound Pro ANC Wireless Headphones (48h Battery)', brand: 'AeroSound', cat: 'electronics', sub: 'Headphones', img: U('1505740420928-5e560c06d30e'), mrp: 6999, price: 3999, rating: 4.8, reviews: 2140, stock: 34, trending: true, best: true, featured: true, desc: '42dB hybrid active noise cancellation, titanium 40mm drivers, memory-foam earcups, and multipoint Bluetooth 5.3.' },
  { sku: 'KH-EL-002', name: 'BassTune Studio Wired Over-Ear Monitoring Headphones', brand: 'AeroSound', cat: 'electronics', sub: 'Headphones', img: U('1546435770-a3e426bf472b'), mrp: 3999, price: 2199, rating: 4.5, reviews: 740, stock: 28, desc: 'Balanced studio sound signature with detachable coiled cable and swivel earcups for editing and music.' },
  { sku: 'KH-EL-003', name: 'SonicPods Pro TWS Wireless Earbuds (32dB ANC)', brand: 'AeroSound', cat: 'electronics', sub: 'Earbuds', img: U('1590658268037-6bf12165a8df'), mrp: 3999, price: 1499, rating: 4.5, reviews: 4920, stock: 64, trending: true, best: true, desc: '40 hours combined battery, quad-mic ENC calling, 50ms low-latency gaming mode, and IPX5 sweat resistance.' },
  { sku: 'KH-EL-004', name: 'AirBeat Lite Wireless Earbuds (30h Playtime)', brand: 'NovaTech', cat: 'electronics', sub: 'Earbuds', img: U('1606220588913-b3aacb4d2f46'), mrp: 2499, price: 999, rating: 4.3, reviews: 5340, stock: 90, best: true, desc: 'Compact featherlight earbuds with instant auto-pairing, 13mm bass drivers, and fast Type-C charging.' },
  { sku: 'KH-EL-005', name: 'NovaWatch Series 5 AMOLED Smartwatch (BT Calling)', brand: 'NovaTech', cat: 'electronics', sub: 'Smartwatches', img: U('1523275335684-37898b6baf30'), mrp: 5499, price: 2999, rating: 4.6, reviews: 3290, stock: 6, trending: true, best: true, featured: true, desc: '1.96" Always-On AMOLED display, built-in GPS, SpO2 tracking, 100+ sports modes, and 7-day battery life.' },
  { sku: 'KH-EL-006', name: 'FitPulse Active Band Pro (1.62" AMOLED, IP68)', brand: 'NovaTech', cat: 'electronics', sub: 'Smartwatches', img: U('1546868871-7041f2a55e12'), mrp: 3499, price: 1999, rating: 4.4, reviews: 1820, stock: 42, desc: 'Lightweight daily fitness tracker with continuous heart-rate, sleep stages, and 14-day battery backup.' },
  { sku: 'KH-EL-007', name: 'PulseMini 16W Portable Waterproof Bluetooth Speaker', brand: 'AeroSound', cat: 'electronics', sub: 'Speakers', img: U('1608043152269-423dbba4e7e1'), mrp: 2999, price: 1599, rating: 4.5, reviews: 2740, stock: 52, best: true, desc: '360° room-filling stereo sound with IP67 waterproof floating body and 18-hour outdoor battery.' },
  { sku: 'KH-EL-008', name: 'SoundBar Pro 120W 2.1 Channel Dolby Home Audio', brand: 'VisionMax', cat: 'electronics', sub: 'Speakers', img: U('1589003077984-894e133dabab'), mrp: 11999, price: 6999, rating: 4.6, reviews: 615, stock: 14, desc: 'Deep wired subwoofer paired with HDMI ARC, optical, AUX, and Bluetooth 5.3 for cinema-grade TV audio.' },
  { sku: 'KH-EL-009', name: 'PixelLens 24.2MP Mirrorless Camera Kit (16-50mm)', brand: 'PixelLens', cat: 'electronics', sub: 'Cameras', img: U('1516035069371-29a1b244cc32'), mrp: 59999, price: 46999, rating: 4.8, reviews: 312, stock: 9, featured: true, desc: 'Compact APS-C camera with 4K30 video, real-time eye autofocus, vari-angle flip screen, and Wi-Fi transfer.' },
  { sku: 'KH-EL-010', name: 'PixelLens Action 4K Waterproof Vlogging Camera', brand: 'PixelLens', cat: 'electronics', sub: 'Cameras', img: U('1502920917128-1aa500764cbd'), mrp: 19999, price: 12499, rating: 4.5, reviews: 540, stock: 19, desc: 'Electronic image stabilization, 30m waterproof case, wide 170° lens, and dual color screens for travel reels.' },

  // ==================== 4. MEN'S FASHION (10) ====================
  { sku: 'KH-MF-001', name: 'Oversized Heavyweight Graphic Streetwear T-Shirt (240 GSM)', brand: 'StreetCraft', cat: 'mens-fashion', sub: 'T-Shirts', img: U('1521572163474-6864f9cf17ab'), mrp: 1499, price: 699, rating: 4.6, reviews: 2180, stock: 75, trending: true, best: true, desc: 'Boxy drop-shoulder oversized tee crafted from 240 GSM combed cotton with crack-resistant high-density print.' },
  { sku: 'KH-MF-002', name: 'UrbanCore Solid Crew-Neck Cotton T-Shirt (Pack of 2)', brand: 'UrbanCore', cat: 'mens-fashion', sub: 'T-Shirts', img: U('1521572267360-ee0c2909d518'), mrp: 1599, price: 799, rating: 4.4, reviews: 4120, stock: 84, best: true, desc: 'Bio-washed 220 GSM everyday crew-neck tees with anti-shrink finish and double-stitched durable collars.' },
  { sku: 'KH-MF-003', name: 'DenimCraft Slim-Fit Stretch Jeans (Indigo Blue)', brand: 'DenimCraft', cat: 'mens-fashion', sub: 'Jeans', img: U('1542272604-787c3835535d'), mrp: 2999, price: 1499, rating: 4.5, reviews: 2940, stock: 46, best: true, desc: 'Mid-rise five-pocket indigo denim blended with 2% elastane for unrestricted movement and lasting color.' },
  { sku: 'KH-MF-004', name: 'Urban Utility Olive Cargo Joggers (6-Pocket Relaxed Fit)', brand: 'NorthLoft', cat: 'mens-fashion', sub: 'Cargos & Joggers', img: U('1517445312882-bc9910d016b7'), mrp: 2799, price: 1499, rating: 4.6, reviews: 1620, stock: 44, trending: true, best: true, desc: 'Rugged cotton-twill cargo joggers with 6 spacious utility pockets and tapered ankle cuffs for sneakers.' },
  { sku: 'KH-MF-005', name: 'Roadster Vintage Washed Denim Trucker Jacket', brand: 'NorthLoft', cat: 'mens-fashion', sub: 'Jackets', img: U('1576995853123-5a10305d93c0'), mrp: 3499, price: 1899, rating: 4.6, reviews: 870, stock: 23, trending: true, desc: 'Rugged 12oz washed cotton denim jacket with metal shank buttons and classic twin chest flaps.' },
  { sku: 'KH-MF-006', name: 'Nomad Classic Organic Cotton Overshirt Jacket', brand: 'NorthLoft', cat: 'mens-fashion', sub: 'Shirts', img: U('1551028719-00167b16eac5'), mrp: 2999, price: 1699, rating: 4.5, reviews: 640, stock: 19, desc: 'Brushed 280 GSM organic cotton twill overshirt tailored for smart layering over solid tees.' },
  { sku: 'KH-MF-007', name: 'Essential Boxy Pullover Street Hoodie (360 GSM Black)', brand: 'StreetCraft', cat: 'mens-fashion', sub: 'Hoodies', img: U('1503342217505-b0a15ec3261c'), mrp: 2999, price: 1599, rating: 4.7, reviews: 1430, stock: 39, best: true, desc: 'Ultra-plush 360 GSM brushed fleece hoodie with double-layer hood and enzyme vintage wash.' },
  { sku: 'KH-MF-008', name: 'Classic Plaid Flannel Button-Down Overshirt', brand: 'Roadster Studio', cat: 'mens-fashion', sub: 'Shirts', img: U('1585699324551-f6c309eedeca'), mrp: 2499, price: 1299, rating: 4.5, reviews: 980, stock: 32, desc: 'Soft yarn-dyed brushed flannel check shirt designed to wear solo or layered over white tees.' },
  { sku: 'KH-MF-009', name: 'Puma one8 Active Zip-Up Track Jacket (Navy / White)', brand: 'Puma x one8', cat: 'mens-fashion', sub: 'Activewear', img: U('1591047139829-d91aecb6caea'), mrp: 3999, price: 2299, rating: 4.6, reviews: 1120, stock: 27, trending: true, desc: 'Official Virat Kohli one8 dryCELL moisture-wicking athletic jacket with zippered side pockets.' },
  { sku: 'KH-MF-010', name: 'ChronoClassic Minimalist Leather Analog Watch (Men)', brand: 'Solis', cat: 'mens-fashion', sub: 'Accessories', img: U('1523275335684-37898b6baf30'), mrp: 4999, price: 2299, rating: 4.6, reviews: 1340, stock: 29, desc: 'Japanese quartz analog watch with brushed steel 40mm dial, sapphire-coated glass, and stitched leather strap.' },

  // ==================== 5. WOMEN'S FASHION (10) ====================
  { sku: 'KH-WF-001', name: 'CloudFleece Relaxed Pastel Pullover Hoodie (Women)', brand: 'UrbanStride', cat: 'womens-fashion', sub: 'Hoodies & Sweatshirts', img: U('1509967419530-da38b4704bc6'), mrp: 2499, price: 1299, rating: 4.6, reviews: 1280, stock: 48, trending: true, best: true, desc: 'Soft brushed 320 GSM fleece hoodie with cozy kangaroo pocket and anti-pilling everyday finish.' },
  { sku: 'KH-WF-002', name: 'Aurelia Ribbed Knit Cropped Cardigan (Cream)', brand: 'Aurelia Loft', cat: 'womens-fashion', sub: 'Tops & Sweaters', img: U('1445205170230-053b83016050'), mrp: 2299, price: 1199, rating: 4.5, reviews: 640, stock: 31, desc: 'Lightweight breathable ribbed knit cardigan with pearlized buttons for chic effortless layering.' },
  { sku: 'KH-WF-003', name: 'BloomWear High-Waist Straight Fit Blue Jeans (Women)', brand: 'DenimCraft', cat: 'womens-fashion', sub: 'Jeans & Trousers', img: U('1542272604-787c3835535d'), mrp: 2799, price: 1499, rating: 4.6, reviews: 1890, stock: 40, best: true, desc: 'Flattering high-rise straight-leg denim in soft mid-wash cotton with subtle everyday stretch.' },
  { sku: 'KH-WF-004', name: 'Solis Polarized Bio-Acetate Wayfarer Sunglasses', brand: 'Solis', cat: 'womens-fashion', sub: 'Accessories', img: U('1572635196237-14b3f281503f'), mrp: 1999, price: 899, rating: 4.5, reviews: 2140, stock: 60, best: true, desc: 'UV400 polarized glare-free sunglasses with lightweight bio-acetate frame and hard vegan leather case.' },
  { sku: 'KH-WF-005', name: 'Solis Retro Cat-Eye Tortoise Sunglasses', brand: 'Solis', cat: 'womens-fashion', sub: 'Accessories', img: U('1511499767150-a48a237f0083'), mrp: 2199, price: 999, rating: 4.4, reviews: 870, stock: 38, desc: 'Statement cat-eye UV400 frames offering full sun protection and spring-hinge all-day comfort.' },
  { sku: 'KH-WF-006', name: 'MetroPack Everyday Water-Resistant Laptop Tote Backpack', brand: 'NomadGear', cat: 'womens-fashion', sub: 'Bags & Totes', img: U('1553062407-98eeb64c6a62'), mrp: 2499, price: 1399, rating: 4.7, reviews: 1520, stock: 35, trending: true, desc: 'Minimalist 26L laptop backpack with padded 16" sleeve, luggage strap, and durable recycled Oxford shell.' },
  { sku: 'KH-WF-007', name: 'NomadGear Compact Crossbody Daypack (Olive)', brand: 'NomadGear', cat: 'womens-fashion', sub: 'Bags & Totes', img: U('1622560480605-d83c853bc5c3'), mrp: 1899, price: 1099, rating: 4.5, reviews: 690, stock: 42, desc: 'Travel-ready lightweight zip bag with quick-access phone pocket and water-repellent matte finish.' },
  { sku: 'KH-WF-008', name: 'StreetCraft Oversized Cotton Graphic Tee (Women)', brand: 'StreetCraft', cat: 'womens-fashion', sub: 'Tops & T-Shirts', img: U('1503342217505-b0a15ec3261c'), mrp: 1399, price: 649, rating: 4.5, reviews: 1410, stock: 68, desc: 'Breathable soft cotton relaxed tee styled to pair with mom jeans, cargos, or layered blazers.' },
  { sku: 'KH-WF-009', name: 'NorthLoft Lightweight Tailored Utility Shacket', brand: 'NorthLoft', cat: 'womens-fashion', sub: 'Jackets', img: U('1591047139829-d91aecb6caea'), mrp: 3199, price: 1799, rating: 4.6, reviews: 510, stock: 24, desc: 'Smart-casual structured twill shacket with patch pockets and relaxed rolled-sleeve styling.' },
  { sku: 'KH-WF-010', name: 'Aurelia Heritage Denim Boyfriend Jacket (Classic Blue)', brand: 'Aurelia Loft', cat: 'womens-fashion', sub: 'Jackets', img: U('1576995853123-5a10305d93c0'), mrp: 3299, price: 1849, rating: 4.6, reviews: 780, stock: 26, desc: 'Vintage medium-wash cotton denim jacket with slightly oversized drape for effortless year-round style.' },

  // ==================== 6. FOOTWEAR (10) ====================
  { sku: 'KH-FW-001', name: 'Adidas Samba OG Classic Sneakers (White / Black / Gum)', brand: 'Adidas', cat: 'footwear', sub: 'Sneakers', img: U('1600185365483-26d7a4cc7519'), mrp: 10999, price: 9499, rating: 4.8, reviews: 1940, stock: 18, trending: true, best: true, featured: true, desc: 'Iconic terrace sneaker with full-grain leather upper, suede T-toe overlay, serrated 3-Stripes, and gum sole.' },
  { sku: 'KH-FW-002', name: "Nike Air Force 1 '07 Low Sneakers (Triple White)", brand: 'Nike', cat: 'footwear', sub: 'Sneakers', img: U('1549298916-b41d501d3772'), mrp: 9695, price: 8495, rating: 4.8, reviews: 3280, stock: 22, trending: true, best: true, featured: true, desc: 'Legendary crisp leather sneaker with perforated toe box, Nike Air cushioning, and pivot-circle outsole.' },
  { sku: 'KH-FW-003', name: 'Nike Air Jordan 1 Low Retro (Chicago / Bred)', brand: 'Nike Jordan', cat: 'footwear', sub: 'Sneakers', img: U('1656944227421-416b1d2186c9'), mrp: 10795, price: 9295, rating: 4.9, reviews: 1415, stock: 11, trending: true, best: true, featured: true, desc: 'Classic 1985-inspired low-top silhouette with genuine leather panels, Wings heel emblem, and encapsulated Air.' },
  { sku: 'KH-FW-004', name: 'Nike Dunk Low Retro Sneakers (Panda Black / White)', brand: 'Nike', cat: 'footwear', sub: 'Sneakers', img: U('1595950653106-6c9ebd614d3a'), mrp: 8695, price: 7895, rating: 4.7, reviews: 2140, stock: 14, best: true, trending: true, desc: 'Two-tone Panda leather overlays paired with lightweight foam midsole and heritage basketball cupsole.' },
  { sku: 'KH-FW-005', name: 'Puma One8 Virat Kohli Court Sneakers (White / Gold)', brand: 'Puma x one8', cat: 'footwear', sub: 'Sneakers', img: U('1542291026-7eec264c27ff'), mrp: 4999, price: 3499, rating: 4.6, reviews: 2490, stock: 36, trending: true, best: true, featured: true, desc: 'Official Virat Kohli one8 lifestyle sneaker with SoftFoam+ cushioning and gold one8 heel detailing.' },
  { sku: 'KH-FW-006', name: 'Puma Suede Classic XXI Sneakers (Black / White)', brand: 'Puma', cat: 'footwear', sub: 'Sneakers', img: U('1608231387042-66d1773070a5'), mrp: 6999, price: 4799, rating: 4.6, reviews: 1685, stock: 25, best: true, desc: 'Timeless 1968 suede street icon featuring classic Formstrip, gold foil branding, and durable gum-grip sole.' },
  { sku: 'KH-FW-007', name: 'Adidas Ultraboost Light Running Shoes (Core Black)', brand: 'Adidas', cat: 'footwear', sub: 'Running Shoes', img: U('1542291026-7eec264c27ff'), mrp: 18999, price: 12999, rating: 4.8, reviews: 840, stock: 7, featured: true, desc: '30% lighter Boost midsole with breathable Primeknit+ upper and Continental rubber all-weather grip.' },
  { sku: 'KH-FW-008', name: 'StrideAir Everyday Knit Running Sneakers', brand: 'UrbanStride', cat: 'footwear', sub: 'Running Shoes', img: U('1600185365483-26d7a4cc7519'), mrp: 3999, price: 1999, rating: 4.7, reviews: 3518, stock: 41, best: true, desc: 'Featherlight 265g breathable knit mesh sneakers with cloud-foam EVA insoles for campus and daily walks.' },
  { sku: 'KH-FW-009', name: 'New Balance 550 Vintage Court Sneaker (White / Grey)', brand: 'New Balance', cat: 'footwear', sub: 'Sneakers', img: U('1549298916-b41d501d3772'), mrp: 10999, price: 8799, rating: 4.7, reviews: 920, stock: 15, desc: 'Retro 1989 basketball low-top reimagined with perforated leather paneling and Ortholite step-in comfort.' },
  { sku: 'KH-FW-010', name: 'UrbanStride Cushioned Daily Training Shoes (Slate)', brand: 'UrbanStride', cat: 'footwear', sub: 'Sports Shoes', img: U('1608231387042-66d1773070a5'), mrp: 3499, price: 1799, rating: 4.4, reviews: 1260, stock: 50, desc: 'Shock-absorbing mid-cut athletic runners with anti-slip traction pods and reinforced breathable toe cap.' },
];
