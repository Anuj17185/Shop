const path = require('path');

const express = require('express');
const {body}= require('express-validator');

const rootDir = require('../util/path');
const adminController= require('../controller/admin');

const router = express.Router();

// /admin/add-product => GET
router.get('/add-product',adminController.getAddProduct);

// /admin/add-product => POST
router.post('/add-product',[
    body('title').isString().isLength({min:3}).trim(),
    body('price').isFloat(),
    body('description').trim().isLength({min:5,max:400})

],adminController.postAddProduct);

router.get('/products',adminController.getproducts);

router.get('/edit-product/:productid',adminController.getEditProduct);

router.post('/edit-product',[
    body('title').isString().isLength({min:3}).trim(),
    body('price').isFloat(),
    body('description').trim().isLength({min:5,max:400})

],adminController.postEditProduct);

router.delete('/product/:productid',adminController.deleteProduct);

module.exports=router;
