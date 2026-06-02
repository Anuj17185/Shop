require('dotenv').config();
const path = require('path');
// const mongoConnect = require('./util/database').mongoConnect;
const express = require('express');
const bodyParser = require('body-parser');
const errorcontroller = require('./controller/error');
const session = require('express-session');
const app = express();
const mongoose =  require('mongoose');
const isauth=require('./middleware/auth');
const User = require('./models/user');
const csrf = require('csurf');
const multer =  require('multer');
const flash =require('connect-flash');
const mongodbstore= require('connect-mongodb-session')(session);

const store = new mongodbstore({
    uri:process.env.MONGODB_URI,
    collection:'sessions'
});
const csrfprotection = csrf();

const filestorage=multer.diskStorage({
    destination:(req,file,cb)=>{
        cb(null,'images');
    },
    filename:(req,file,cb)=>{
        cb(null,Date.now()+'-'+file.originalname);
    }
});
const filefilter=(req,file,cb)=>{
    if(file.mimetype==='image/png'||file.mimetype==='image/jpg'||file.mimetype==='image/jpfg'){
        cb(null,true);
    }
    else cb(null,false);
}

app.set('view engine', 'ejs');
app.set('views', 'views');

const adminRoutes = require('./routes/admin');
const shopRoutes = require('./routes/shop');
const authRoutes = require('./routes/auth');


app.use(bodyParser.urlencoded({extended: false}));
app.use(multer({fileFilter:filefilter , storage:filestorage}).single('image'));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/images',express.static(path.join(__dirname, 'images')));
app.use(session({
    secret:process.env.SESSION_SECRET,
    resave:false,
    saveUninitialized:false,
    store:store
}))
app.use(csrfprotection);
app.use(flash());
app.use((req,res,next)=>{
    res.locals.isauthenticated=req.session.isloggedin;
    res.locals.csrftoken=req.csrfToken();
    next();
})

app.use((req,res,next)=>{
    if(!req.session.userid){
        return next();
    }
    User.findById(req.session.userid)
    .then((user)=>{
        // req.user= new User(user.name,user.email,user.cart,user._id);
        if(!user) return next;
        req.user= user;
        next();
    })
    .catch((err=>{
        next(new Error(err));
    }))
    // next();
})

app.use(authRoutes);
app.use('/admin',isauth, adminRoutes);
app.use(isauth,shopRoutes);

app.get('/500',errorcontroller.get500page);
app.use(errorcontroller.get404page);

app.use((error,req,res,next)=>{
    console.log(error);
        res.status(500).render('500', {
        DocTitle: 'Error!',
        path: '/500',
        isAuthenticated: req.session.isLoggedIn,
    });
})

// mongoConnect(()=>{
//     app.listen(3000);
// })
mongoose.connect(process.env.MONGODB_URI)
.then(result=>{
    app.listen(3000);
})
.catch(err=>{
    console.log(err);
})