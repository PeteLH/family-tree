// node seal.mjs <treeDir> <siteDir> : encrypts the tree with the public key in siteDir/key.json
import fs from'fs';import c from'crypto';import z from'zlib';
const[,,T,D]=process.argv,K=JSON.parse(fs.readFileSync(D+'/key.json'));let h=fs.readFileSync(T+'/index.html','utf8');
const img={};for(const f of fs.readdirSync(T+'/img'))img[f.replace('.jpg','')]='data:image/jpeg;base64,'+fs.readFileSync(T+'/img/'+f).toString('base64');
const a="i.src='img/'+f+'.jpg'";if(h.split(a).length!==2)throw'img hook';h=h.replace(a,'i.src=IMG[f]');const n=h.indexOf('<script>');h=h.slice(0,n)+'<script>const IMG='+JSON.stringify(img)+'</script>\n'+h.slice(n);
h=h.replace(/'img\/'\+(\w+(?:\[\d\])?)\+'\.jpg'/g,'IMG[$1]');if(/["'(]img\//.test(h))throw'img left';
const aes=c.randomBytes(32),iv=c.randomBytes(12),e=c.createCipheriv('aes-256-gcm',aes,iv),b=Buffer.concat([e.update(z.gzipSync(h)),e.final(),e.getAuthTag()]);
const w=c.publicEncrypt({key:c.createPublicKey({key:Buffer.from(K.p,'base64'),format:'der',type:'spki'}),padding:c.constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},aes);
fs.writeFileSync(D+'/data.bin',Buffer.concat([Buffer.from([w.length>>8,w.length&255]),w,iv,b]));console.log('sealed',fs.statSync(D+'/data.bin').size)
