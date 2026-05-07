import { Router } from 'express';
import { cartManagerMongo } from '../dao/mongo/CartManagerMongo.js';

const router = Router();

// POST /api/carts
router.post('/', async (req, res) => {
    try {
        const cart = await cartManagerMongo.create();
        res.status(201).json({ status: 'success', payload: cart });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
});

// GET /api/carts/:cid — con productos populados
router.get('/:cid', async (req, res) => {
    try {
        const cart = await cartManagerMongo.getById(req.params.cid);
        res.json({ status: 'success', payload: cart });
    } catch (error) {
        res.status(404).json({ status: 'error', message: error.message });
    }
});

// POST /api/carts/:cid/products/:pid — agrega producto (body: { quantity })
router.post('/:cid/products/:pid', async (req, res) => {
    try {
        const { quantity = 1 } = req.body;
        const cart = await cartManagerMongo.addProduct(req.params.cid, req.params.pid, quantity);
        res.json({ status: 'success', payload: cart });
    } catch (error) {
        const status = error.message.includes('no encontrado') ? 404 : 400;
        res.status(status).json({ status: 'error', message: error.message });
    }
});

// DELETE /api/carts/:cid/products/:pid
router.delete('/:cid/products/:pid', async (req, res) => {
    try {
        const cart = await cartManagerMongo.removeProduct(req.params.cid, req.params.pid);
        res.json({ status: 'success', payload: cart });
    } catch (error) {
        res.status(404).json({ status: 'error', message: error.message });
    }
});

// PUT /api/carts/:cid — reemplaza todos los productos (body: array)
router.put('/:cid', async (req, res) => {
    try {
        const cart = await cartManagerMongo.updateProducts(req.params.cid, req.body);
        res.json({ status: 'success', payload: cart });
    } catch (error) {
        const status = error.message.includes('no encontrado') ? 404 : 400;
        res.status(status).json({ status: 'error', message: error.message });
    }
});

// PUT /api/carts/:cid/products/:pid — actualiza cantidad (body: { quantity })
router.put('/:cid/products/:pid', async (req, res) => {
    try {
        const { quantity } = req.body;
        const cart = await cartManagerMongo.updateQuantity(req.params.cid, req.params.pid, quantity);
        res.json({ status: 'success', payload: cart });
    } catch (error) {
        const status = error.message.includes('no encontrado') ? 404 : 400;
        res.status(status).json({ status: 'error', message: error.message });
    }
});

// DELETE /api/carts/:cid — vacía el carrito
router.delete('/:cid', async (req, res) => {
    try {
        const cart = await cartManagerMongo.clear(req.params.cid);
        res.json({ status: 'success', message: 'Carrito vaciado', payload: cart });
    } catch (error) {
        res.status(404).json({ status: 'error', message: error.message });
    }
});

export default router;
