const User = require('../models/user');
const crypto=require('crypto');
const bcrypt = require('bcryptjs');
const nodemailer=require('nodemailer');
const {validationResult}=require('express-validator');
const sendgridtransport= require('nodemailer-sendgrid-transport');
const { buffer } = require('stream/consumers');
const transporter= nodemailer.createTransport(sendgridtransport({
    auth:{
        api_key:process.env.SENDGRID_API_KEY
    }
}));
exports.getlogin=(req,res,next)=>{
    let message =req.flash('error');
    if(message.length>0){
        message=message[0];
    }
    else message=null;
    res.render('auth/login',{
        DocTitle:'Login',
        path:'/login',
        errormessage:message
    })
}
exports.postlogin=(req,res,next)=>{
    const email=req.body.email;
    const password=req.body.password;
    const error= validationResult(req);
    if(!error.isEmpty()){
            return res.status(422).render('auth/login',{
                DocTitle:'Login',
                path:'/login',
                errormessage:error.array()[0].msg
            })
    }
    User.findOne({email:email})
        .then((user) => {
            if(!user){
                req.flash('error','Invalid user or incorrect password');
                return res.redirect('/login');
            }
            return bcrypt.compare(password,user.password)
            .then(domatch=>{
                if(domatch){
                    req.session.isloggedin = true;
                    req.session.userid = user._id.toString();
                    return req.session.save((err)=>{
                        if(err) console.log(err);
                        res.redirect('/');
                        })
                }
                req.flash('error','Invalid user or incorrect password');
                return res.redirect('/login');
            })
        })
        .catch((err) => console.log(err));
}
exports.getsignup=(req,res,next)=>{
    let message =req.flash('error');
    if(message.length>0){
        message=message[0];
    }
    else message=null;
    res.render('auth/signup',{
        DocTitle:'Signup',
        path:'/signup',
        errormessage:message,
        old_input:{email:'',password:'',confirmpassword:''}
    })
}
exports.postsignup=(req,res,next)=>{
    const email= req.body.email;
    const password=req.body.password;
    const confirmpassword=req.body.confirmpassword;
    const error = validationResult(req);
    if(!error.isEmpty()){
        return res.status(422).render('auth/signup',{
        DocTitle:'Signup',
        path:'/signup',
        errormessage:error.array()[0].msg,
        old_input:{email:email,password:password,confirmpassword:req.body.confirmpassword}
        })
    }
    bcrypt.hash(password,12)
        .then(hashedpassword=>{
        const user = new User({
            email:email,
            password:hashedpassword,
            cart:{items:[]}
        });
        return user.save();

    })
    .then(()=>{
        res.redirect('/login');
        return transporter.sendMail({
            to:email,
            from:process.env.SENDGRID_FROM_EMAIL,
            subject:'Signup succeded',
            html:'<h1>you have successfully signedup</h1>'
        });
    })
    .catch(err=>{
        console.log(err);
    })
}

exports.postlogout=(req,res,next)=>{
    req.session.destroy(err=>{
        if(err) console.log(err);
        res.redirect('/');
    });
}

exports.getreset=(req,res,next)=>{
    let message =req.flash('error');
    if(message.length>0){
        message=message[0];
    }
    else message=null;
    res.render('auth/reset',{
        path:'/reset',
        DocTitle:'Reset',
        errormessage:message
    });
};
exports.postreset=(req,res,next)=>{
    crypto.randomBytes(32,(err,buffer)=>{
        if(err){
            console.log(err);
            return res.redirect('/reset');
        }
        const token = buffer.toString('hex');
        User.findOne({email:req.body.email})
        .then(user=>{
            if(!user){
                req.flash('error','No such user exist');
                return res.redirect('/reset');
            }
            user.resettoken=token;
            user.resettokenexpire=Date.now() + 3600000;
            return user.save();
        })
        .then(()=>{
            res.redirect('/');
            transporter.sendMail({
                to:req.body.email,
                from:process.env.SENDGRID_FROM_EMAIL,
                subject:'Password Reset',
                html:`<p>you have requested a password reset.</p>
                <p>click this link to rest the password:<a href="http://localhost:3000/reset/${token}">link</a></p>`
            });
        })
        .catch(err=>console.log(err));
    })
}
exports.getnewpassword=(req,res,next)=>{
    const token =req.params.token;
    User.findOne({resettoken:token,resettokenexpire:{$gt:Date.now()}})
    .then(user=>{
        let message =req.flash('error');
        if(message.length>0){
            message=message[0];
        }
        else message=null;
        res.render('auth/new-password',{
            path:'/newpassword',
            DocTitle:'New Passwod',
            errormessage:message,
            userid:user._id.toString(),
            passwordtoken:token
        })
    })
    .catch(err=>console.log(err));

};
exports.postnewpassword=(req,res,next)=>{
    const newpassword= req.body.password;
    const userid= req.body.userid;
    const token=req.body.passwordtoken;
    let resetuser;
    User.findOne({resettoken:token,resettokenexpire:{$gt:Date.now()},_id:userid})
    .then(user=>{
        resetuser=user;
        return bcrypt.hash(newpassword,12)
    })
    .then(hashedpassword=>{
        resetuser.password=hashedpassword;
        resetuser.resettoken=undefined;
        resetuser.resettokenexpire=undefined;
        return resetuser.save();

    })
    .then(()=>{
        res.redirect('/login');
    })
    .catch(err=>{
        console.log(err);
    })

}