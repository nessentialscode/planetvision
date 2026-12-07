const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs/promises');
const nodemailer = require('nodemailer');

const publicDir = path.join(__dirname, 'public');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp'};
const env = process.env;
const mail = env.SMTP_HOST && env.SALES_EMAIL && env.MAIL_FROM && nodemailer.createTransport({
  host: env.SMTP_HOST, port: Number(env.SMTP_PORT || 587),
  secure: env.SMTP_PORT === '465', requireTLS: env.SMTP_PORT !== '465' && env.SMTP_REQUIRE_TLS !== 'false',
  auth: env.SMTP_USER ? {user:env.SMTP_USER,pass:env.SMTP_PASSWORD} : undefined,
  connectionTimeout:10000, socketTimeout:15000
});
const attempts = new Map();
setInterval(()=>{for(const [key,bucket] of attempts) if(bucket.until<=Date.now()) attempts.delete(key);},60000).unref();
async function inquiry(req,res){
  if(req.headers['content-type']?.split(';')[0] !== 'application/json') return res.writeHead(415).end();
  const chunks=[];let size=0;
  for await(const chunk of req){size+=chunk.length;if(size>4096)return res.writeHead(413).end();chunks.push(chunk);}
  let fields;
  try{fields=JSON.parse(Buffer.concat(chunks).toString());}catch{return res.writeHead(400).end();}
  const valid=(key,max)=>typeof fields?.[key]==='string' && fields[key].trim() && fields[key].length<=max && !/[\r\n]/.test(fields[key]);
  if(!valid('name',100)||!valid('email',254)||!valid('time',160)||!/^\S+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return res.writeHead(422).end();
  if(!mail)return res.writeHead(503).end();
  const ip=req.socket.remoteAddress, now=Date.now();
  let bucket=attempts.get(ip);
  if(!bucket||bucket.until<=now){bucket={count:0,until:now+600000};attempts.set(ip,bucket);}
  if(bucket.count>=5)return res.writeHead(429).end();
  bucket.count++;
  const sent=await mail.sendMail({from:env.MAIL_FROM,to:env.SALES_EMAIL,replyTo:{address:fields.email,name:fields.name},subject:'VISIONPLANET private viewing inquiry',text:['Name: '+fields.name,'Email: '+fields.email,'Preferred time: '+fields.time].join('\n')});
  res.writeHead(sent.accepted.length?204:502).end();
}
http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    if(req.method==='POST' && url.pathname==='/api/viewing')return await inquiry(req,res);
    if(req.method!=='GET' && req.method!=='HEAD')return res.writeHead(405).end();
    const file=url.pathname==='/'?'index.html':url.pathname.slice(1);
    if(!/^(?:assets\/[a-z-]+\.webp|index\.html|style\.css|tour\.js)$/.test(file))return res.writeHead(404).end();
    const data=await fs.readFile(path.join(publicDir,file));
    res.writeHead(200,{'Content-Type':types[path.extname(file)],'X-Content-Type-Options':'nosniff'}).end(req.method==='HEAD'?undefined:data);
  }catch(error){res.writeHead(error.code==='ENOENT'?404:502).end();}
}).listen(Number(env.PORT||3000),env.HOST||'127.0.0.1',()=>console.log('VISIONPLANET listening on port '+(env.PORT||3000)));
