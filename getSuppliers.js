const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const supplierSchema = new Schema({}, { strict: false });
const Supplier = model('Supplier', supplierSchema);

async function run() {
  await mongoose.connect('mongodb://localhost:27017/amj_marketplace');
  const suppliers = await Supplier.find({});
  console.log(JSON.stringify(suppliers, null, 2));
  process.exit(0);
}
run();
