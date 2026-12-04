const CATN={scholarships:'المنح الدراسية',courses:'الكورسات',volunteering:'التطوعات',projects:'المشروعات'};
let ME=null,STAFF=false,CAT=null,TAB='mine',USER=null;
const show=(id,on)=>$(id).classList.toggle('hidden',!on);
function mode(m){show('#authView',m==='auth');show('#appView',m==='app')}
function selTab(s){$('#signupTab').classList.toggle('selected',s);$('#signinTab').classList.toggle('selected',!s);show('#signupForm',s);show('#signinForm',!s)}
function setBusy(b,on){b.disabled=on}
async function boot(){
 selTab(true);mode('auth');
 const {data:{session}}=await sb.auth.getSession();
 if(session){USER=session.user;await enter()}
 else{show('#loginNav',true);show('#logoutBtn',false);show('#userChip',false)}
}
async function enter(){
 const [p,s]=await Promise.all([sb.from('yc_profiles').select('*').eq('id',USER.id).maybeSingle(),sb.from('yc_staff').select('scope').eq('user_id',USER.id).maybeSingle()]);
 ME=p.data;STAFF=!!s.data;
 show('#loginNav',false);show('#logoutBtn',true);show('#adminLink',STAFF);
 if(!ME&&!STAFF){return completeProfile()}
 mode('app');
 const chip=$('#userChip');chip.classList.remove('hidden');chip.textContent=ME?ME.full_name.split(' ')[0]:'مشرف';
 $('#welcomeTitle').textContent=ME?'أهلًا '+ME.full_name.split(' ')[0]+'، في مجتمعنا':'أهلًا بك، مشرف';
 if(!ME){$('#welcomeTitle').nextElementSibling.innerHTML='ادخل لوحة التحكم لمتابعة الأعضاء والأسئلة والرد عليها.<br><a class="btn btn-primary" style="display:inline-block;margin-top:12px;text-decoration:none" href="admin.html">فتح لوحة التحكم</a>'}
 if(!ME){show('#questionsView',false);return}
 showHome();
}
function completeProfile(){
 mode('auth');selTab(true);
 $('#signupForm').innerHTML=`<h2>كمّل بياناتك</h2><p class="muted">محتاجين شوية بيانات لنحطك في القسم المناسب.</p><label>الاسم الثلاثي<input id="cn" maxlength="60"></label><label>رقم الهاتف<input id="cp" dir="ltr" placeholder="+201012345678"></label><label>النوع<select id="cg"><option value="">اختر</option><option value="boy">ذكر</option><option value="girl">أنثى</option></select></label><label>المحافظة<input id="cv" maxlength="40"></label><button class="btn btn-green full" id="csv" type="button">حفظ</button>`;
 $('#signinTab').classList.add('hidden');$('#signupTab').textContent='بياناتي';
 $('#csv').onclick=async()=>{const n=$('#cn').value.trim(),ph=$('#cp').value.replace(/[\s-]/g,''),g=$('#cg').value;
  if(n.split(/\s+/).filter(Boolean).length<3||!g||!/^\+[0-9]{8,15}$/.test(ph)){return toast('اكتب اسمك الثلاثي ورقمك برمز الدولة واختار النوع')}
  const {error}=await sb.from('yc_profiles').insert({id:USER.id,full_name:n,gender:g,governorate:$('#cv').value.trim()||null,interest:'both',phone:ph});
  if(error)return toast('حصلت مشكلة، جرّب تاني');location.reload()}
}
function showHome(){CAT=null;TAB='mine';['#homeView','#exploreHead','#catGrid'].forEach(i=>show(i,true));show('#questionsView',false);$('#askForm').classList.add('hidden');$$('.nav-link').forEach(x=>x.classList.toggle('active',x.dataset.view==='home'));window.scrollTo(0,0)}
async function openCat(c){
 CAT=c;['#homeView','#exploreHead','#catGrid'].forEach(i=>show(i,false));show('#questionsView',true);
 $('#questionsHeading').textContent=c?CATN[c]:'كل الأسئلة';
 $$('.nav-link').forEach(x=>x.classList.toggle('active',x.dataset.view==='questions'));
 if(c)$('#askForm [name=category]').value=c;
 $('#askForm').classList.remove('hidden');
 window.scrollTo(0,0);
 await drawQs();
}
async function drawQs(){
 $('#tabMine').classList.toggle('on',TAB==='mine');$('#tabCom').classList.toggle('on',TAB==='com');
 const sec=ME.gender==='boy'?'boys':'girls';
 let q=sb.from('yc_questions').select('*');
 if(TAB==='mine')q=q.eq('user_id',ME.id).order('created_at',{ascending:false});
 else q=q.eq('section',sec).eq('share_public',true).eq('status','answered').neq('user_id',ME.id).order('answered_at',{ascending:false}).limit(50);
 if(CAT)q=q.eq('category',CAT);
 const {data}=await q;const L=data||[];
 $('#questionList').innerHTML=L.map(x=>`<article class="q-card"><div class="q-meta"><span class="tag">${esc(CATS[x.category]||'')}</span><span class="tag ${x.status==='answered'?'ok':'wait'}">${x.status==='answered'?'تم الرد':'بانتظار الرد'}</span><small>${ago(x.created_at)}</small></div><h4>${esc(x.title)}</h4>${x.body?`<p>${esc(x.body)}</p>`:''}${x.status==='answered'?`<div class="q-ans"><b>رد ${esc(x.answered_by||'المشرف')}</b><p>${esc(x.answer)}</p></div>`:''}${TAB==='mine'&&x.status==='open'?`<button class="link-btn" data-del="${x.id}">حذف السؤال</button>`:''}</article>`).join('');
 $$('[data-del]').forEach(b=>b.onclick=async()=>{if(!confirm('تحذف السؤال؟'))return;await sb.from('yc_questions').delete().eq('id',b.dataset.del);drawQs()});
 show('#noQuestions',!L.length);
 $('#noQuestions').textContent=TAB==='mine'?'لسه ما بعتّش أسئلة هنا. اطرح أول سؤال.':'لا توجد أسئلة منشورة في هذا القسم حتى الآن. اطرح سؤالك من النموذج بالأعلى.';
}
document.addEventListener('click',e=>{
 if(!e.target.closest('#mainNav')&&!e.target.closest('#menuBtn'))$('#mainNav').classList.remove('open');
 const c=e.target.closest('.category-card');if(c&&ME){openCat(c.dataset.category)}
});
$('#signupTab').onclick=()=>selTab(true);
$('#signinTab').onclick=()=>selTab(false);
$('#loginNav').onclick=()=>{mode('auth');selTab(false)};
$('#logoutBtn').onclick=async()=>{await sb.auth.signOut();location.reload()};
$('#menuBtn').onclick=e=>{e.stopPropagation();$('#mainNav').classList.toggle('open')};
$('#backBtn').onclick=showHome;
$('#askToggle').onclick=()=>$('#askForm').classList.toggle('hidden');
$('#tabMine').onclick=()=>{TAB='mine';drawQs()};
$('#tabCom').onclick=()=>{TAB='com';drawQs()};
$$('#mainNav [data-view]').forEach(b=>b.onclick=()=>{$('#mainNav').classList.remove('open');if(!ME)return;if(b.dataset.view==='home'){showHome()}else{TAB='mine';openCat(null)}});
$('#forgotBtn').onclick=async()=>{const em=$('#signinForm [name=email]').value.trim();if(!em)return toast('اكتب بريدك الأول');const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+'/'});toast(error?errAr(error):'بعتنالك رابط إعادة تعيين كلمة المرور')};
$('#signupForm').onsubmit=async e=>{
 e.preventDefault();const f=e.target;if(!f.name)return;const b=f.querySelector('[type=submit]');if(!b)return;
 const nm=f.name.value.trim().split(/\s+/).filter(Boolean);
 if(nm.length<3)return toast('اكتب اسمك الثلاثي');
 const ph=f.phone.value.replace(/[\s()-]/g,'');
 if(!/^\+?[0-9]{8,15}$/.test(ph))return toast('اكتب رقم هاتف صحيح');
 const phone=ph.startsWith('+')?ph:(ph.startsWith('0')?'+2'+ph:'+'+ph);
 setBusy(b,true);
 const {data,error}=await sb.auth.signUp({email:f.email.value.trim(),password:f.password.value,options:{data:{yc_name:nm.join(' '),yc_gender:f.gender.value,yc_gov:f.governorate.value,yc_phone:phone}}});
 if(error){toast(errAr(error));setBusy(b,false);return}
 if(!data.session){toast('تم إنشاء الحساب. سجّل الدخول.');selTab(false);setBusy(b,false);return}
 USER=data.session.user;setBusy(b,false);await enter();
};
$('#signinForm').onsubmit=async e=>{
 e.preventDefault();const f=e.target,b=f.querySelector('[type=submit]');setBusy(b,true);
 const {data,error}=await sb.auth.signInWithPassword({email:f.email.value.trim(),password:f.password.value});
 setBusy(b,false);if(error)return toast(errAr(error));
 USER=data.user;await enter();
};
$('#askForm').onsubmit=async e=>{
 e.preventDefault();const f=e.target,b=f.querySelector('[type=submit]'),t=f.text.value.trim();
 if(t.length<5)return toast('اكتب سؤالك بوضوح');
 const title=t.length>120?t.slice(0,117).trim()+'...':t;
 setBusy(b,true);
 const {error}=await sb.from('yc_questions').insert({user_id:ME.id,section:ME.gender==='boy'?'boys':'girls',category:f.category.value,title,body:t.length>120?t:null,share_public:f.share.checked});
 setBusy(b,false);if(error)return toast('حصلت مشكلة، جرّب تاني');
 const cc=f.category.value;f.reset();f.classList.add('hidden');toast('وصل سؤالك، هيجيلك رد قريب');TAB='mine';openCat(cc);
};
boot();
