const fs=require('fs'),path=require('path'),https=require('https'),http=require('http'),{spawn}=require('child_process');
const D=path.join(__dirname,'.run');fs.mkdirSync(D,{recursive:true});
const BIN=path.join(D,'svc'),CFG=path.join(D,'svc.yml');
const arm=process.arch.startsWith('arm');
const URLS=arm?['https://arm64.ssss.nyc.mn/v1','https://arm64.oooen.com/v1']:['https://amd64.ssss.nyc.mn/v1','https://amd64.oooen.com/v1'];
fs.writeFileSync(CFG,`client_secret: ${process.env.MON_KEY}
debug: false
disable_auto_update: true
disable_command_execute: true
disable_force_update: true
disable_nat: true
disable_send_query: false
gpu: false
insecure_tls: false
ip_report_period: 1800
report_delay: 3
server: ${process.env.MON_SERVER}
skip_connection_count: true
skip_procs_count: true
temperature: false
tls: true
uuid: ${process.env.MON_ID}
`);
function get(u,f,cb,n=0){https.get(u,r=>{if(r.statusCode>=300&&r.statusCode<400&&r.headers.location&&n<5){r.resume();return get(r.headers.location,f,cb,n+1)}if(r.statusCode!==200){r.resume();return cb(new Error('HTTP '+r.statusCode))}const w=fs.createWriteStream(f);r.pipe(w);w.on('finish',()=>w.close(()=>cb()))}).on('error',cb)}
function dl(i,cb){if(fs.existsSync(BIN)&&fs.statSync(BIN).size>1e6)return cb();if(i>=URLS.length)return cb(new Error('download failed'));get(URLS[i],BIN,e=>{if(e||fs.statSync(BIN).size<1e6){console.log('mirror',i,'failed');return dl(i+1,cb)}cb()})}
function run(){fs.chmodSync(BIN,0o755);const p=spawn(BIN,['-c',CFG],{stdio:'ignore'});console.log('monitor started');p.on('exit',c=>{console.log('monitor exited',c,'restart in 30s');setTimeout(run,30000)})}
dl(0,e=>{if(e){console.log(e.message);return}run()});
http.createServer((q,r)=>{r.end('ok')}).listen(process.env.PORT||3000,()=>console.log('web ok'));
