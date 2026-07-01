import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/productModel.js';
import BankAccount from './models/bankAccountModel.js';
dotenv.config({ path: '../.env' }); // or we can just specify the URI

mongoose.connect('mongodb+srv://opik:1234@cluster0.ljkoi.mongodb.net/langgananku', {
    useUnifiedTopology: true,
    useNewUrlParser: true,
    useCreateIndex: true,
})
    .then(async () => {
        console.log('MongoDB Connected...');
        const products = await Product.find({}).limit(2);
        console.log('Sample Products:', products.map(p => ({ name: p.name, image: p.image })));
        const banks = await BankAccount.find({});
        console.log('Bank Accounts:', banks);
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
