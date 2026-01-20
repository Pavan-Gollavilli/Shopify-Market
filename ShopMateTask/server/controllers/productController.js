const { getDB } = require('../config/db');
const { ObjectId } = require('mongodb');
const { generateProductDescription } = require('../services/aiServices.js');

const collectionName = 'products';

// Helper to get collection
const getCollection = () => getDB().collection(collectionName);

// @desc    Fetch all products
// @route   GET /api/products
const getProducts = async (req, res) => {
    try {
        const { search } = req.query;
        const query = {};

        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        const products = await getCollection().find(query).toArray();
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid Product ID' });
        }

        const product = await getCollection().findOne({ _id: new ObjectId(id) });

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Create a product
// @route   POST /api/products
const createProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock, image } = req.body;

        // Basic Validation
        if (!name || !description || !price || !category) {
            return res.status(400).json({ message: 'Please fill in all required fields' });
        }

        const newProduct = {
            name,
            description,
            price: Number(price),
            category,
            stock: Number(stock) || 0,
            image: image || '',
            createdAt: new Date()
        };

        const result = await getCollection().insertOne(newProduct);

        // Fetch the created document to return it
        const createdProduct = await getCollection().findOne({ _id: result.insertedId });

        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update a product
// @route   PUT /api/products/:id
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid Product ID' });
        }

        const updates = { ...req.body };
        if (updates.price) updates.price = Number(updates.price);
        if (updates.stock) updates.stock = Number(updates.stock);
        delete updates._id; // Prevent updating ID

        const result = await getCollection().findOneAndUpdate(
            { _id: new ObjectId(id) },
            { $set: updates },
            { returnDocument: 'after' }
        );

        if (!result) { // In newer drivers result might be the document or null, or result.value
            // For mongodb driver v4+, findOneAndUpdate returns a result object. 
            // If using v6, it returns the document directly if includeResultMetadata is false (default).
            // Let's check if we found it.
            const check = await getCollection().findOne({ _id: new ObjectId(id) });
            if (!check) return res.status(404).json({ message: 'Product not found' });
            return res.json(check);
        }

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid Product ID' });
        }

        const result = await getCollection().deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc Generate product description 
//@route POST /api/products/generate-description
const generateDescription = async (req, res) => {
    try {
        const { name, category } = req.body;
        const description = await generateProductDescription(name, category);
        res.json({ description });
    } catch (error) {
        res.status(500).json({ message: 'Error generating description', error: error.message });
    }
};


module.exports = {
    getProducts,
    getProductById,
    createProduct, 
    updateProduct,
    deleteProduct,
    generateDescription
};