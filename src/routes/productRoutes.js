const express = require('express');
const controller = require('../controllers/productController');

const router = express.Router();
router.post('/', controller.createProduct);
router.get('/', controller.getProducts);
router.get('/:id', controller.ensureValidId, controller.getProduct);
router.put('/:id', controller.ensureValidId, controller.updateProduct);
router.delete('/:id', controller.ensureValidId, controller.deleteProduct);
module.exports = router;
