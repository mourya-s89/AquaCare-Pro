const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');

// Read database URL from .env file or environment
const dotenv = require('dotenv');
dotenv.config();

const url = process.env.DATABASE_URL || "mongodb://localhost:27017/aquacare";
const dbName = url.split('/').pop().split('?')[0] || "aquacare";

async function main() {
  console.log(`Connecting to database: ${url}...`);
  const client = new MongoClient(url);
  
  try {
    await client.connect();
    console.log("Connected successfully to database server.");
    const db = client.db(dbName);

    console.log("Clearing collections...");
    const collections = [
      'ActivityLog', 'Notification', 'ServiceRequest', 'ServiceSchedule',
      'Warranty', 'OrderItem', 'Order', 'Enquiry', 'CartItem', 'Product', 'User'
    ];

    for (const coll of collections) {
      try {
        await db.collection(coll).deleteMany({});
      } catch (err) {
        console.log(`Note: Collection ${coll} could not be cleared or does not exist yet.`);
      }
    }

    console.log("Seeding products...");
    const productsData = [
      {
        name: 'AquaCare Pro X1',
        description: 'Advanced 10-stage RO purification system featuring copper and alkaline filtration with a smart LED indicator panel, providing crisp, refreshing, mineral-rich water.',
        price: 14999,
        category: 'RO Purifiers',
        features: [
          '10-Stage Purification Technology',
          'Copper & Alkaline Bio-Fresh Infusion',
          'Intelligent LED Filter-Life Display',
          '7L Food-Grade Plastic Water Tank',
          'High Recovery RO Membrane'
        ],
        specifications: {
          capacity: '7 Liters',
          warranty: '12 Months',
          technology: 'RO + UV + UF + TDS Controller',
          stages: '10 Stages',
          dimensions: '395 x 265 x 490 mm',
          weight: '8.5 kg',
          flowRate: '15 Liters/Hour',
          sourceWater: 'Borewell or Municipal'
        },
        warrantyMonths: 12,
        images: ['/products/ro-1.jpg'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'AquaCare Pro X2 Max',
        description: 'Sleek luxury purifier with 12-stage active shield technology, real-time water purity monitoring, smart mobile connectivity, and instant heating & cooling functions.',
        price: 19999,
        category: 'RO Purifiers',
        features: [
          '12-Stage Active Shield Technology',
          'Natural Mineral Balancer',
          'Instant Hot & Cold Water Dispensation',
          '10L Large Storage Tank',
          'Smart Mobile App Diagnostics & WiFi'
        ],
        specifications: {
          capacity: '10 Liters',
          warranty: '24 Months',
          technology: 'RO + UV + UF + Alkaline + Hot/Cold',
          stages: '12 Stages',
          dimensions: '410 x 280 x 510 mm',
          weight: '10.2 kg',
          flowRate: '20 Liters/Hour',
          sourceWater: 'High TDS Borewell'
        },
        warrantyMonths: 24,
        images: ['/products/ro-2.jpg'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'AquaCare Ultra Wave',
        description: 'Compact instant UV sterilizer equipped with a high-durability stainless steel UV chamber and active carbon pre-filtration for municipal water supplies.',
        price: 9999,
        category: 'UV Purifiers',
        features: [
          'High-Flow UV Sterilization (2 L/min)',
          'Heavy-Duty Stainless Steel UV Chamber',
          'Smart Automatic Water Flow Controller',
          'Activated Carbon Block Pre-filter',
          'Compact Wall-Mountable Design'
        ],
        specifications: {
          capacity: 'Instant (No Storage)',
          warranty: '12 Months',
          technology: 'UV + Active Carbon',
          stages: '5 Stages',
          dimensions: '320 x 180 x 400 mm',
          weight: '5.0 kg',
          flowRate: '120 Liters/Hour',
          sourceWater: 'Municipal Tap Water only'
        },
        warrantyMonths: 12,
        images: ['/products/uv-1.jpg'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'AquaCare UV Shield Plus',
        description: 'Modern UV purifier featuring state-of-the-art UV LED storage protection, a 9.5-liter storage tank, and smart touchless sensor dispensing.',
        price: 12499,
        category: 'UV Purifiers',
        features: [
          'Advanced UV LED Storage Protection',
          'Ultra Fine Sediment Guard',
          '9.5L Antibacterial Storage Tank',
          'Touchless Wave Sensor Dispenser',
          'Filter Replacement Smart Alarm'
        ],
        specifications: {
          capacity: '9.5 Liters',
          warranty: '18 Months',
          technology: 'UV + UF + Storage',
          stages: '7 Stages',
          dimensions: '380 x 250 x 460 mm',
          weight: '6.8 kg',
          flowRate: '30 Liters/Hour',
          sourceWater: 'Municipal Tap Water'
        },
        warrantyMonths: 18,
        images: ['/products/uv-2.jpg'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'AquaCare PureFlow',
        description: 'Gravitational non-electric UF purifier built with a double storage chamber and a 0.01-micron hollow-fiber membrane, ideal for chemical-free low-TDS water source.',
        price: 6499,
        category: 'UF Purifiers',
        features: [
          'Gravity-Based Filtration (Zero Electricity)',
          '0.01 Micron Ultra Filtration Membrane',
          'Chemical-Free Safety (No Chlorine/Bromine)',
          '15L Dual Chamber Storage Container',
          'Food-Grade BPA-Free construction'
        ],
        specifications: {
          capacity: '15 Liters Storage',
          warranty: '12 Months',
          technology: 'Hollow Fiber UF Membrane',
          stages: '4 Stages',
          dimensions: '350 x 300 x 520 mm',
          weight: '4.2 kg',
          flowRate: '10 Liters/Hour',
          sourceWater: 'Low TDS Municipal or Tank'
        },
        warrantyMonths: 12,
        images: ['/products/uf-1.jpg'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'AquaCare Enterprise 100',
        description: 'Commercial-grade high-capacity purifier designed for offices, restaurants, and schools, featuring 100 liters-per-hour output and built-in TDS monitoring.',
        price: 49999,
        category: 'Commercial Purifiers',
        features: [
          '100 LPH High Volume Output',
          'Dual Industrial Booster Pumps',
          'Multi-stage Prefiltration Sand/Carbon Filters',
          'Integrated TDS Adjuster & LCD Meter',
          'Heavy-Duty Stainless Steel Stand'
        ],
        specifications: {
          capacity: '100 Liters/Hour',
          warranty: '12 Months',
          technology: 'RO + Dual UV',
          stages: '8 Stages',
          dimensions: '600 x 450 x 1100 mm',
          weight: '32.0 kg',
          flowRate: '100 Liters/Hour',
          sourceWater: 'Any Water Source'
        },
        warrantyMonths: 12,
        images: ['/products/commercial-1.jpg'],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    const productsResult = await db.collection('Product').insertMany(productsData);
    console.log(`Successfully seeded ${productsResult.insertedCount} products.`);
    
    // Fetch seeded products to get their generated ObjectIds
    const productsList = await db.collection('Product').find().toArray();

    console.log("Seeding users...");
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const techPassword = await bcrypt.hash('tech123', salt);
    const userPassword = await bcrypt.hash('user123', salt);

    const adminUser = {
      _id: new ObjectId(),
      name: 'AquaCare Admin',
      email: 'admin@aquacare.com',
      phone: '+919999999999',
      password: adminPassword,
      role: 'ADMIN',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const techUser = {
      _id: new ObjectId(),
      name: 'John Technician',
      email: 'tech@aquacare.com',
      phone: '+918888888888',
      password: techPassword,
      role: 'TECHNICIAN',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const customerUser = {
      _id: new ObjectId(),
      name: 'Alex Customer',
      email: 'user@aquacare.com',
      phone: '+917777777777',
      password: userPassword,
      role: 'CUSTOMER',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.collection('User').insertMany([adminUser, techUser, customerUser]);
    console.log("Users seeded successfully.");
    console.log(`- Admin: ${adminUser.email} / admin123`);
    console.log(`- Technician: ${techUser.email} / tech123`);
    console.log(`- Customer: ${customerUser.email} / user123`);

    console.log("Creating a sample completed order and active warranty...");
    const sampleProduct = productsList[0]; // AquaCare Pro X1

    const sampleOrder = {
      _id: new ObjectId(),
      userId: customerUser._id,
      totalAmount: sampleProduct.price,
      status: 'WARRANTY_ACTIVATED',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.collection('Order').insertOne(sampleOrder);

    const sampleOrderItem = {
      _id: new ObjectId(),
      orderId: sampleOrder._id,
      productId: sampleProduct._id,
      quantity: 1,
      price: sampleProduct.price
    };

    await db.collection('OrderItem').insertOne(sampleOrderItem);

    const startDate = new Date();
    const endDate = new Date();
    endDate.setFullYear(startDate.getFullYear() + 1);

    const sampleWarranty = {
      _id: new ObjectId(),
      orderId: sampleOrder._id,
      productId: sampleProduct._id,
      userId: customerUser._id,
      status: 'ACTIVE',
      startDate: startDate,
      endDate: endDate,
      verificationCode: 'WAR-ACX1-2026',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.collection('Warranty').insertOne(sampleWarranty);

    console.log("Creating service schedules (1 installation and 3 maintenance)...");
    
    // 1. Installation service
    const installDate = new Date();
    installDate.setDate(installDate.getDate() - 5);
    const sampleInstallation = {
      _id: new ObjectId(),
      warrantyId: sampleWarranty._id,
      serviceNo: null,
      type: 'INSTALLATION',
      scheduledDate: installDate,
      status: 'COMPLETED',
      technicianId: techUser._id,
      technicianNotes: 'Product installed successfully on wall mount. Water flow pressure checked and TDS calibrated.',
      updatedAt: new Date()
    };
    await db.collection('ServiceSchedule').insertOne(sampleInstallation);

    // 2. Three Maintenance Services (3, 6, 9 months)
    const serviceDates = [3, 6, 9];
    const serviceSchedules = [];
    for (let i = 0; i < serviceDates.length; i++) {
      const sDate = new Date();
      sDate.setMonth(startDate.getMonth() + serviceDates[i]);
      
      serviceSchedules.push({
        _id: new ObjectId(),
        warrantyId: sampleWarranty._id,
        serviceNo: i + 1,
        type: 'MAINTENANCE',
        scheduledDate: sDate,
        status: i === 0 ? 'COMPLETED' : 'SCHEDULED',
        technicianId: techUser._id,
        technicianNotes: i === 0 ? 'First maintenance service completed. Prefilter replaced and TDS levels calibrated.' : null,
        updatedAt: new Date()
      });
    }
    await db.collection('ServiceSchedule').insertMany(serviceSchedules);

    console.log("Creating service request and enquiry...");
    // Service request
    const sampleRequest = {
      _id: new ObjectId(),
      userId: customerUser._id,
      problemType: 'Filter Replacement Alert',
      description: 'The smart LED panel is displaying a yellow light indicating the pre-filter needs replacement.',
      preferredDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // In 2 days
      status: 'OPEN',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await db.collection('ServiceRequest').insertOne(sampleRequest);

    // Enquiry
    const sampleEnquiry = {
      _id: new ObjectId(),
      name: 'Sarah Smith',
      phone: '+919876500001',
      email: 'sarah@example.com',
      address: 'Flat 402, Sea Breeze Apts, Marine Drive',
      city: 'Mumbai',
      state: 'Maharashtra',
      products: [
        {
          id: sampleProduct._id.toString(),
          name: sampleProduct.name,
          price: sampleProduct.price,
          quantity: 1
        }
      ],
      totalAmount: sampleProduct.price,
      status: 'ENQUIRY_RECEIVED',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await db.collection('Enquiry').insertOne(sampleEnquiry);

    console.log("Seeding process finished successfully!");

  } catch (err) {
    console.error("An error occurred during database seeding:", err);
  } finally {
    await client.close();
  }
}

main();
