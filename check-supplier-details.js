const mongoose = require('mongoose');
const Supplier = mongoose.model('Supplier', new mongoose.Schema({}, { strict: false }));
async function run() {
  await mongoose.connect('mongodb+srv://anushk2026a_db_user:kTvpr8rCoa9Ucgxq@cluster0.fato0uz.mongodb.net/');
  const suppliers = await Supplier.find({});
  for (const s of suppliers) {
    console.log(`\n--- ${s.businessName} ---`);
    console.log(s.businessDetails);
  }
  process.exit(0);
}
run();
