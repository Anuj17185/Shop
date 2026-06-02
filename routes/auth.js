const express= require('express');
const {check,body} = require('express-validator')
const router = express.Router();
const authcontroller = require('../controller/auth');
const User = require('../models/user');

router.get('/login',authcontroller.getlogin);
router.get('/signup',authcontroller.getsignup);
router.post('/login',
    check('email').isEmail().withMessage('Email doesnt exist')
    .custom((value,{req})=>{
        return User.findOne({email:value})
            .then((user) => {
                if(!user){
                    return Promise.reject('Invalid user');
                }
            })
    }).normalizeEmail()
    ,authcontroller.postlogin);
router.post('/signup',check('email').isEmail().withMessage('Please enter a valid email')
    .custom((value,{req})=>{
        return User.findOne({email:value})
        .then(userdoc=>{
            if(userdoc){
                return Promise.reject('Email already exists.')
            }
        })
})
.normalizeEmail(),
body('password','Please enter a password with only letters and numbers and at least 5 characters.')
.isLength({min:5}).isAlphanumeric().trim(),
body('confirmpassword').custom((value,{req})=>{
    if(value!== req.body.password)
        throw new Error('Password have to match');
    return true;
}).trim()
,authcontroller.postsignup);
router.post('/logout',authcontroller.postlogout);
router.get('/reset',authcontroller.getreset);
router.post('/reset',authcontroller.postreset);
router.get('/new-password/:token',authcontroller.getnewpassword);
router.post('/new-password',authcontroller.postnewpassword);
module.exports=router;