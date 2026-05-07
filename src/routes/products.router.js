import { Router } from 'express';
import { productManagerMongo } from '../dao/mongo/ProductManagerMongo.js';

const router = Router();

// GET /api/products?limit=10&page=1&sort=asc|desc&query=category:Laptops
router.get('/', async (req, res) => {
    try {
        const { limit = 10, page = 1, sort, query } = req.query;
        const baseUrl = `${req.protocol}://${req.get('host')}/api/products`;
        const result = await productManagerMongo.getAll({ limit, page, sort, query });

        const buildLink = (p) => {
            const params = new URLSearchParams({ limit, page: p, ...(sort && { sort }), ...(query && { query }) });
            return `${baseUrl}?${params}`;
        };

        res.json({
            ...result,
            prevLink: result.hasPrevPage ? buildLink(result.prevPage) : null,
            nextLink: result.hasNextPage ? buildLink(result.nextPage) : null,
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
});

// GET /api/products/:pid
router.get('/:pid', async (req, res) => {
    try {
        const product = await productManagerMongo.getById(req.params.pid.trim());
        res.json({ status: 'success', payload: product });
    } catch (error) {
        res.status(404).json({ status: 'error', message: error.message });
    }
});

// POST /api/products
router.post('/', async (req, res) => {
    try {
        const product = await productManagerMongo.create(req.body);
        req.app.get('io')?.emit('producto:nuevo', product);
        res.status(201).json({ status: 'success', payload: product });
    } catch (error) {
        res.status(400).json({ status: 'error', message: error.message });
    }
});

// PUT /api/products/:pid
router.put('/:pid', async (req, res) => {
    try {
        const product = await productManagerMongo.update(req.params.pid.trim(), req.body);
        req.app.get('io')?.emit('producto:actualizado', product);
        res.json({ status: 'success', payload: product });
    } catch (error) {
        const status = error.message.includes('no encontrado') ? 404 : 400;
        res.status(status).json({ status: 'error', message: error.message });
    }
});

// DELETE /api/products/:pid
router.delete('/:pid', async (req, res) => {
    try {
        const product = await productManagerMongo.delete(req.params.pid.trim());
        req.app.get('io')?.emit('producto:eliminado', { id: product._id });
        res.json({ status: 'success', payload: product });
    } catch (error) {
        res.status(404).json({ status: 'error', message: error.message });
    }
});

export default router;
