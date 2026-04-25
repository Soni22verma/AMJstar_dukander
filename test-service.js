const mongoose = require('mongoose');
const { productService } = require('./dist/modules/product/product.service.js');

async function run() {
  await mongoose.connect('mongodb+srv://anushk2026a_db_user:kTvpr8rCoa9Ucgxq@cluster0.fato0uz.mongodb.net/');
  const products = await productService.getSupplierProducts('69eb0f4d41db8075acc3f93b');
  console.log('Found:', products.length);
  process.exit(0);
}
run();
