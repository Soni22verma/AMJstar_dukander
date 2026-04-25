const mongoose = require('mongoose');
const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
const Supplier = mongoose.model('Supplier', new mongoose.Schema({}, { strict: false }));
const Product = mongoose.model('Product', new mongoose.Schema({}, { strict: false }));

async function run() {
  await mongoose.connect('mongodb+srv://anushk2026a_db_user:kTvpr8rCoa9Ucgxq@cluster0.fato0uz.mongodb.net/');
  const users = await User.find({});
  console.log("Users:", users.map(u => ({ _id: u._id, phone: u.phone })));
  
  const suppliers = await Supplier.find({});
  console.log("Suppliers:");
  for (const s of suppliers) {
    const products = await Product.find({ supplierId: s._id });
    console.log(`${s.businessName} (ID: ${s._id}, UserID: ${s.userId}) -> ${products.length} products`);
  }
  process.exit(0);
}
run();
