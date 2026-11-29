/* Diệu Thân · Bảng nhỏ — mẫu “Checklist hôm nay”
   - Checklist, tiến độ, ngày là lớp dữ liệu động, vẽ lại mỗi lần (không đóng cứng vào ảnh).
   - Tranh nhân vật bên phải là lớp tĩnh: ảnh RIÊNG TƯ bạn chọn từ máy (chỉ lưu trên trình duyệt này,
     không lên GitHub). Chưa chọn ảnh thì dùng tranh nhóm bạn mặc định của trang.
   - Chỉ gửi lên màn khi nội dung đổi. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const K='#000',W='#fff';
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d;}catch(_){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(_){return false;}}};
const uid=()=>Math.random().toString(36).slice(2,8);
const toast=m=>{const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2200);};
const R=()=>KIT.R();
let D=LS.get('dt-chk',null)||{title:'Việc hôm nay',auto:false,tasks:[{id:uid(),t:'Lập báo cáo',done:true},{id:uid(),t:'Đối chiếu công nợ',done:false},{id:uid(),t:'Gửi hồ sơ thuế',done:false},{id:uid(),t:'Gọi điện cho khách',done:false}]};
const save=()=>{LS.set('dt-chk',D);if(typeof schedule==='function')schedule();changed();};

/* ---------- Ảnh nhân vật riêng tư ---------- */
let artSrc=null,artIm=null;try{artSrc=localStorage.getItem('dt-chk-art');}catch(_){}
function loadArt(){artIm=null;if(!artSrc)return;const im=new Image();im.onload=()=>{artIm=im;if(typeof schedule==='function')schedule();if(typeof scheduleThumbs==='function')scheduleThumbs();};im.src=artSrc;}
loadArt();
const lum=(d,i)=>d[i]*.299+d[i+1]*.587+d[i+2]*.114;
const PRESET={crop:[.4385,.0319,.9877,.9749],blank:[[0,0,.5419,.2335],[0,0,.4983,.6435]]}; // vùng nhân vật trong ảnh thẻ checklist; bỏ tiêu đề, khung việc, ô giờ
async function prepareArt(file,mode){const url=URL.createObjectURL(file);try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url;});
  let c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;let g=c.getContext('2d');g.fillStyle=W;g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0);
  // bỏ viền khung tròn bao ngoài (dò nét đậm từ mép)
  const w=c.width,h=c.height,d=g.getImageData(0,0,w,h).data,dark=(x,y)=>lum(d,(y*w+x)*4)<110,scan=(n,f)=>{for(let i=0;i<n*.06;i++)if(f(i))return i;return 0;};
  const t=scan(h,y=>dark(w>>1,y)),b=scan(h,y=>dark(w>>1,h-1-y)),l=scan(w,x=>dark(x,h>>1)),r=scan(w,x=>dark(w-1-x,h>>1)),m=Math.round(Math.min(w,h)*.015);
  let x0=l+(l?m:0),y0=t+(t?m:0),x1=w-r-(r?m:0),y1=h-b-(b?m:0);
  if(mode==='preset'){g.fillStyle=W;for(const [a,b2,cc,dd] of PRESET.blank)g.fillRect(a*w,b2*h,(cc-a)*w,(dd-b2)*h);[x0,y0,x1,y1]=[PRESET.crop[0]*w,PRESET.crop[1]*h,PRESET.crop[2]*w,PRESET.crop[3]*h].map(Math.round);}
  const o=document.createElement('canvas'),s=Math.min(1,420/(y1-y0));o.width=Math.round((x1-x0)*s);o.height=Math.round((y1-y0)*s);const og=o.getContext('2d');og.fillStyle=W;og.fillRect(0,0,o.width,o.height);og.imageSmoothingQuality='high';og.drawImage(c,x0,y0,x1-x0,y1-y0,0,0,o.width,o.height);
  return o.toDataURL('image/png');}finally{URL.revokeObjectURL(url);}}

/* ---------- Chưa có ảnh: ô nhắc chọn ảnh (không tự vẽ nhân vật thay thế) ---------- */
function placeholder(ctx,x,y,w,h){ctx.setLineDash([3,3]);ctx.strokeStyle=K;ctx.lineWidth=1;ctx.strokeRect(x+3.5,y+3.5,w-7,h-7);ctx.setLineDash([]);
  KIT.text(ctx,'Chọn ảnh nhân vật ở phần chỉnh',x+8,y,w-16,h,{max:11,min:8,weight:700,fam:'sans',align:'center',valign:'middle'});}

/* ---------- Vẽ ---------- */
const TH=['CN','T2','T3','T4','T5','T6','T7'],p2=n=>String(n).padStart(2,'0');
function bell(ctx,x,y,s,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x-s*.55,y+s*.35);ctx.quadraticCurveTo(x-s*.5,y-s*.5,x,y-s*.55);ctx.quadraticCurveTo(x+s*.5,y-s*.5,x+s*.55,y+s*.35);ctx.closePath();ctx.fill();
  ctx.fillRect(x-s*.65,y+s*.3,s*1.3,s*.16);ctx.beginPath();ctx.arc(x,y+s*.55,s*.14,0,7);ctx.fill();ctx.fillStyle=W;ctx.fillRect(x-s*.28,y-s*.25,s*.12,s*.3);}
function tick(ctx,x,y,s,col){ctx.strokeStyle=col;ctx.lineWidth=Math.max(1.6,s*.2);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+s*.2,y+s*.52);ctx.lineTo(x+s*.42,y+s*.74);ctx.lineTo(x+s*.82,y+s*.26);ctx.stroke();ctx.lineCap='butt';}
function draw(ctx,w,h){const red=R(),tasks=D.tasks.filter(t=>t.t.trim()),n=tasks.length,done=tasks.filter(t=>t.done).length,all=n>0&&done===n;
  // tranh: giữ trọn hình (không cắt), cao tối đa bằng màn, rộng tối đa 46%
  let aw=Math.round(w*.42);
  if(artIm){const asp=artIm.naturalWidth/artIm.naturalHeight;aw=Math.min(Math.round(w*.46),Math.round((h-2)*asp));const ah=Math.round(aw/asp);drawLineArt(ctx,artIm,w-aw-1,h-ah-1,aw,ah);}
  const ax=w-aw-2;if(!artIm)placeholder(ctx,ax,0,aw+2,h);
  const lw=ax-4,x0=4;
  // tiêu đề: chuông + chữ trong khung bo, tiến độ bên phải
  const prog=`${done}/${n}`;KIT.font(ctx,10,800,'sans');const pw=ctx.measureText(prog).width+8;
  bell(ctx,x0+8,11,13,red);
  const tf=KIT.fitText(ctx,D.title||'Việc hôm nay',lw-pw-26,16,{max:16,min:9,weight:800,fam:'round',maxLines:1});
  const tw=ctx.measureText(tf.lines[0]).width;ctx.strokeStyle=red;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x0+16.5,2.5,tw+12,19,9.5);ctx.stroke();
  ctx.fillStyle=K;ctx.fillText(tf.lines[0],x0+22.5,17);
  ctx.fillStyle=all?red:K;ctx.beginPath();ctx.roundRect(lw-pw+2,5,pw,14,7);ctx.fill();KIT.font(ctx,10,800,'sans');ctx.fillStyle=W;ctx.textAlign='center';ctx.fillText(prog,lw-pw/2+2,15.5);ctx.textAlign='left';
  // ngày nhỏ dưới tiêu đề
  const d=new Date();KIT.font(ctx,8,700,'sans');ctx.fillStyle=K;
  // khung nét đứt chứa danh sách
  const PER=4,pages=Math.max(1,Math.ceil(n/PER)),page=Math.min(D.page||0,pages-1),list=tasks.slice(page*PER,page*PER+PER),show=list.length,by=26,foot=all?17:10,bh=h-by-3-foot;
  ctx.setLineDash([3,2]);ctx.lineWidth=1.2;ctx.strokeStyle=K;ctx.beginPath();ctx.roundRect(x0+.5,by+.5,lw-1,bh,6);ctx.stroke();ctx.setLineDash([]);
  if(!n){KIT.text(ctx,'Thêm việc ở phần chỉnh bên dưới',x0+6,by,lw-12,bh,{max:11,min:8,weight:600,fam:'sans',align:'center',valign:'middle'});}
  const rows=Math.max(3,show),rh=(bh-4)/rows,fs=Math.max(9,Math.min(15,Math.round(rh*.62))),bx=Math.round(fs*.95);
  list.forEach((t,i)=>{const cy=by+2+i*rh,yy=Math.round(cy+(rh-bx)/2),xx=x0+6;
    if(t.done){ctx.fillStyle=red;ctx.beginPath();ctx.roundRect(xx,yy,bx,bx,2);ctx.fill();tick(ctx,xx,yy,bx,W);}
    else{ctx.strokeStyle=K;ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(xx+.7,yy+.7,bx-1.4,bx-1.4,2);ctx.stroke();}
    KIT.font(ctx,fs,t.done?600:700,'round');ctx.fillStyle=K;let s=t.t.trim();const maxW=lw-bx-16;while(s.length>1&&ctx.measureText(s).width>maxW)s=s.slice(0,-2)+'…';
    ctx.fillText(s,xx+bx+5,Math.round(cy+rh/2+fs*.34));
    if(i<show-1&&rh>12){ctx.fillStyle=red;for(let x=xx;x<lw-6;x+=6)ctx.fillRect(x,Math.round(cy+rh),3,1);}});
  
  // chân: ngày + lời động viên
  const fy=h-4;KIT.font(ctx,9,700,'sans');ctx.fillStyle=K;const ds=`${TH[d.getDay()]} ${p2(d.getDate())}/${p2(d.getMonth()+1)}`;
  if(all){ctx.fillStyle=red;ctx.beginPath();ctx.roundRect(x0,h-foot-1,lw-2,foot-1,7);ctx.fill();KIT.font(ctx,11,800,'round');ctx.fillStyle=W;ctx.textAlign='center';ctx.fillText('Bạn giỏi quá! ♥',x0+(lw-2)/2,h-5);ctx.textAlign='left';}
  else{ctx.fillText(ds,x0+2,fy);if(pages>1){ctx.textAlign='right';ctx.fillText(`Trang ${page+1}/${pages}`,lw-4,fy);ctx.textAlign='left';}}}

/* ---------- Chỉ gửi khi dữ liệu đổi ---------- */
const hash=()=>{const d=new Date();return JSON.stringify([D.page||0,D.title,D.tasks.map(t=>[t.t,t.done]),d.toDateString(),$('optSize')?.value,$('optRed')?.checked,artSrc?artSrc.length:0]);};
let lastHash=localStorage.getItem('dt-chk-sent')||'',autoT=0;
const dirty=()=>hash()!==lastHash||(window.DTOverlay&&DTOverlay.active());
function changed(){updateState();if(!D.auto)return;clearTimeout(autoT);autoT=setTimeout(async()=>{if(tab!=='chk'||!dirty())return;if(typeof ble==='undefined'||!ble.device?.gatt?.connected||ble.busy){updateState('Chưa kết nối — sẽ gửi khi bạn bấm Gửi.');return;}await send();},4000);}
function updateState(msg){const el=$('chkState');if(!el)return;el.textContent=msg||(dirty()?'Có thay đổi chưa gửi lên màn.':'Màn đã đúng nội dung mới nhất.');el.classList.toggle('warn',dirty());}

/* ---------- Bảng quản lý ---------- */
function panel(){const p=$('chkPanel');if(!p)return;
  p.innerHTML=`<label><span>Tiêu đề checklist</span><input id="chkTitle" type="text" maxlength="30"></label>
  <div class="f-label">Công việc <span id="chkProg" style="text-transform:none;letter-spacing:0;font-weight:500"></span></div>
  <div id="chkList" class="chk-list"></div>
  <div class="st-row"><label style="margin:0"><span>Thêm việc</span><input id="chkNew" type="text" maxlength="60" placeholder="Ví dụ: Gọi điện cho khách"></label><button id="chkAdd" type="button">Thêm</button></div>
  <div class="row-btns" style="margin-top:8px"><button id="chkClear" type="button">Bỏ tick tất cả</button><button id="chkDelDone" type="button">Xoá việc đã xong</button></div>
  <div class="row-btns" id="chkPager" style="margin-top:8px"><button id="chkPrev" type="button">◀ Trang trước</button><span id="chkPage" style="align-self:center;font-size:13px"></span><button id="chkNext" type="button">Trang sau ▶</button></div>
  <label class="check"><input type="checkbox" id="chkRotate"> Tự chuyển trang mỗi lần tự cập nhật (khi có hơn 4 việc)</label>
  <label class="check" style="margin-top:12px"><input type="checkbox" id="chkAuto"> Tự gửi lên màn khi danh sách thay đổi</label>
  <p class="chk-state" id="chkState"></p>
  <div class="f-label" style="margin-top:12px">Tranh nhân vật bên phải 🔒</div>
  <p class="note" style="margin:0 0 8px">Ảnh bạn chọn chỉ lưu trên trình duyệt của máy này, không lên GitHub. Chưa chọn thì dùng tranh nhóm bạn của trang.</p>
  <label class="check"><input type="checkbox" id="chkRight" checked> Ảnh là thẻ checklist mẫu: tự bỏ tiêu đề, khung việc và ô giờ in sẵn, chỉ giữ nhân vật</label>
  <div class="row-btns"><button id="chkArt" type="button">Chọn ảnh nhân vật…</button><button id="chkArtDel" type="button">Dùng tranh mặc định</button><input type="file" id="chkFile" accept="image/*" hidden></div>`;
  $('chkTitle').value=D.title;$('chkTitle').oninput=()=>{D.title=$('chkTitle').value;save();};
  const pages=()=>Math.max(1,Math.ceil(D.tasks.filter(t=>t.t.trim()).length/4));
  $('chkPrev').onclick=()=>{D.page=Math.max(0,(D.page||0)-1);save();list();};$('chkNext').onclick=()=>{D.page=Math.min(pages()-1,(D.page||0)+1);save();list();};
  $('chkRotate').checked=!!D.rotate;$('chkRotate').onchange=()=>{D.rotate=$('chkRotate').checked;LS.set('dt-chk',D);};
  $('chkAuto').checked=!!D.auto;$('chkAuto').onchange=()=>{D.auto=$('chkAuto').checked;LS.set('dt-chk',D);changed();};
  const add=()=>{const v=$('chkNew').value.trim();if(!v)return;D.tasks.push({id:uid(),t:v,done:false});$('chkNew').value='';save();list();};
  $('chkAdd').onclick=add;$('chkNew').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add();}};
  $('chkClear').onclick=()=>{D.tasks.forEach(t=>t.done=false);save();list();};
  $('chkDelDone').onclick=()=>{const n=D.tasks.filter(t=>t.done).length;if(!n)return;if(!confirm(`Xoá ${n} việc đã xong?`))return;D.tasks=D.tasks.filter(t=>!t.done);save();list();};
  $('chkArt').onclick=()=>$('chkFile').click();
  $('chkFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const src=await prepareArt(f,$('chkRight').checked?'preset':'');localStorage.setItem('dt-chk-art',src);artSrc=src;loadArt();toast('Đã lưu tranh nhân vật trên máy này');changed();}catch(err){alert('Không lưu được ảnh (có thể bộ nhớ trình duyệt đầy).');}};
  $('chkArtDel').onclick=()=>{if(!artSrc)return;if(!confirm('Bỏ ảnh nhân vật đã chọn và dùng tranh mặc định?'))return;localStorage.removeItem('dt-chk-art');artSrc=null;loadArt();schedule();changed();};
  list();updateState();}
function list(){const box=$('chkList');if(!box)return;box.innerHTML='';const n=D.tasks.length,done=D.tasks.filter(t=>t.done).length,pg=Math.max(1,Math.ceil(D.tasks.filter(t=>t.t.trim()).length/4));if((D.page||0)>pg-1)D.page=pg-1;$('chkProg').textContent=`· xong ${done}/${n} · 4 việc mỗi trang`;
  $('chkPager').hidden=pg<2;$('chkPage').textContent=`Trang ${(D.page||0)+1}/${pg}`;$('chkPrev').disabled=!D.page;$('chkNext').disabled=(D.page||0)>=pg-1;
  D.tasks.forEach((t,i)=>{const r=document.createElement('div');r.className='chk-row'+(t.done?' done':'');
    r.innerHTML=`<input type="checkbox" aria-label="Đã xong"><input type="text" maxlength="60" aria-label="Tên việc"><button type="button" title="Lên">↑</button><button type="button" title="Xuống">↓</button><button type="button" title="Xoá">✕</button>`;
    const [cb,tx,up,dn,del]=r.children;cb.checked=t.done;tx.value=t.t;up.disabled=i===0;dn.disabled=i===n-1;
    cb.onchange=()=>{t.done=cb.checked;save();list();};tx.oninput=()=>{t.t=tx.value;save();};
    up.onclick=()=>{D.tasks.splice(i-1,0,D.tasks.splice(i,1)[0]);save();list();};dn.onclick=()=>{D.tasks.splice(i+1,0,D.tasks.splice(i,1)[0]);save();list();};
    del.onclick=()=>{D.tasks.splice(i,1);save();list();};box.appendChild(r);});}

window.Checklist={draw,panel,dirty,tick(){const pg=Math.ceil(D.tasks.filter(t=>t.t.trim()).length/4);if(D.rotate&&pg>1){D.page=((D.page||0)+1)%pg;LS.set('dt-chk',D);list();if(typeof render==='function')render();}},mark(){lastHash=hash();localStorage.setItem('dt-chk-sent',lastHash);updateState();}};
/* sau khi trang chính chạy xong: ghi nhận lần gửi thành công, bỏ qua tự cập nhật khi không có gì đổi */
window.addEventListener('load',()=>{panel();
  const s=window.send;if(typeof s==='function'){window.send=send=async(...a)=>{const ok=await s(...a);if(ok&&tab==='chk')Checklist.mark();return ok;};}
  setInterval(()=>{if(tab==='chk')updateState();},30000);});
})();
