// Node >=18: node tests/regression.cjs
const fs=require('node:fs'), assert=require('node:assert/strict'), path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=html.split('<script>')[1].split('</script>')[0];
new Function(js);
const {estimate,summarizeWindows}=new Function(js.slice(js.indexOf('function estimate('),js.indexOf('function updatePitch('))+';return {estimate,summarizeWindows}')();
let count=0;
function check(label,fn){fn();console.log('PASS '+label);count++}
for(const rate of [44100,48000]){
 for(const f of [65,70,110,220,440,880,1100,1200]){
  check(rate+' Hz sample rate, '+f+' Hz tone',()=>{const v=estimate(Float32Array.from({length:4096},(_,i)=>.3*Math.sin(2*Math.PI*f*i/rate)),rate);assert.ok(v!==null);assert.ok(Math.abs(1200*Math.log2(v/f))<5)});
 }
 check(rate+' silence',()=>assert.equal(estimate(new Float32Array(4096),rate),null));
 check(rate+' quiet tone rejected',()=>assert.equal(estimate(Float32Array.from({length:4096},(_,i)=>.001*Math.sin(2*Math.PI*440*i/rate)),rate),null));
}
const cases=[
 [[0,5,-5,11,-10],8,2,10,3000,{frames:5,coverage:'62.5',within:'80.0',durationSeconds:'3.00'}],
 [[],0,4,5,0,{frames:0,coverage:null,within:null,durationSeconds:'0.00'}],
 [[0,5,-5,10],4,0,5,1000,{coverage:'100.0',within:'75.0'}],
 [[25,-25,26],3,0,25,1000,{coverage:'100.0',within:'66.7'}]];
for(const [i,[v,n,x,t,d,exp]] of cases.entries())check('metrics '+i,()=>{const got=summarizeWindows(v,n,x,t,d);for(const [k,val] of Object.entries(exp))assert.equal(got[k],val)});
console.log(count+' checks passed. Synthetic unit tests only; no real microphone or browser certification.');
