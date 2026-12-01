const fs=require('fs'),vm=require('vm');
const [lang,lv]=process.argv.slice(2);const dir=`data/${lang}/${lv}/`;
const KEYS='title,goals,sit,dlg,phr,voc,gr,psg,pq,lis,dict,sit2,gap,ord,tf,tr,wr'.split(',');
const ctx={};ctx.window=ctx;vm.createContext(ctx);
const run=f=>vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const err=[];
try{run('data/languages.js');const L=ctx.LANGS_REG[lang];
 if(!L)err.push('languages.js: chưa có ngôn ngữ '+lang);
 else if(!L.ready.includes(lv.toUpperCase()))err.push('languages.js: "ready" của '+lang+' chưa có '+lv.toUpperCase());
}catch(e){err.push('languages.js lỗi: '+e.message)}
try{run(dir+'curriculum.js')}catch(e){err.push('curriculum.js lỗi: '+e.message)}
const c=(ctx.CURRS||{})[lang+'/'+lv.toUpperCase()];
if(!c)err.push('curriculum.js: khóa phải đúng dạng CURRS[\''+lang+'/'+lv.toUpperCase()+'\']');
else{
 const disk=fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&f!=='curriculum.js').map(f=>f.slice(0,-3));
 const inT=c.t.flatMap(t=>t.l.map(l=>l[0]));
 disk.filter(x=>!c.files.includes(x)).forEach(x=>err.push('File có trên đĩa nhưng THIẾU trong "files": '+x));
 c.files.filter(x=>!disk.includes(x)).forEach(x=>err.push('Có trong "files" nhưng KHÔNG có file: '+x));
 c.files.filter(x=>!inT.includes(x)).forEach(x=>err.push('Bài chưa được xếp vào "t": '+x));
 c.files.forEach(f=>{try{run(dir+f+'.js')}catch(e){err.push(f+': lỗi cú pháp')}
  const L=(ctx.LESSONS||{})[f];
  if(!L)err.push(f+': khóa LESSONS không trùng tên file');
  else{const m=KEYS.filter(k=>!(k in L));if(m.length)err.push(f+': thiếu trường '+m.join(','))}});
 console.log('Bài trong "files":',c.files.length,'| xếp trong "t":',inT.length);
}
console.log(err.length?'LỖI:\n- '+err.join('\n- '):'ĐẠT: mục lục và bài học khớp nhau.');
process.exit(err.length?1:0);
