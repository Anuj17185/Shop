const mongoose=require('mongoose');
const schema= mongoose.Schema;

const orderschema=new schema({
    products:[ 
        {
            product:{type:Object,required:true},
            quantity:{type:Number,required:true}
        }       
    ],

    user:{
        email:{
            type:String,
            required:true
        },
        userid:{
            type:schema.Types.ObjectId,
            required:true,
            ref:'User'
        }
    }
});
module.exports=mongoose.model('Order',orderschema);











// const {Sequelize}= require('sequelize');
// const sequelize = require('../util/database');

// const Order = sequelize.define('order',{
//     id:{
//         type: Sequelize.INTEGER,
//         autoIncrement:true,
//         primaryKey:true,
//         allowNull:false
//     }
// });
// module.exports = Order;
