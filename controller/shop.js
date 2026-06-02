const Product = require('../models/product');
const User = require('../models/user');
const Order = require('../models/order');
const itemperpage = 2;

exports.getProducts=(req, res, next) => {
    const page = +req.query.page || 1;
    let totalitems;
    Product.find().countDocuments()
    .then(noofproducts=>{
        totalitems=noofproducts;
        return Product.find()
            .skip((page-1)*itemperpage)
            .limit(itemperpage);
    })
    .then(products=>{
        res.render('shop/product-list',
        {prods:products,
        DocTitle:'ALL PRODUCTS',
        path:'/',
        currentpage:page,
        hasnextpage:itemperpage*page<totalitems,
        hasprevpage:page>1,
        nextpage:page+1,
        prevpage:page-1,
        lastpage:Math.ceil(totalitems/itemperpage),
    });
    })
    .catch(err=>{
        const error = new Error(err);
        error.httpStatusCode =500;
        next(error);
    })
};
exports.getProduct=(req,res,next)=>{
    const proid=req.params.productid;
    Product.findById(proid)
    .then(product=>{
            res.render('shop/product-detail',{
            product:product,
            DocTitle:"Product-Detail",
            path:'/products',
            isauthenticated:req.session.isloggedin

        });
    })
    .catch(err=>{
        const error = new Error(err);
        error.httpStatusCode =500;
        next(error);
    })

};
exports.getIndex=(req,res,next)=>{
    const page = +req.query.page || 1;
    let totalitems;
    Product.find().countDocuments()
    .then(noofproducts=>{
        totalitems=noofproducts;
        return Product.find()
            .skip((page-1)*itemperpage)
            .limit(itemperpage);
    })
    .then(products=>{
        res.render('shop/index',
        {prods:products,
        DocTitle:'ALL PRODUCTS',
        path:'/',
        currentpage:page,
        hasnextpage:itemperpage*page<totalitems,
        hasprevpage:page>1,
        nextpage:page+1,
        prevpage:page-1,
        lastpage:Math.ceil(totalitems/itemperpage),
    });
    })
    .catch(err=>{
        const error = new Error(err);
        error.httpStatusCode =500;
        next(error);
    })
};
exports.getcart=(req,res,next)=>{
    req.user.populate('cart.items.productid')
    .then((user)=>{
        const Products=user.cart.items;
        res.render('shop/cart',{
        DocTitle:"Your Cart",
        cartproducts: Products,
        path: "/cart",
      });
        
    })
    .catch(err=>{
        const error = new Error(err);
        error.httpStatusCode =500;
        next(error);
    });

};
exports.postcart=(req,res,next)=>{
    const proid=req.body.productid;
    Product.findById(proid)
    .then(product=>{
        return req.user.addtocart(product);
    })
    .then(result=>{
        console.log(result);
        res.redirect('/cart');
    })
    .catch(err=>{
        const error = new Error(err);
        error.httpStatusCode =500;
        next(error);
    });

    // let newquantity=1;
    // let fetchedcart;
    // req.user.getCart()
    // .then(cart=>{
    //     fetchedcart=cart;
    //     return cart.getProducts({where:{id :proid}});
    // })
    // .then(products=>{
    //     let product;
    //     if(products.length>0) product=products[0];
    //     if(product){
    //         const oldquant=product.cartitem.quantity;
    //         newquantity=oldquant+1;
    //         return product;
    //     }
    //     return Product.findByPk(proid);
    // })
    // .then(product=>{
    //     return fetchedcart.addProduct(product,{through:{quantity:newquantity}});
    // })
    // .then(()=>{
    //     res.redirect('/cart');
    // })
    // .catch(err=>{
    //     console.log(err);
    // });
    
    // // Product.findbyid(proid,(product)=>{
    // //     Cart.addProduct(proid,product.price);
    // // });
    // // res.redirect('/cart');

};
exports.postcartdeleteproduct=(req,res,next)=>{
    const proid= req.body.productid;
    req.user.deletefromcart(proid)
    .then(result=>{
        res.redirect('/cart');
    })
    .catch(err=>{
        const error = new Error(err);
        error.httpStatusCode =500;
        next(error);
    });
    // Product.findbyid(proid,(product)=>{
    //     if(!product) return res.redirect('/');
    //     Cart.deleteproduct(proid,product.price);
    //     res.redirect('/cart');
    // })
}
exports.getcheckout=(req,res,next)=>{
    res.render('shop/checkout',{
        path:'/checkout',
        DocTitle:'Checkout'
    });
};

exports.postorders=(req,res,next)=>{
    req.user.populate('cart.items.productid')
    .then((user)=>{
        const products=user.cart.items.map(i=>{
            return {quantity:i.quantity,product:{...i.productid._doc}};
        })
        const order=new Order({
        user:{
            email:req.user.email,
            userid:req.user
        },
        products:products
    })
    return order.save();
    })
    .then(()=>{
        return req.user.clearcart();
    })
    .then(()=>{
        res.redirect('/orders');
    })
    .catch(err=>{
        const error = new Error(err);
        error.httpStatusCode =500;
        next(error);
    })
}
exports.getorders=(req,res,next)=>{
    Order.find({'user.userid':req.user._id})
    .then(orders=>{
        res.render('shop/orders',{
        path:'/orders',
        DocTitle:'orders',
        orders: orders,
        isauthenticated:req.session.isloggedin
       })
    })
    .catch(err=>{
        const error = new Error(err);
        error.httpStatusCode =500;
        next(error);
    })
};