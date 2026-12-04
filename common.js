const SB_URL='https://jedjixrybyxhanaqokre.supabase.co';
const SB_KEY='sb_publishable_J00gQX7kqi9ZHxg5pWShdA_TOM6ECSm';
const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{storageKey:'yc-auth',persistSession:true}});
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
function esc(t){return String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(t){let e=$('.toast');if(!e){e=document.createElement('div');e.className='toast';document.body.appendChild(e)}e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('show'),2600)}
function ago(d){const s=(Date.now()-new Date(d))/1000;if(s<60)return'الآن';if(s<3600)return'من '+Math.floor(s/60)+' دقيقة';if(s<86400)return'من '+Math.floor(s/3600)+' ساعة';const n=Math.floor(s/86400);return n===1?'من يوم':n===2?'من يومين':'من '+n+' أيام'}
const CATS={scholarship:'منحة دراسية',job:'وظيفة',training:'تدريب / كورس',other:'أخرى',scholarships:'المنح الدراسية',courses:'الكورسات',volunteering:'التطوعات',projects:'المشروعات'};
const SECN={boys:'قسم الشباب',girls:'قسم البنات'};
function errAr(e){const m=(e&&e.message||'').toLowerCase();
 if(m.includes('already'))return'الإيميل ده مسجل قبل كده. جرّب تسجيل الدخول.';
 if(m.includes('invalid login'))return'الإيميل أو كلمة السر غلط.';
 if(m.includes('password'))return'كلمة السر لازم تكون 6 حروف على الأقل.';
 if(m.includes('rate')||m.includes('too many'))return'محاولات كتير، استنى شوية وجرّب تاني.';
 if(m.includes('email'))return'اكتب إيميل صحيح.';
 return'حصلت مشكلة، جرّب تاني.'}
