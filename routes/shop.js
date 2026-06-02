const path = require('path');

const express = require('express');

const rootDir = require('../util/path');
const adminData = require('./admin');
const shopController= require('../controller/shop');
const router = express.Router();

router.get('/',shopController.getIndex);
router.get('/products',shopController.getProducts);
router.get('/product/:productid',shopController.getProduct);
router.get('/cart',shopController.getcart);
router.post('/cart',shopController.postcart);
router.post('/cart-delete-item',shopController.postcartdeleteproduct);
router.get('/checkout',shopController.getcheckout);
router.get('/orders',shopController.getorders);
router.post('/create-order',shopController.postorders);
module.exports = router;
