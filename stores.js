// المطاعم: البحث، الصفحات، القوائم، نطاق التوصيل
const ST={pending:"بانتظار التفعيل",active:"مفعّل",suspended:"موقوف"};
let rid=null,manage=false,cart={},meal=null,q="";
const uid=()=>crypto.randomUUID();
db.stores.forEach(s=>{s.id||=uid();s.status||="pending";s.menu||=[]});
const R=()=>db.stores.find(s=>s.id===rid);
const zones=r=>(r.zones||"").split(/[،,]/).map(z=>z.trim()).filter(Boolean);
const pic=x=>x.image?`<img src="${esc(x.image)}" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:8px;float:left">`:"";
function photo(id){const f=$("#"+id).files[0];if(!f)return Promise.resolve("");return createImageBitmap(f).then(b=>{const c=document.createElement("canvas"),k=Math.min(1,480/b.width);c.width=b.width*k;c.height=b.height*k;c.getContext("2d").drawImage(b,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.7)})}
const file=(id,t)=>`<label for="${id}">${t} (بإذن صاحبها)</label><input id="${id}" type="file" accept="image/*">`;
function results(){
 const l=db.stores.filter(s=>s.svc==="مطاعم"&&s.status==="active"&&[s.name,s.cat,...s.menu.map(m=>m.name)].join(" ").toLowerCase().includes(q.toLowerCase()));
 return l.map(s=>`<div class="box">${pic(s)}<b>${esc(s.name)}</b><br><span class="mute">${esc(s.cat)}</span><br><button data-a="open" data-i="${s.id}">عرض القائمة</button></div>`).join("")||`<p class="mute">لا توجد مطاعم مفعّلة مطابقة حالياً.</p>`}
const baseOrder=V.order,baseAdmin=V.admin;
V.order=()=>{
 if(svc!=="مطاعم"){const all=db.stores;db.stores=all.filter(s=>s.status==="active");const h=baseOrder();db.stores=all;return h}
 return `<h2>المطاعم</h2><div class="grid">${SV.map(s=>`<button data-a="svc" data-i="${s}" class="${s===svc?"on":""}">${s}</button>`).join("")}</div>
 <label for="q">ابحث باسم المطعم أو نوع الطعام</label><input id="q" type="search" value="${esc(q)}"><div id="res" style="margin-top:10px">${results()}</div>`};
V.rest=()=>{
 const r=R(),m=r.menu.find(x=>x.id===meal)||{};
 const items=r.menu.map(x=>`<div class="box">${pic(x)}<b>${esc(x.name)}</b> (${esc(x.size)})<br>${esc(x.desc)}<br>${+x.price} ر.ي<br>${manage?`<button class="alt" data-a="editMeal" data-i="${x.id}">تعديل</button><button class="del" data-a="delMeal" data-i="${x.id}">حذف</button>`:`<button data-a="add" data-i="${x.id}">أضف${cart[x.id]?" ("+cart[x.id]+")":""}</button>`}</div>`).join("")||"<p>لم تُعتمد قائمة الوجبات بعد.</p>";
 let h=`<button class="alt" data-a="back">رجوع</button><div class="box">${pic(r)}<h2>${esc(r.name)}</h2>${esc(r.cat||"التصنيف لم يُحدد")}<br>${esc(r.address||"العنوان لم يُعتمد بعد")}<br>التوصيل إلى: ${esc(zones(r).join("، ")||"لم يُحدد")}<br><span class="mute">${ST[r.status]}</span></div>`;
 if(manage)return h+`<div class="box"><b>بيانات المطعم</b>${field("rn","الاسم",r.name)}${field("rc","التصنيف",r.cat)}${field("ra","العنوان",r.address)}${field("rz","أحياء التوصيل، بينها فاصلة",r.zones)}${file("ri","صورة المطعم")}<button data-a="saveRest">حفظ البيانات</button></div>
 <div class="box"><b>${meal?"تعديل وجبة":"وجبة جديدة"}</b>${field("mn","اسم الوجبة",m.name)}${field("ms","الحجم",m.size)}${field("mp","السعر (ر.ي)",m.price)}${field("md","الوصف",m.desc)}${file("mi","صورة الوجبة")}<button data-a="saveMeal">حفظ الوجبة</button></div>`+items;
 h+=items;
 if(Object.keys(cart).length)h+=`<div class="box"><b>المجموع دون التوصيل: ${r.menu.reduce((t,x)=>t+(cart[x.id]||0)*x.price,0)} ر.ي</b>${db.addr.length?`<label for="ad">عنوانك</label><select id="ad">${opts(db.addr.map(a=>[a.id,a.name+" - "+a.hood]))}</select>${field("phone","رقم هاتفك",db.phone)}<button data-a="checkout">حفظ الطلب</button><button class="del" data-a="clear">إفراغ السلة</button>`:`<br><button data-a="go" data-i="addr">إضافة عنواني</button>`}</div>`;
 return h};
V.admin=()=>{
 if(adm!=="stores")return baseAdmin();
 adm="x";const head=baseAdmin().replace('data-i="stores" class="alt"','data-i="stores"');adm="stores";
 return head+`<div class="box">${field("sn","اسم المتجر أو المطعم")}<label for="ss">الخدمة</label><select id="ss">${opts(SV.map(s=>[s,s]))}</select><button data-a="addStore">إضافة</button></div>`+db.stores.map(s=>`<div class="box"><b>${esc(s.name)}</b><br><span class="mute">${esc(s.svc)}، ${ST[s.status]}</span><br><button data-a="manage" data-i="${s.id}">إدارة</button><button class="alt" data-a="toggle" data-i="${s.id}">${s.status==="active"?"إيقاف":"تفعيل"}</button></div>`).join("")};
const done=()=>{if(save())render()};
Object.assign(A,{
 open(i){rid=i;manage=false;cart={};view="rest";render();scrollTo(0,0)},
 manage(i){rid=i;manage=true;meal=null;view="rest";render();scrollTo(0,0)},
 back(){A.go(manage?"admin":"order")},
 addStore(){if(!val("sn"))return;db.stores.push({id:uid(),name:val("sn"),svc:val("ss"),status:"pending",menu:[]});done()},
 toggle(i){const s=db.stores.find(x=>x.id===i);if(s.status!=="active"&&!confirm("هل وافق صاحب المتجر واعتمد بياناته وأسعاره؟"))return;s.status=s.status==="active"?"suspended":"active";done()},
 async saveRest(){const r=R(),img=await photo("ri");if(!val("rn"))return;Object.assign(r,{name:val("rn"),cat:val("rc"),address:val("ra"),zones:val("rz"),image:img||r.image});done()},
 async saveMeal(){const r=R(),old=r.menu.find(x=>x.id===meal),img=await photo("mi"),m={id:meal||uid(),name:val("mn"),size:val("ms"),price:Number(val("mp")),desc:val("md"),image:img||old?.image};
  if(!m.name||!m.size||!(m.price>0))return alert("أدخل الاسم والحجم والسعر بالأرقام الإنجليزية.");
  old?Object.assign(old,m):r.menu.push(m);meal=null;done()},
 editMeal(i){meal=i;render();scrollTo(0,0)},
 delMeal(i){if(!confirm("حذف الوجبة؟"))return;R().menu=R().menu.filter(x=>x.id!==i);done()},
 add(i){if(R().status!=="active")return;cart[i]=(cart[i]||0)+1;render()},
 clear(){cart={};render()},
 checkout(){const r=R(),a=db.addr.find(x=>x.id===val("ad")),phone=val("phone");
  if(!phone)return alert("أدخل رقم هاتفك.");
  if(!zones(r).includes(a.hood.trim()))return alert("حي هذا العنوان خارج نطاق توصيل المطعم أو لم يُحدد النطاق.");
  const what=r.menu.filter(x=>cart[x.id]).map(x=>`${cart[x.id]} × ${x.name} (${x.size}) بسعر ${x.price}`).join("، ");
  db.phone=phone;db.orders.unshift({n:crypto.getRandomValues(new Uint32Array(1))[0],svc:"مطاعم",store:r.name,what,phone,addr:a,fee:db.fees["مطاعم"]||"",status:"جديد",synced:false,at:new Date().toLocaleString("ar-YE")});
  cart={};if(save())A.go("mine")}
});
document.addEventListener("input",e=>{if(e.target.id==="q"){q=e.target.value;$("#res").innerHTML=results()}});
render();
if(!db.seeded)fetch("restaurants.json").then(r=>r.json()).then(l=>{l.forEach(x=>{if(!db.stores.some(s=>s.name===x.name))db.stores.push({...x,id:uid(),svc:"مطاعم",status:"pending",menu:[]})});db.seeded=true;done()}).catch(()=>{});
