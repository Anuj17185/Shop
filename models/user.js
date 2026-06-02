// const mongodb = require('mongodb');
// const getdb =require('../util/database').getdb;
const mongoose= require('mongoose');
const schema=mongoose.Schema;
const userschema = new schema({
    email:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true
    },
    resettoken:String,
    resettokenexpire:Date,
    cart:{
        items:[{
            productid:{
                type:schema.Types.ObjectId,
                ref:'Product',
                required:true
            },
            quantity:{
                type:Number,
                required:true
            }
        }]
    }
});
userschema.methods.addtocart=function(product){
        const cartproductsindex= this.cart.items.findIndex(cp=>{
            return cp.productid.toString() === product._id.toString();
        });
        let newquantity=1;
        const updatedcartitems=[...this.cart.items];

        if(cartproductsindex>=0){
            newquantity= this.cart.items[cartproductsindex].quantity+1;
            updatedcartitems[cartproductsindex].quantity = newquantity;
        }
        else{
            updatedcartitems.push({productid: product._id,quantity:newquantity});
        }
        const updatedcart={items:updatedcartitems};
        this.cart=updatedcart;
        return this.save();
    
}
userschema.methods.deletefromcart=function(proid){
    const updatedcartitems =this.cart.items.filter(item=>{
    return proid.toString() !== item.productid.toString();
    });
    this.cart.items=updatedcartitems;
    return this.save();
}
userschema.methods.clearcart=function(){
    this.cast={item:[]};
    return this.save();
}
module.exports=mongoose.model('User',userschema);



// class User{
//     constructor(name,email,cart,id){
//         this.name = name;
//         this.email=email;
//         this.cart= cart;
//         this._id = id;
//     }
    
//     save(){
//         const db = getdb();
//         return db.collection('users').insertOne(this);
//     }
//     addtocart(product){
//         const cartproductsindex= this.cart.items.findIndex(cp=>{
//             return cp.productid.toString() === product._id.toString();
//         });
//         let newquantity=1;
//         const updatedcartitems=[...this.cart.items];

//         if(cartproductsindex>=0){
//             newquantity= this.cart.items[cartproductsindex].quantity+1;
//             updatedcartitems[cartproductsindex].quantity = newquantity;
//         }
//         else{
//             updatedcartitems.push({productid: new mongodb.ObjectId(product._id),quantity:newquantity});
//         }
//         const updatedcart={items:updatedcartitems};
//         const db = getdb();
//         return db.collection('users').updateOne({_id:new mongodb.ObjectId(this._id)},
//         {$set:{cart:updatedcart}});
//     }
//     deletefromcart(proid){
//         const updatedcartitems =this.cart.items.filter(item=>{
//             return proid.toString() !== item.productid.toString();
//         });
//         const db = getdb();
//         return db.collection('users').updateOne({_id:new mongodb.ObjectId(this._id)},
//         {$set:{cart:{items:updatedcartitems}}});
//     }
//     getCart(){
//         const db =getdb();
//         const productids=this.cart.items.map(i=>{
//             return i.productid;
//         });
//         return db.collection('products').find({_id:{$in:productids}}).toArray()
//         .then(products=>{
//             return products.map(p=>{
//                 return {...p,quantity:this.cart.items.find(i=>{
//                     return i.productid.toString() === p._id.toString();
//                 }).quantity
//             };
//             })
//         })

//     }
//     addorder(){
//         const db =getdb();
//         return this.getCart()
//         .then(products=>{
//             const order = {items:products,user:{
//                 _id:new mongodb.ObjectId(this._id),
//                 name:this.name
//                 }
//             };
//             return db.collection('orders').insertOne(order);
//         })
//         .then(result=>{
//             this.cart={items:[]};
//             return db.collection('users').updateOne({_id: new mongodb.ObjectId(this._id)},{
//                 $set:{cart:{items:[]}}
//             });
//         })
//     }
//     getOrders(){
//         const db= getdb();
//         return db.collection('orders').find({'user._id':new mongodb.ObjectId(this._id)}).toArray();

//     }


//     static findbyid(proid){
//         const db = getdb();
//         return db.collection('users').findOne({_id:new mongodb.ObjectId(proid)})
//         .then(user=>{
//             return user;
//         })
//         .catch(err=>{
//             console.log(err);
//         })
//     }
// }
// module.exports =User;