const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const Product = model('Product', new Schema({}, { strict: false }));
const Supplier = model('Supplier', new Schema({}, { strict: false }));

async function run() {
  await mongoose.connect('mongodb+srv://anushk2026a_db_user:kTvpr8rCoa9Ucgxq@cluster0.fato0uz.mongodb.net/');
  const suppliers = await Supplier.find({}).limit(3);
  console.log("Suppliers:");
  for (const s of suppliers) {
    const count = await Product.countDocuments({ supplierId: s._id });
    console.log(`${s.businessName} (ID: ${s._id}) -> ${count} products`);
  }
  process.exit(0);
}
run();
