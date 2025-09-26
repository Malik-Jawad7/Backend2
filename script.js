const express = require('express');
const app = express();

app.use(express.static('./public'));
app.set('view engine', 'ejs'); // tell Express to use EJS

app.get('/', (req, res) => {
  res.render('index', { age: 12 }); // loads views/index.ejs
});

app.get('/error', (req, res, next) => {
  throw Error('Something went wrong!');
});

app.get('/contact', (req, res) => {
  res.render('contact', { name: 'khalid' }); // loads views/contact.ejs
});

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  res.status(500);
  res.render('error', { error: err });
}

app.use(errorHandler); // yahan use karna zaroori hai

app.listen(3000, () => {
  console.log('Example app listening on port 3000!');
});
