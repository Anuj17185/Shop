const Product = require('../models/product');
const mongodb = require('mongodb');
const deletefile =require('../util/file');
const {validationResult}=require('express-validator');
const Objectid = mongodb.ObjectId;
exports.getAddProduct= (req, res, next) => {
  res.render('admin/edit-product',
    {
      DocTitle:'Add',
      path:'/admin/add-products',
      editing:false,
      errormessage: null,
      hasError:false
  });
};

exports.postAddProduct=(req,res,next)=>{
  const title = req.body.title;
  const price= req.body.price;
  const image= req.file;
  const des= req.body.description;
  if(!image){
        return res.status(422).render('admin/edit-product',
      {
        DocTitle:'Add',
        path:'/admin/add-products', 
        editing:false,
        hasError:true,
        product:{
          title:title,
          price:price,
          description:des,
        },
        errormessage:'Attached file is not an image',
      });

  }
  const error= validationResult(req);
      if(!error.isEmpty()){
              return res.status(422).render('admin/edit-product',
                {
                  DocTitle:'Add',
                  path:'/admin/add-products', 
                  editing:false,
                  hasError:true,
                  product:{
                    title:title,
                    price:price,
                    description:des,
                    imageUrl:image
                  },
                  errormessage: error.array()[0].msg,
                });
      }
  const imageUrl=image.path;
  const product=new Product({
    title:title,
    price:price,
    description:des,
    imageUrl:imageUrl,
    userid:req.user
  });
  product.save()
  .then(result=>{
    console.log("Created Product");
    res.redirect('/admin/products')
  })
  .catch(err=>{
    // res.redirect('/500');
    // return res.status(500).render('admin/edit-product',
    // {
    //   DocTitle:'Add',
    //   path:'/admin/add-products', 
    //   editing:false,
    //   product:{
    //     title:title,
    //     price:price,
    //     description:des,
    //     imageUrl:image
    //   },
    //   errorMessage:'Database operation failed please try again'
    // });
    const error = new Error(err);
    error.httpStatusCode =500;
    next(error);
  });
};
exports.getproducts=(req,res,next)=>{
    Product.find({userid:req.user._id})
    .then(products=>{
        res.render('admin/products',{
          DocTitle:'Products',
          path:'/admin/products',
          prods:products,
          isauthenticated:req.session.isloggedin
        });
    })
    .catch(err=>{
      const error = new Error(err);
      error.httpStatusCode =500;
      next(error);
    });
};

exports.getEditProduct= (req, res, next) => {
  const editMode = req.query.edit;
  if(!editMode) {
    return res.redirect('/');
  }
  const proid = req.params.productid;
  Product.findById(proid)
  .then(product=>{
    if(!product) return res.redirect('/products');
    res.render('admin/edit-product',{
    DocTitle:'Edit Product',
    path:'/admin/products',
    editing: editMode,
    product:product,
    hasError:false,
    errormessage: null,
    });
  })
  .catch(err=>{
    // res.redirect('/500');
      const error = new Error(err);
      error.httpStatusCode =500;
      next(error);
  })
};
exports.postEditProduct=(req,res,next)=>{
  const proid=req.body.productid;
  const updatetitle = req.body.title;
  const updateprice= req.body.price;
  const image= req.file;
  const updatedes= req.body.description;
  // const product = new Product(updatetitle,updateprice,updatedes,updateimage);
    const error= validationResult(req);
      if(!error.isEmpty()){
              return res.status(422).render('admin/edit-product',
                {
                  DocTitle:'Add',
                  path:'/admin/add-products', 
                  editing:editMode,
                  hasError:true,
                  product:{
                    title:updatetitle,
                    price:updateprice,
                    description:updatedes,
                    _id:proid
                  },
                  errormessage: error.array()[0].msg,
                });
      }
  Product.findById(proid)
  .then(product=>{
    if(product.userid.toString() !== req.user._id.toString()) return redirect('/');
    product.title=updatetitle;
    product.price=updateprice;
    product.description=updatedes;
    if(image){
      filehelper.deletefile(product.imageUrl);
      product.imageUrl=image.path;
    }
    return product.save()
    .then(result=>{
    console.log("updated");
    res.redirect('/admin/products');
  })
  })
  .catch(err=>{
      const error = new Error(err);
      error.httpStatusCode =500;
      next(error);
  });
}
exports.deleteProduct=(req,res,next)=>{
  const proid= req.params.productid;
  Product.findById(proid)
  .then(product=>{
    if(!product){
      return next(new Error('Product not found'));
    }
    deletefile(product.imageUrl);
    return Product.deleteOne({_id:proid,userid:req.user._id});
  })
  .then(result=>{
    console.log("deleted");
    // res.redirect('/admin/products');
    res.status(200).json({message:'deleted'});
  })
  .catch(err=>{
      // const error = new Error(err);
      // error.httpStatusCode =500;
      // next(error);
      console.log(err);
      res.status(500).json({message:'failed'});
  });
}


