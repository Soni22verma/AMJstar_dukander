import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Supplier } from '../modules/supplier/supplier.model';
import { Product, ProductStatus } from '../modules/product/product.model';

dotenv.config();

const MOCK_PRODUCTS = [
  {
    name: 'Apple iPhone 15 Pro (128 GB) - Blue Titanium',
    description: 'Aviation‑grade titanium design, using the same alloy spacecraft use.',
    price: 124900,
    unit: 'Piece',
    minOrderQty: 1,
    category: 'Electronics',
    images: ['https://m.media-amazon.com/images/I/81fxjeu8fdL._SL1500_.jpg'],
    stock: 50
  },
  {
    name: 'Samsung Galaxy S25 Ultra 5G (Titanium Gray)',
    description: 'AI-powered performance with a stunning 200MP camera.',
    price: 129999,
    unit: 'Piece',
    minOrderQty: 1,
    category: 'Electronics',
    images: ['https://m.media-amazon.com/images/I/41bebCedPML._SY300_SX300_QL70_FMwebp_.jpg'],
    stock: 30
  },
  {
    name: 'Men\'s Premium Cotton Formal Shirt',
    description: 'High-quality cotton formal shirt for professional look.',
    price: 1499,
    unit: 'Piece',
    minOrderQty: 10,
    category: 'Textiles',
    images: ['https://m.media-amazon.com/images/I/71GowK8jWJL._SY879_.jpg'],
    stock: 200
  },
  {
    name: 'Industrial Heavy Duty Drill Machine',
    description: 'Professional grade drill machine for heavy duty industrial use.',
    price: 4500,
    unit: 'Unit',
    minOrderQty: 2,
    category: 'Machinery',
    images: ['https://m.media-amazon.com/images/I/71og37JenkL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 15
  },
  {
    name: 'Organic Green Tea (Pack of 4)',
    description: 'Pure organic green tea leaves sourced from Darjeeling.',
    price: 599,
    unit: 'Pack',
    minOrderQty: 50,
    category: 'Food & Beverages',
    images: ['https://m.media-amazon.com/images/I/51EAPXpET+L._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 500
  },
  {
    name: 'Solid Wood Executive Office Table',
    description: 'Modern executive office table made from premium solid wood.',
    price: 12500,
    unit: 'Unit',
    minOrderQty: 1,
    category: 'Furniture',
    images: ['https://m.media-amazon.com/images/I/61nmiakzxQL._AC_SX416_CB1169409_QL70_.jpg'],
    stock: 10
  },
  {
    name: 'MacBook Pro M3 Max (16-inch)',
    description: 'The most powerful laptop for creators and developers.',
    price: 349900,
    unit: 'Piece',
    minOrderQty: 1,
    category: 'Electronics',
    images: ['https://m.media-amazon.com/images/I/71TPda7cwUL._SL1500_.jpg'],
    stock: 25
  },
  {
    name: 'Premium Leather Business Watch',
    description: 'Elegant timepiece for the modern professional.',
    price: 8500,
    unit: 'Piece',
    minOrderQty: 5,
    category: 'Electronics',
    images: ['https://m.media-amazon.com/images/I/715Oo1D-JeL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 100
  },
  {
    name: 'Professional Safety Work Shoes',
    description: 'Steel-toe safety shoes for industrial and construction work.',
    price: 2800,
    unit: 'Pair',
    minOrderQty: 20,
    category: 'Machinery',
    images: ['https://m.media-amazon.com/images/I/61VQgekfpsL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 300
  },
  {
    name: 'Submersible Water Pump 1HP',
    description: 'High efficiency water pump for agricultural irrigation.',
    price: 6200,
    unit: 'Unit',
    minOrderQty: 5,
    category: 'Agriculture',
    images: ['https://m.media-amazon.com/images/I/71A1M5ItjTL._AC_SX416_CB1169409_QL70_.jpg'],
    stock: 45
  },
  {
    name: 'Premium Long Grain Basmati Rice',
    description: 'Aged long grain aromatic Basmati rice for premium catering.',
    price: 95,
    unit: 'Kg',
    minOrderQty: 50,
    category: 'Food & Beverages',
    images: ['https://m.media-amazon.com/images/I/A1bmnEzqXwL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 5000
  },
  {
    name: 'W180 King Size Cashew Nuts',
    description: 'Premium quality jumbo sized whole cashew nuts.',
    price: 850,
    unit: 'Kg',
    minOrderQty: 10,
    category: 'Food & Beverages',
    images: ['https://m.media-amazon.com/images/I/61ANzX-eJJL._AC_SX644_CB1169409_QL70_.jpg'],
    stock: 200
  },
  {
    name: 'Cold Pressed Virgin Mustard Oil',
    description: 'Naturally extracted wood-pressed mustard oil with rich aroma.',
    price: 185,
    unit: 'Litre',
    minOrderQty: 24,
    category: 'Food & Beverages',
    images: ['https://m.media-amazon.com/images/I/71jZzDi+EcL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 1000
  },
  {
    name: 'Hand-picked Kerala Spice Combo',
    description: 'Authentic mix of black pepper, cardamom, and cloves.',
    price: 1200,
    unit: 'Kg',
    minOrderQty: 5,
    category: 'Food & Beverages',
    images: ['https://m.media-amazon.com/images/I/71vY65MHylL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 150
  },
  {
    name: 'Wholesale Pack of Professional Scissors',
    description: 'Bulk box of 24 stainless steel office scissors.',
    price: 1800,
    unit: 'Box',
    minOrderQty: 5,
    category: 'Bulk Essentials',
    images: ['https://m.media-amazon.com/images/I/71pxv-UA4ZL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 100
  },
  {
    name: 'Premium Glassware Set (24 Pieces)',
    description: 'Bulk restaurant-grade crystal glass set.',
    price: 3500,
    unit: 'Set',
    minOrderQty: 10,
    category: 'Bulk Essentials',
    images: ['https://m.media-amazon.com/images/I/81aWBbXhRbL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 50
  },
  {
    name: 'Industrial Strength Storage Bins',
    description: 'Heavy duty stackable plastic storage containers.',
    price: 4500,
    unit: 'Pack of 6',
    minOrderQty: 5,
    category: 'Bulk Essentials',
    images: ['https://m.media-amazon.com/images/I/61WvjcKsvcL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 80
  },
  {
    name: '100% Pure Cotton Fabric Roll',
    description: '100 meter roll of premium breathable cotton fabric.',
    price: 12000,
    unit: 'Roll',
    minOrderQty: 2,
    category: 'Bulk Textiles',
    images: ['https://m.media-amazon.com/images/I/61-T3mmR8jL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 30
  },
  {
    name: 'Silk Blend Drapery Fabric',
    description: 'High-end silk blend fabric for upholstery and curtains.',
    price: 25000,
    unit: 'Roll',
    minOrderQty: 1,
    category: 'Bulk Textiles',
    images: ['https://m.media-amazon.com/images/I/51VWbwjrFSL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 20
  },
  {
    name: 'Heavy Duty Denim Fabric Roll',
    description: 'Premium weight denim fabric for industrial clothing.',
    price: 18000,
    unit: 'Roll',
    minOrderQty: 3,
    category: 'Bulk Textiles',
    images: ['https://m.media-amazon.com/images/I/71NUzAnG-DL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 40
  },
  {
    name: 'Bulk Pack of Permanent Markers (50 Count)',
    description: 'High-quality quick-drying permanent markers for industrial marking.',
    price: 1200,
    unit: 'Box',
    minOrderQty: 10,
    category: 'Bulk Essentials',
    images: ['https://m.media-amazon.com/images/I/41kgaQ5OcTL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 200
  },
  {
    name: 'Industrial Grade Denim Canvas',
    description: 'Ultra-durable denim canvas for heavy duty industrial use.',
    price: 15000,
    unit: 'Roll',
    minOrderQty: 5,
    category: 'Bulk Textiles',
    images: ['https://m.media-amazon.com/images/I/81hvrs344xL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 50
  },
  {
    name: 'Premium Woolen Suitings (Bulk)',
    description: 'Fine woolen blend fabric for luxury suit manufacturing.',
    price: 45000,
    unit: 'Roll',
    minOrderQty: 1,
    category: 'Bulk Textiles',
    images: ['https://m.media-amazon.com/images/I/912wi55hnVL._AC_UL480_FMwebp_QL65_.jpg'],
    stock: 15
  }
];

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || '');
    console.log('Connected to MongoDB for seeding...');

    // Delete existing products to avoid duplicates
    await Product.deleteMany({});
    console.log('Cleared existing products.');

    // Fetch up to 3 suppliers
    let suppliers = await Supplier.find({}).limit(3);
    
    if (suppliers.length === 0) {
      console.log('No suppliers found in DB. Please create suppliers first.');
      process.exit(1);
    }

    // Update the suppliers as requested
    const newNames = ['Test Supplier', 'Xyz Supplier', 'Shrimp Supplier'];
    for (let i = 0; i < suppliers.length; i++) {
      const supplier = suppliers[i];
      if (!supplier) continue;
      
      supplier.businessName = newNames[i] || `Supplier ${i+1}`;
      
      if (!supplier.businessDetails) {
        supplier.businessDetails = {} as any;
      }
      const bd = supplier.businessDetails as any;
      bd.ownerName = `Owner of ${supplier.businessName}`;
      bd.email = `contact@${supplier.businessName.replace(/\\s+/g, '').toLowerCase()}.com`;
      bd.address = '123 Business Street, Trade Center';
      bd.pinCode = '110001';
      bd.state = 'Delhi';
      bd.city = 'New Delhi';
      bd.gstin = '07AAAAA0000A1Z5';
      bd.about = 'A highly trusted and verified supplier.';
      bd.yearOfEstablishment = '2015';

      supplier.onboardingStatus = 'COMPLETED' as any;
      supplier.kycStatus = 'VERIFIED' as any;
      supplier.tier = 'DIAMOND' as any;
      supplier.isActive = true;
      supplier.verifiedByAdmin = true;

      await supplier.save();
    }
    console.log(`Updated ${suppliers.length} suppliers with dummy business details.`);

    // Distribute products among these suppliers
    const productsToInsert = MOCK_PRODUCTS.map((prod, index) => {
      // Assign to a supplier round-robin
      const supplier = suppliers[index % suppliers.length];
      return {
        ...prod,
        supplierId: supplier?._id,
        basePrice: prod.price, // Map price to basePrice
        moq: prod.minOrderQty, // Map minOrderQty to moq
        status: ProductStatus.APPROVED,
        hsnCode: '85171200' // mock HSN code
      };
    });

    await Product.insertMany(productsToInsert);
    console.log(`Seeded ${productsToInsert.length} products successfully!`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding products:', error);
    process.exit(1);
  }
};

seedProducts();
