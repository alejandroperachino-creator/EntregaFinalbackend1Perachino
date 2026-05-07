import { Router } from 'express';
import { productManagerMongo } from '../dao/mongo/ProductManagerMongo.js';
import { cartManagerMongo } from '../dao/mongo/CartManagerMongo.js';

const router = Router();

router.get('/', (req, res) => res.redirect('/products'));

router.get('/products', async (req, res) => {
    try {
        const { limit = 10, page = 1, sort, query } = req.query;
        const result = await productManagerMongo.getAll({ limit, page, sort, query });

        const buildLink = (p) =>
            `/products?limit=${limit}&page=${p}${sort ? `&sort=${sort}` : ''}${query ? `&query=${query}` : ''}`;

        res.render('products', {
            products: result.payload,
            totalPages: result.totalPages,
            page: result.page,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
            prevLink: result.hasPrevPage ? buildLink(result.prevPage) : null,
            nextLink: result.hasNextPage ? buildLink(result.nextPage) : null,
            query: query || '',
            sort: sort || '',
            limit,
        });
    } catch (error) {
        res.status(500).render('error', { message: error.message });
    }
});

router.get('/products/:pid', async (req, res) => {
    try {
        const product = await productManagerMongo.getById(req.params.pid);
        res.render('productDetail', { product });
    } catch (error) {
        res.status(404).render('error', { message: error.message });
    }
});

router.get('/carts/:cid', async (req, res) => {
    try {
        const cart = await cartManagerMongo.getById(req.params.cid);
        const total = cart.products.reduce((acc, item) => acc + (item.product?.price || 0) * item.quantity, 0);
        res.render('cart', { cart, total: total.toFixed(2) });
    } catch (error) {
        res.status(404).render('error', { message: error.message });
    }
});

export default router;
