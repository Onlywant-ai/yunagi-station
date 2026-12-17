import {launch,frame} from './browser.mjs';
const [w='1440',h='810',...nums]=process.argv.slice(2);
const {page,browser,errors}=await launch(+w,+h);
try{
  for(const n of nums.length?nums:['0','1','2','3']){
    const [id,t,opts]=n.split('/');
    const opt=opts?JSON.parse(Buffer.from(opts,'base64url').toString()):{};
    await frame(page,'.work/s'+id+'.png',+id,t?+t:(id==='3'?10.2:0),opt);
  }
  if(errors.length)throw Error(errors.join('\n'));
}finally{await browser.close()}
