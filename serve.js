const http = require('http');
const fs = require('fs');
const path = require('path');
const build = path.join(__dirname, 'build');
const mime = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.map':'application/json' };
const s = http.createServer((req, res) => {
  let f = req.url === '/' ? '/index.html' : req.url;
  const fp = path.join(build, f);
  const ext = path.extname(f);
  fs.readFile(fp, (e, d) => {
    if (e) {
      fs.readFile(path.join(build, 'index.html'), (e2, d2) => {
        if (e2) { res.writeHead(500); res.end(); return; }
        res.writeHead(200, {'Content-Type':'text/html'}); res.end(d2);
      });
    } else {
      res.writeHead(200, {'Content-Type': mime[ext] || 'application/octet-stream'});
      res.end(d);
    }
  });
});
s.listen(3000, () => console.log('Serving on http://localhost:3000'));
