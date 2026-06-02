exports.get404page=(req, res, next) => {
    res.status(404).render('404',{
        DocTitle:'ERROR',
        path:'/404',
        isauthenticated:req.isloggedin
    });
};

exports.get500page=(req, res, next) => {
    res.status(500).render('500',{
        DocTitle:'ERROR',
        path:'/500',
        isauthenticated:req.isloggedin
    });
};