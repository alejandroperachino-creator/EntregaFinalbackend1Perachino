import 'dotenv/config';
import mongoose from 'mongoose';
import { Product } from './src/models/product.model.js';
import { Cart } from './src/models/cart.model.js';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce';

const PRODUCT_IDS = [
    '6812a3f4c9d2e10b7a4e1d04',
    '6812a3f4c9d2e10b7a4e1d06',
    '6812a3f4c9d2e10b7a4e1d08',
];
const CART_ID = '6812b5e7d4f3a20c8b5f2e01';

const products = [
    {
        _id: new mongoose.Types.ObjectId(PRODUCT_IDS[0]),
        title: 'Laptop Pro 15',
        description: 'Laptop de alto rendimiento con procesador i7 y 16GB RAM',
        code: 'TECH-004',
        price: 1299.99,
        status: true,
        stock: 20,
        category: 'laptops',
        thumbnails: [],
    },
    {
        _id: new mongoose.Types.ObjectId(PRODUCT_IDS[1]),
        title: 'Monitor UltraWide 34"',
        description: 'Monitor curvo UltraWide 3440x1440 144Hz',
        code: 'TECH-006',
        price: 649.99,
        status: true,
        stock: 15,
        category: 'monitores',
        thumbnails: [],
    },
    {
        _id: new mongoose.Types.ObjectId(PRODUCT_IDS[2]),
        title: 'Teclado Mecánico RGB',
        description: 'Teclado mecánico con switches Cherry MX Red y retroiluminación RGB',
        code: 'TECH-008',
        price: 129.99,
        status: true,
        stock: 50,
        category: 'perifericos',
        thumbnails: [],
    },
];

const cart = {
    _id: new mongoose.Types.ObjectId(CART_ID),
    products: [
        { product: new mongoose.Types.ObjectId(PRODUCT_IDS[0]), quantity: 1 },
        { product: new mongoose.Types.ObjectId(PRODUCT_IDS[2]), quantity: 2 },
    ],
};

async function seed() {
    await mongoose.connect(MONGO_URI);
    console.log('Conectado a MongoDB');

    // Eliminar documentos anteriores con esos IDs para evitar duplicados
    await Product.deleteMany({ _id: { $in: PRODUCT_IDS.map(id => new mongoose.Types.ObjectId(id)) } });
    await Cart.deleteMany({ _id: new mongoose.Types.ObjectId(CART_ID) });

    await Product.insertMany(products);
    console.log('Productos insertados:');
    products.forEach(p => console.log(`  ${p.title} → ${p._id}`));

    await Cart.create(cart);
    console.log(`Carrito insertado → ${cart._id}`);

    await mongoose.disconnect();
    console.log('\nListo. Ahora podés usar los IDs del postman-scripts.txt.');
}

seed().catch(err => {
    console.error('Error en seed:', err.message);
    process.exit(1);
});
