const express = require('express')
const docsRouter = express.Router()

// Documentation Routes
docsRouter.get('/docs/xss', (req, res) => {
    res.redirect('/docs/xss.html');
});

docsRouter.get('/docs/csrf', (req, res) => {
    res.redirect('/docs/csrf.html');
});

docsRouter.get('/docs/nosql', (req, res) => {
    res.redirect('/docs/nosql.html');
});

docsRouter.get('/docs/idor', (req, res) => {
    res.redirect('/docs/idor.html');
});

docsRouter.get('/docs/admin', (req, res) => {
    res.redirect('/docs/admin.html');
});


module.exports = docsRouter;
