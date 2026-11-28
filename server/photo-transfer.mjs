import {randomBytes} from 'node:crypto';
import QRCode from 'qrcode';

const lifetime=5*60*1000;
const maxSize=2*1024*1024;
const token=()=>randomBytes(24).toString('hex');

export function photoTransfer({origin,raw,json,error,limit}) {
  const uploads=new Map();
  const downloads=new Map();
  function remove(pair) {
    uploads.delete(pair.upload);
    downloads.delete(pair.download);
  }
  setInterval(()=>{
    for(const pair of downloads.values()) if(pair.expires<=Date.now()) remove(pair);
  },15000).unref();

  return async function transfer(req,res,path) {
    if(req.method!=='GET'&&req.headers.origin!==origin) throw error(403,'Open the Afterform photo page.');
    if(path==='/api/photo-transfer/new'&&req.method==='POST') {
      limit('photo:'+req.socket.remoteAddress,20);
      if(downloads.size>=32) throw error(503,'Photo transfer is busy. Try again shortly.');
      const pair={upload:token(),download:token(),expires:Date.now()+lifetime};
      const url=origin+'/phone-photo.html#'+pair.upload;
      const qr=await QRCode.toString(url,{type:'svg',errorCorrectionLevel:'M',margin:4});
      if(downloads.size>=32) throw error(503,'Photo transfer is busy. Try again shortly.');
      uploads.set(pair.upload,pair);
      downloads.set(pair.download,pair);
      return json(res,200,{url,qr,download:pair.download,expires:pair.expires});
    }
    const key=req.headers['x-photo-transfer'];
    if(typeof key!=='string'||!/^[a-f0-9]{48}$/.test(key)) throw error(404,'Photo transfer is unavailable.');
    const sending=path==='/api/photo-transfer/upload'&&req.method==='POST';
    const reading=path==='/api/photo-transfer/photo'&&req.method==='GET';
    const cancelling=path==='/api/photo-transfer/photo'&&req.method==='DELETE';
    if(!sending&&!reading&&!cancelling) throw error(404,'Page unavailable.');
    const pair=(sending?uploads:downloads).get(key);
    if(!pair||pair.expires<=Date.now()) {
      if(pair) remove(pair);
      throw error(410,'This transfer has expired. Generate a new QR code on the laptop.');
    }
    if(cancelling) {
      remove(pair);
      return json(res,200,{ok:true});
    }
    if(reading) {
      if(!pair.photo) {
        res.writeHead(204,{'Cache-Control':'no-store'});
        return res.end();
      }
      const photo=pair.photo;
      remove(pair);
      res.writeHead(200,{'Content-Type':'image/jpeg','Content-Length':photo.length,'Cache-Control':'no-store'});
      return res.end(photo);
    }
    if(pair.photo||pair.uploading) throw error(409,'A photo has already been sent or is uploading.');
    if(req.headers['content-type']!=='image/jpeg') throw error(415,'Choose a photo to send.');
    pair.uploading=true;
    try {
      const photo=await raw(req,maxSize);
      if(uploads.get(key)!==pair||pair.expires<=Date.now()) throw error(410,'This transfer has expired.');
      if(photo.length<4||photo[0]!==255||photo[1]!==216||photo.at(-2)!==255||photo.at(-1)!==217) throw error(400,'This image could not be opened.');
      pair.photo=photo;
      return json(res,200,{ok:true});
    } finally {
      pair.uploading=false;
    }
  };
}
