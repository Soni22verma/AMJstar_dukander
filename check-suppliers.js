const mongoose = require('mongoose');
const Supplier = mongoose.model('Supplier', new mongoose.Schema({}, { strict: false }));
async function run() {
  await mongoose.connect('mongodb+srv://anushk2026a_db_user:kTvpr8rCoa9Ucgxq@cluster0.fato0uz.mongodb.net/');
  const suppliers = await Supplier.find({});
  console.log("All Suppliers:");
  for (const s of suppliers) {
    console.log(`${s.businessName} (ID: ${s._id}, Phone: ${s.phone})`);
  }
  process.exit(0);
}
run();
