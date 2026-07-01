import mongoose from 'mongoose';
import Product from './models/productModel.js';
import BankAccount from './models/bankAccountModel.js';
import fs from 'fs';

mongoose.connect('mongodb+srv://opik:1234@cluster0.ljkoi.mongodb.net/langgananku', {
    useUnifiedTopology: true,
    useNewUrlParser: true,
    useCreateIndex: true,
})
    .then(async () => {
        const products = await Product.find({}).limit(5);
        const pData = products.map(p => ({ name: p.name, image: p.image }));
        const banks = await BankAccount.find({});

        fs.writeFileSync('dbPaths.json', JSON.stringify({ products: pData, banks: banks }, null, 2));
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
