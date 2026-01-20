const express = require('express');
const router = express.Router();

const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  generateDescription
} = require('../controllers/productController');

router.route('/')
  .get(getProducts)
  .post(createProduct);


router.post('/generate-description', generateDescription);

router.route('/:id')
  .get(getProductById)
  .put(updateProduct)
  .delete(deleteProduct);

module.exports = router;