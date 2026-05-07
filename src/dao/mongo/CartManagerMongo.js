import { Cart } from '../../models/cart.model.js';

class CartManagerMongo {

    async create() {
        const cart = await Cart.create({ products: [] });
        return cart.toObject();
    }

    async getById(id) {
        const cart = await Cart.findById(id).populate('products.product').lean();
        if (!cart) throw new Error(`Carrito con id ${id} no encontrado`);
        return cart;
    }

    async addProduct(cartId, productId, quantity = 1) {
        const cart = await Cart.findById(cartId);
        if (!cart) throw new Error(`Carrito con id ${cartId} no encontrado`);

        const existing = cart.products.find(p => p.product.toString() === productId);
        if (existing) {
            existing.quantity += parseInt(quantity);
        } else {
            cart.products.push({ product: productId, quantity: parseInt(quantity) });
        }

        await cart.save();
        return cart.toObject();
    }

    async removeProduct(cartId, productId) {
        const cart = await Cart.findById(cartId);
        if (!cart) throw new Error(`Carrito con id ${cartId} no encontrado`);

        const index = cart.products.findIndex(p => p.product.toString() === productId);
        if (index === -1) throw new Error(`Producto ${productId} no está en el carrito`);

        cart.products.splice(index, 1);
        await cart.save();
        return cart.toObject();
    }

    async updateProducts(cartId, products) {
        if (!Array.isArray(products)) throw new Error('El body debe ser un array de productos');

        const cart = await Cart.findByIdAndUpdate(
            cartId,
            { products: products.map(p => ({ product: p.product, quantity: parseInt(p.quantity) })) },
            { new: true, lean: true }
        );
        if (!cart) throw new Error(`Carrito con id ${cartId} no encontrado`);
        return cart;
    }

    async updateQuantity(cartId, productId, quantity) {
        if (!quantity || parseInt(quantity) < 1) throw new Error('quantity debe ser un número mayor a 0');

        const cart = await Cart.findById(cartId);
        if (!cart) throw new Error(`Carrito con id ${cartId} no encontrado`);

        const item = cart.products.find(p => p.product.toString() === productId);
        if (!item) throw new Error(`Producto ${productId} no está en el carrito`);

        item.quantity = parseInt(quantity);
        await cart.save();
        return cart.toObject();
    }

    async clear(cartId) {
        const cart = await Cart.findByIdAndUpdate(cartId, { products: [] }, { new: true, lean: true });
        if (!cart) throw new Error(`Carrito con id ${cartId} no encontrado`);
        return cart;
    }
}

export const cartManagerMongo = new CartManagerMongo();
