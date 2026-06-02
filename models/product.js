// const getdb =require('../util/database').getdb;
// const monogodb = require('mongodb');
const mongoose=require('mongoose');
const schema = mongoose.Schema;
const productschema =  new schema({
    title:{
        type:String,
        required:true
    },
    price:{
        type:Number,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    imageUrl:{
        type:String,
        required:true
    },
    userid:{
        type:schema.Types.ObjectId,
        ref:'User',
        required:true
    }
});
module.exports = mongoose.model('Product',productschema);
// class Product{
//     constructor(title,price,description,imageUrl,id,userid){
//         this.title =title;
//         this.price = price;
//         this.description=description;
//         this.imageUrl=imageUrl;
//         this._id = id? new monogodb.ObjectId(id):null;
//         this.userid = userid;
//     }
//     save(){
//         const db= getdb();
//         let dbop;
//         if(this._id){
//             dbop = db.collection('products').updateOne({_id:this._id},{$set:this});
//         }
//         else dbop = db.collection('products').insertOne(this);
//         return dbop
//         .then(result=>{
//             console.log(result);
//         })
//         .catch(err=>{
//             console.log(err);
//         });
//     }
//     static fetchall(){
//         const db = getdb();
//         return db.collection('products').find().toArray()
//         .then(products=>{
//             console.log(products);
//             return products;
//         })
//         .catch(err=>{
//             console.log(err);
//         })
//     }
//     static findbyid(proid){
//         const db =getdb();
//         return db.collection('products').find({_id: new monogodb.ObjectId(proid)}).next()
//         .then(product=>{
//             console.log(product);
//             return product;
//         })
//         .catch(err=>{
//             console.log(err);
//         });
//     }
//     static deletebyid(proid){
//         const db = getdb();
//         return db.collection('products').deleteOne({_id:new monogodb.ObjectId(proid)})
//         .then(product=>{
//             console.log("deleted");
//         })
//         .catch(err=>{
//             console.log(err);
//         });
//     }
// }
// module.exports= Product;
