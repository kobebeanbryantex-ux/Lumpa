import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createReadStream,copyFileSync,existsSync,mkdirSync,openAsBlob,readFileSync,statSync,writeFileSync} from 'node:fs';
import {basename,join,resolve} from 'node:path';

const repository='kobebeanbryantex-ux/Lumpa',version='1.0.19',tag='v'+version;
const expectedHash='f67ce3c54c470695b5a77b28ba10a6e27e712aa4737f96c33b94ce707dce12c2';
const source=resolve('artifacts/Lumpa_1.0.19_好友侧栏与串门_免安装预览.exe');
const stage=resolve('artifacts/github-release-'+version),receiptPath=join(stage,'publication.json');
const exeName='Lumpa_'+version+'_windows_x64_portable.exe';
async function sha256(path){const hash=createHash('sha256');for await(const bytes of createReadStream(path))hash.update(bytes);return hash.digest('hex');}
if(await sha256(source)!==expectedHash)throw Error('The package does not match the verified 1.0.19 executable.');
mkdirSync(stage,{recursive:true});const executable=join(stage,exeName);
if(!existsSync(executable))copyFileSync(source,executable);
if(await sha256(executable)!==expectedHash)throw Error('Staged package checksum mismatch.');
const notes=`Lumpa ${version} · Windows 免安装试玩版

下载附件中的 ${exeName}，退出旧版后双击运行。双方请使用相同版本，并连接同一 Wi-Fi 或有线局域网。

本版包含：
- 好友私聊及文件选择上传，单文件最大 10 MB；接收方可选择保存位置。
- 屏幕右侧好友栏，靠近展开、移开收起，显示好友角色、在线状态和未读提醒。
- 点击门后，自己的角色走到门边、开门并进入；支持从屏幕当前位置走回门边。
- 空闲随机动作和走动，手动操作优先。
- 受邀后可返回自己的房间，保持好友连接。
- 保留原有宠物、科比篮球动作、噜噜/噜妹以及五款双人游戏。

使用：点击门添加附近好友，好友接受后可邀请到桌面。侧栏“消息”进入私聊，“文件”进入聊天后点击“传文件”。返回入口位于侧栏底部和自己的角色菜单。

已知范围：
- Windows 直接拖入文件尚未通过实测，本版请使用“传文件”按钮选择上传。
- 联机验证使用本机两个独立服务和隔离客户端；两台实体电脑仍需检查防火墙与 Wi-Fi 设备隔离。
- 免安装版需要 Microsoft WebView2 Runtime。尚未验证缺少 WebView2 的干净 Windows 系统。
- 此包为未签名的试玩版本，非正式商业发行版。

验证：81 项自动测试通过；本机双客户端与 Windows 桌面交互检查通过；原生文件上传、实际接收及下载字节核对通过。

本次只发布已验证的 Windows 程序与使用说明，未同步本地开发源码；GitHub 自动生成的 Source code 不代表此程序的最新构建源码。

SHA-256 (${exeName}): ${expectedHash}
`;
const guide=join(stage,'Lumpa_'+version+'_README_zh-CN.txt');writeFileSync(guide,notes,'utf8');
const files=[executable,guide];const sums=join(stage,'SHA256SUMS.txt');
const sumLines=await Promise.all(files.map(async file=>`${await sha256(file)}  ${basename(file)}`));writeFileSync(sums,sumLines.join('\n')+'\n','utf8');files.push(sums);
writeFileSync(join(stage,'RELEASE_NOTES.txt'),notes,'utf8');
if(process.argv.includes('--prepare')){console.log(JSON.stringify({stage,files:files.map(file=>({name:basename(file),bytes:statSync(file).size})),sha256:expectedHash}));process.exit(0);}

const checkout=existsSync(resolve('.git'))?resolve('.'):resolve('../github-source-upload');
let credential;try{const raw=execFileSync('git',['-C',checkout,'credential','fill'],{input:'protocol=https\nhost=github.com\npath='+repository+'.git\n\n',encoding:'utf8',env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'},windowsHide:true,stdio:['pipe','pipe','pipe']});credential=Object.fromEntries(raw.trim().split(/\r?\n/).map(line=>{const at=line.indexOf('=');return[line.slice(0,at),line.slice(at+1)];}));}catch{throw Error('GitHub repository authentication is unavailable.');}
if(!credential.password)throw Error('GitHub repository authentication is unavailable.');
const headers={Authorization:'Bearer '+credential.password,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'Lumpa-Release-Publisher'};
async function api(path,options={}){const response=await fetch('https://api.github.com/repos/'+repository+path,{...options,headers:{...headers,...options.headers}});if(response.status===404&&options.allow404)return null;if(!response.ok){let message='';try{message=(await response.json()).message||'';}catch{}throw Error(`GitHub ${options.method||'GET'} ${path}: ${response.status} ${message}`);}return response.status===204?null:response.json();}
const repo=await api('');if(!repo.permissions?.push)throw Error('No write permission for the target repository.');
const sourcePackage=await api('/contents/package.json?ref='+encodeURIComponent(repo.default_branch),{allow404:true});
let sourceVersion=null;try{sourceVersion=JSON.parse(Buffer.from(sourcePackage.content,'base64').toString('utf8')).version;}catch{}
if(sourceVersion&&Number(sourceVersion.split('.')[1])>0)console.log(JSON.stringify({repository,sourceVersion,packageVersion:version,sourceUpload:false}));
let release=await api('/releases/tags/'+tag,{allow404:true});
if(!release){release=await api('/releases',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tag_name:tag,target_commitish:repo.default_branch,name:`Lumpa ${version} · Windows 免安装试玩版`,body:notes,draft:true,prerelease:true})});}
console.log(JSON.stringify({release:release.html_url,draft:release.draft,id:release.id}));
const uploaded=[];
for(const file of files){
 const name=basename(file),size=statSync(file).size,digest='sha256:'+await sha256(file);
 const existing=(await api('/releases/'+release.id+'/assets')).find(asset=>asset.name===name);
 if(existing){if(existing.size!==size||existing.digest!==digest||existing.state!=='uploaded')throw Error('An existing release attachment differs; it was not overwritten: '+name);uploaded.push(existing);console.log(JSON.stringify({verifiedExisting:name,bytes:size}));continue;}
 const endpoint=new URL(release.upload_url.replace(/\{.*\}$/,''));if(endpoint.hostname!=='uploads.github.com')throw Error('Unexpected GitHub upload host.');endpoint.searchParams.set('name',name);
 const blob=await openAsBlob(file),reader=blob.stream().getReader();let sent=0,lastReport=0;
 const stream=new ReadableStream({async pull(controller){const part=await reader.read();if(part.done){controller.close();return;}sent+=part.value.byteLength;if(Date.now()-lastReport>12000||sent===size){console.log(JSON.stringify({upload:name,sent,total:size,percent:Math.round(sent/size*100)}));lastReport=Date.now();}controller.enqueue(part.value);},cancel(reason){return reader.cancel(reason);}});
 const response=await fetch(endpoint,{method:'POST',headers:{...headers,'Content-Type':name.endsWith('.exe')?'application/octet-stream':'text/plain; charset=utf-8','Content-Length':String(size)},body:stream,duplex:'half'});
 if(!response.ok)throw Error(`Asset upload failed: ${name}, HTTP ${response.status}`);const asset=await response.json();if(asset.size!==size||asset.digest!==digest||asset.state!=='uploaded')throw Error('GitHub asset checksum or size mismatch: '+name);uploaded.push(asset);console.log(JSON.stringify({uploaded:name,bytes:asset.size,verifiedDigest:asset.digest}));
}
release=await api('/releases/'+release.id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:`Lumpa ${version} · Windows 免安装试玩版`,body:notes,draft:false,prerelease:true})});
const finalAssets=await api('/releases/'+release.id+'/assets');
for(const file of files){const a=finalAssets.find(asset=>asset.name===basename(file));if(!a||a.digest!=='sha256:'+await sha256(file)||a.size!==statSync(file).size)throw Error('Published attachment verification failed: '+basename(file));}
const result={repository,version,releaseUrl:release.html_url,prerelease:release.prerelease,sourceVersion,sourceUpload:false,publishedAt:release.published_at,assets:finalAssets.map(a=>({name:a.name,bytes:a.size,sha256:a.digest,url:a.browser_download_url})),verified:true};
writeFileSync(receiptPath,JSON.stringify(result,null,2)+'\n','utf8');console.log(JSON.stringify(result));
