import { Product } from '../../models/product.model.js';

class ProductManagerMongo {

    async getAll({ limit = 10, page = 1, sort, query } = {}) {
        const filter = {};

        if (query) {
            const [field, value] = query.split(':');
            if (field === 'category') filter.category = { $regex: value, $options: 'i' };
            else if (field === 'status') filter.status = value === 'true';
        }

        const sortOption = sort === 'asc' ? { price: 1 } : sort === 'desc' ? { price: -1 } : {};

        const result = await Product.paginate(filter, {
            limit: parseInt(limit),
            page: parseInt(page),
            sort: sortOption,
            lean: true,
        });

        return {
            status: 'success',
            payload: result.docs,
            totalPages: result.totalPages,
            prevPage: result.prevPage,
            nextPage: result.nextPage,
            page: result.page,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
        };
    }

    async getById(id) {
        const product = await Product.findById(id).lean();
        if (!product) throw new Error(`Producto con id ${id} no encontrado`);
        return product;
    }

    async create({ title, description, code, price, status = true, stock, category, thumbnails = [] }) {
        if (!title || !description || !code || price === undefined || stock === undefined || !category) {
            throw new Error('Faltan campos obligatorios: title, description, code, price, stock, category');
        }
        const product = await Product.create({ title, description, code, price, status, stock, category, thumbnails });
        return product.toObject();
    }

    async update(id, data) {
        delete data._id;
        const updated = await Product.findByIdAndUpdate(id, data, { new: true, lean: true, runValidators: true });
        if (!updated) throw new Error(`Producto con id ${id} no encontrado`);
        return updated;
    }

    async delete(id) {
        const deleted = await Product.findByIdAndDelete(id).lean();
        if (!deleted) throw new Error(`Producto con id ${id} no encontrado`);
        return deleted;
    }
}

export const productManagerMongo = new ProductManagerMongo();
