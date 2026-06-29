var express = require('express');
var app = express();
var bodyParser = require('body-parser');
const encodeUrl = require('@cutehttp/encode-url');
const cors = require('cors');
const http = require('http');
const path = require('path');
var port = process.env.PORT || 7645;

var authRoute = require('./routes/auth');
var dashboardRoute = require('./routes/dashboard');
var stubsRoute = require('./routes/stubs');
var kybRoute = require('./routes/kyb');
var campaignsRoute = require('./routes/campaigns');
var nftsRoute = require('./routes/nfts');
var leadsRoute = require('./routes/leads');
const { uploadDir } = require('./lib/uploads');


app.use(bodyParser.json());
app.use(bodyParser.urlencoded({
    extended: true
}));
app.use(express.static(path.join(__dirname,"../build/")));
app.use('/uploads', express.static(uploadDir));

app.use(cors());

// Mock endpoint for campaign slug validation
app.get('/campaigns/slugCheck', (req, res) => {
  const { slug } = req.query;
  console.log(`Campaign slug check request: ${slug}`);
  
  // For testing: simulate that slug is always available
  return res.status(200).json({ 
    available: true,
    slug: slug 
  });
});

app.use(authRoute);
app.use(campaignsRoute);
app.use(nftsRoute);
app.use(leadsRoute);
app.use('/dashboard', dashboardRoute);
app.use(stubsRoute);
app.use(kybRoute);

const server = http.createServer(app);

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `Port ${port} is already in use. Stop the other process (Windows: netstat -ano | findstr :${port}, then taskkill /PID <pid> /F) or set PORT to another value.`
    );
    process.exit(1);
  }
  throw err;
});

server.listen(port, function () {
  console.log('app listening on port: ' + port);
});

module.exports = app;