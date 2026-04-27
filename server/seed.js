const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Product = require('./models/Product');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('Cleared existing data');

    const seller = await User.create({
      name: 'Ramesh Patil',
      email: 'seller@demo.com',
      password: 'demo1234',
      role: 'seller',
      phone: '+91 98765 43210',
      farmName: 'Green Valley Organics',
      address: 'Village Pimpri, Pune, Maharashtra',
    });
    console.log('Seller created:', seller.email);

    const buyer = await User.create({
      name: 'Priya Sharma',
      email: 'buyer@demo.com',
      password: 'demo1234',
      role: 'buyer',
      phone: '+91 99887 65432',
      address: '42 MG Road, Pune, Maharashtra',
      loyaltyTier: 'Gold',
      loyaltyPoints: 200,
      totalSpent: 8420,
    });
    console.log('Buyer created:', buyer.email);

    // High-quality Unsplash images for each product (no API key needed)
    const products = [
      {
        name: 'Fresh Red Tomatoes',
        description: 'Farm-fresh, sun-ripened tomatoes picked daily. Perfect for cooking, salads, and chutneys. Naturally sweet with a rich red colour.',
        category: 'vegetables',
        price: 45,
        unit: 'kg',
        stock: 200,
        isOrganic: true,
        image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&q=80',
      },
      {
        name: 'Basmati Rice',
        description: 'Premium long-grain basmati rice from Punjab farms. Aged for superior aroma and fluffy texture. Perfect for biryani and pulao.',
        category: 'grains',
        price: 120,
        unit: 'kg',
        stock: 500,
        isOrganic: false,
        image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80',
      },
      {
        name: 'Fresh Broccoli',
        description: 'Crisp, dark-green broccoli florets harvested fresh from our organic farm. Rich in vitamins C and K.',
        category: 'vegetables',
        price: 85,
        unit: 'kg',
        stock: 150,
        isOrganic: true,
        image: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=600&q=80',
      },
      {
        name: 'Red Onion',
        description: 'Fresh, pungent red onions with intense flavour. Great for all Indian dishes, salads, and pickles.',
        category: 'vegetables',
        price: 28,
        unit: 'kg',
        stock: 400,
        isOrganic: false,
        image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600&q=80',
      },
      {
        name: 'A2 Cow Milk',
        description: 'Pure A2 milk from grass-fed desi cows. Delivered fresh every morning. No preservatives, no adulteration.',
        category: 'dairy',
        price: 80,
        unit: 'litre',
        stock: 100,
        isOrganic: true,
        image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&q=80',
      },
      {
        name: 'Alphonso Mangoes',
        description: 'The king of mangoes! Sweet, juicy Alphonso mangoes directly from Ratnagiri orchards. Limited seasonal stock.',
        category: 'fruits',
        price: 350,
        unit: 'kg',
        stock: 80,
        isOrganic: true,
        image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&q=80',
      },
      {
        name: 'Organic Spinach',
        description: 'Tender, fresh spinach leaves packed with iron, calcium, and vitamins. Washed and ready to cook.',
        category: 'vegetables',
        price: 40,
        unit: 'kg',
        stock: 60,
        isOrganic: true,
        image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&q=80',
      },
      {
        name: 'Turmeric Powder',
        description: 'Pure, hand-ground turmeric from our organic farm. Deep golden colour, rich in curcumin. No additives.',
        category: 'spices',
        price: 200,
        unit: 'kg',
        stock: 50,
        isOrganic: true,
        image: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600&q=80',
      },
      {
        name: 'Green Capsicum',
        description: 'Crisp, fresh green bell peppers perfect for stir-fry, salads, and stuffed preparations.',
        category: 'vegetables',
        price: 60,
        unit: 'kg',
        stock: 120,
        isOrganic: false,
        image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600&q=80',
      },
      {
        name: 'Whole Wheat Flour',
        description: 'Stone-ground whole wheat flour (atta) from our own wheat fields. Nutritious, fresh, and perfect for rotis.',
        category: 'grains',
        price: 55,
        unit: 'kg',
        stock: 300,
        isOrganic: false,
        image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&q=80',
      },
      {
        name: 'Fresh Coriander',
        description: 'Fragrant coriander bunches harvested fresh daily. Essential herb for chutneys, garnishing, and curries.',
        category: 'herbs',
        price: 20,
        unit: 'bundle',
        stock: 200,
        isOrganic: true,
        image: 'https://images.unsplash.com/photo-1526318472351-c75fcf070305?w=600&q=80',
      },
      {
        name: 'Banana Bunch',
        description: 'Sweet, ripe Robusta bananas from our tropical farm. Rich in potassium and natural energy.',
        category: 'fruits',
        price: 60,
        unit: 'kg',
        stock: 5,
        isOrganic: false,
        image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&q=80',
      },
      {
        name: 'Fresh Garlic',
        description: 'Pungent, flavourful garlic bulbs grown without pesticides. Enhances every dish with rich aroma.',
        category: 'vegetables',
        price: 150,
        unit: 'kg',
        stock: 180,
        isOrganic: true,
        image: 'https://images.unsplash.com/photo-1501200291289-c5a76c232e5f?w=600&q=80',
      },
      {
        name: 'Pink Himalayan Salt',
        description: 'Hand-mined pink salt from the Himalayas. Packed with 84 trace minerals. A healthy alternative to table salt.',
        category: 'spices',
        price: 120,
        unit: 'kg',
        stock: 90,
        isOrganic: false,
        image: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=600&q=80',
      },
      {
        name: 'Fresh Strawberries',
        description: 'Plump, juicy strawberries from our hill-station farm in Mahabaleshwar. Sweet, fragrant, and freshly picked.',
        category: 'fruits',
        price: 180,
        unit: 'kg',
        stock: 40,
        isOrganic: true,
        image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=600&q=80',
      },
      {
        name: 'Desi Ghee',
        description: 'Traditional hand-churned ghee from A2 cow milk. Made using the bilona method. Pure, golden, and aromatic.',
        category: 'dairy',
        price: 650,
        unit: 'kg',
        stock: 35,
        isOrganic: true,
        image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&q=80',
      },
    ];

    for (const p of products) {
      await Product.create({
        ...p,
        seller: seller._id,
        sellerName: seller.name,
        farmName: seller.farmName,
        images: [p.image],
        rating: Math.round((3.8 + Math.random() * 1.2) * 10) / 10,
        numReviews: Math.floor(5 + Math.random() * 60),
        totalSold: Math.floor(10 + Math.random() * 300),
      });
    }
    console.log(`${products.length} products created with images`);

    console.log('\n✅ Seed complete!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🛒 Buyer  → buyer@demo.com  / demo1234');
    console.log('🌾 Seller → seller@demo.com / demo1234');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
