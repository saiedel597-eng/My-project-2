
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const money = n => `${Number(n).toLocaleString('ar-EG')} جنيه`;
const today = new Date();
const fmtDate = d => new Date(d).toLocaleDateString('ar-EG',{year:'numeric',month:'long',day:'numeric'});

const defaultDocs = [
 {id:'D-1001',name:'بطاقة الرقم القومي',number:'29801011234567',expiry:'2027-01-13',icon:'▣',status:'قريبة الانتهاء'},
 {id:'D-1002',name:'رخصة القيادة',number:'DL-458721',expiry:'2027-02-18',icon:'▤',status:'سارية'},
 {id:'D-1003',name:'جواز السفر',number:'A2894517',expiry:'2027-08-22',icon:'▧',status:'ساري'},
 {id:'D-1004',name:'رخصة السيارة',number:'م س ن 4821',expiry:'2027-01-28',icon:'▥',status:'قريبة الانتهاء'}
];

const defaultRequests = [
 {id:'REQ-225739',service:'تجديد بطاقة الرقم القومي',date:'2026-12-20',status:'مكتمل',progress:100,payment:'فيزا',amount:180},
 {id:'REQ-225741',service:'تجديد رخصة القيادة',date:'2026-12-26',status:'قيد المراجعة',progress:50,payment:'نقدي',amount:250},
 {id:'REQ-225702',service:'تجديد جواز السفر',date:'2026-12-12',status:'مكتمل',progress:100,payment:'نقدي',amount:500}
];

const services = [
 {id:'renew-id',name:'تجديد بطاقة الرقم القومي',desc:'تقديم طلب تجديد بطاقة الرقم القومي ومتابعة حالة الإصدار.',fee:180,days:5,icon:'▣'},
 {id:'renew-license',name:'تجديد رخصة القيادة',desc:'استكمال بيانات تجديد رخصة القيادة ومراجعة الطلب.',fee:250,days:4,icon:'▤'},
 {id:'passport',name:'تجديد جواز السفر',desc:'طلب تجديد جواز السفر ومتابعة مراحل المعاملة.',fee:500,days:7,icon:'▧'},
 {id:'car-license',name:'تجديد رخصة السيارة',desc:'تجديد بيانات رخصة المركبة وإضافة موعد للاستلام.',fee:350,days:3,icon:'▥'},
 {id:'birth',name:'استخراج شهادة ميلاد',desc:'طلب إصدار شهادة ميلاد مميكنة بصورة تجريبية.',fee:60,days:2,icon:'▤'},
 {id:'address',name:'تحديث بيانات العنوان',desc:'تحديث بيانات محل الإقامة في الملف التجريبي.',fee:40,days:2,icon:'⌖'}
];

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('proactive_'+key)) ?? fallback;
  } catch {
    return fallback;
  }
}

let docs = load('docs', defaultDocs);
let requests = load('requests', defaultRequests);
let notices = load('notices', null) || [
 {id:1,title:'بطاقة الرقم القومي',body:'تنتهي صلاحية بطاقتك خلال 15 يوماً. يمكنك بدء طلب التجديد الآن.',date:'منذ ساعتين',type:'warning',read:false,service:'renew-id'},
 {id:2,title:'تذكير استباقي',body:'اقترب موعد تجديد رخصة السيارة. راجع بيانات الوثيقة.',date:'أمس',type:'info',read:false,service:'car-license'}
];

let currentPage='home';
let chosenService=null;
let formStep=1;
let draft={};
let toastTimer;

function save() {
  localStorage.setItem('proactive_docs',JSON.stringify(docs));
  localStorage.setItem('proactive_requests',JSON.stringify(requests));
  localStorage.setItem('proactive_notices',JSON.stringify(notices));
}

function toast(msg) {
  const el=$('#toast');
  el.textContent=msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('show'),2800);
}

function setPage(page) {
  currentPage=page;
  $('#sidebar').classList.remove('open');

  $$('.nav-link[data-page]').forEach(b =>
    b.classList.toggle('active',b.dataset.page===page)
  );

  const names={
    home:'الرئيسية',
    services:'الخدمات',
    documents:'وثائقي',
    requests:'طلباتي',
    notifications:'التنبيهات',
    employee:'بوابة الموظف',
    admin:'لوحة الإدارة',
    assistant:'المساعد الذكي'
  };

  $('#pageTitle').textContent=names[page]||'الرئيسية';
  renderPage();
  window.scrollTo({top:0,behavior:'smooth'});
}

function pageHeader(title,desc) {
  return `<div class="page-heading">
    <span class="eyebrow">المؤسسة الاستباقية</span>
    <h1>${title}</h1>
    <p>${desc}</p>
  </div>`;
}

function statusClass(s) {
  return s==='مكتمل'?'done':
    s==='قيد المراجعة'?'review':'pending';
}

function requestsTable(items) {
  if(!items.length)
    return '<div class="empty-state"><span>▤</span><p>لا توجد طلبات حتى الآن.</p></div>';

  return `<table>
    <thead>
      <tr>
        <th>رقم الطلب</th>
        <th>الخدمة</th>
        <th>التاريخ</th>
        <th>الحالة</th>
        <th>الإنجاز</th>
        <th>التفاصيل</th>
      </tr>
    </thead>
    <tbody>
      ${items.map(r=>`
        <tr>
          <td><b>${r.id}</b></td>
          <td>${r.service}</td>
          <td>${fmtDate(r.date)}</td>
          <td><span class="status ${statusClass(r.status)}">${r.status}</span></td>
          <td>
            <div style="display:flex;align-items:center;gap:7px">
              <div class="progress" style="width:65px;margin:0">
                <span style="width:${r.progress}%"></span>
              </div>
              ${r.progress}%
            </div>
          </td>
          <td><button class="text-link" onclick="showRequest('${r.id}')">عرض</button></td>
        </tr>
      `).join('')}
    </tbody>
  </table>`;
}

function reminderCards() {
  return docs
    .filter(d=>daysLeft(d.expiry)<=30)
    .sort((a,b)=>daysLeft(a.expiry)-daysLeft(b.expiry))
    .slice(0,4)
    .map(d=>`
      <div class="reminder-item">
        <span class="reminder-icon">${d.icon}</span>
        <div>
          <b>${d.name}</b>
          <small>تاريخ الانتهاء: ${fmtDate(d.expiry)}</small>
        </div>
        <span class="days">
          ${daysLeft(d.expiry)<=0?'منتهية':`خلال ${daysLeft(d.expiry)} يوم`}
        </span>
      </div>
    `).join('') || '<div class="empty-state">لا توجد وثائق قريبة الانتهاء.</div>';
}

function daysLeft(date) {
  return Math.ceil((new Date(date+'T23:59:59')-new Date())/86400000);
}

function renderHome() {
  return `
  <section class="welcome-row">
    <div>
      <div class="eyebrow"><span class="pulse"></span> خدمات حكومية أكثر ذكاءً</div>
      <h1>أهلاً بك، <span>عبدالله</span> 👋</h1>
      <p>نحن هنا لنجعل معاملاتك أسهل، ونذكّرك بما تحتاج إليه قبل فوات الأوان.</p>
    </div>
    <div class="welcome-date">
      <span>✧</span>
      <div><small>اليوم</small><b>${fmtDate(today)}</b></div>
    </div>
  </section>

  <section class="hero-banner">
    <div class="hero-copy">
      <span class="hero-tag">رعاية استباقية • تجربة رقمية</span>
      <h2>وداعاً للطوابير<br>والانتظار.. مرحباً<br><span>بالخدمات الاستباقية</span></h2>
      <p>منصة ذكية تتابع مواعيد صلاحية وثائقك الرسمية وتنبهك قبل انتهائها بخطوات بسيطة.</p>
      <div class="hero-actions">
        <button class="btn btn-primary" data-page="documents">استعراض وثائقي ←</button>
        <button class="btn btn-glass" data-page="services">اكتشف الخدمات</button>
      </div>
    </div>
    <div class="hero-art">
      <div class="orbit orbit-one"></div>
      <div class="orbit orbit-two"></div>
      <div class="digital-shield"><span>✓</span><small>حماية رقمية</small></div>
      <div class="float-card card-top"><span>◉</span><div><b>تنبيه استباقي</b><small>موعد تجديد قريب</small></div></div>
      <div class="float-card card-bottom"><span>✧</span><div><b>خدماتك في مكان واحد</b><small>متابعة • إنجاز • أمان</small></div></div>
      <div class="spark s1">✦</div>
      <div class="spark s2">✧</div>
    </div>
  </section>

  <section class="section-head">
    <div><span class="eyebrow">نظرة عامة</span><h2>ملخص حسابك</h2></div>
    <button class="text-link" data-page="requests">عرض كل الطلبات ←</button>
  </section>

  <section class="stats-grid">
    <article class="stat-card"><div class="stat-icon blue">▤</div><div><small>الوثائق المسجلة</small><strong>${docs.length}</strong><span class="stat-note">وثائق في حسابك</span></div></article>
    <article class="stat-card"><div class="stat-icon orange">◷</div><div><small>تحتاج إلى متابعة</small><strong>${docs.filter(d=>daysLeft(d.expiry)<=30).length}</strong><span class="stat-note warning-text">تذكيرات استباقية</span></div></article>
    <article class="stat-card"><div class="stat-icon green">✓</div><div><small>طلبات مكتملة</small><strong>${requests.filter(r=>r.status==='مكتمل').length}</strong><span class="stat-note">تم إنجازها بنجاح</span></div></article>
    <article class="stat-card"><div class="stat-icon purple">▣</div><div><small>طلبات قيد الإجراء</small><strong>${requests.filter(r=>r.status!=='مكتمل').length}</strong><span class="stat-note">نتابعها نيابة عنك</span></div></article>
  </section>

  <section class="dashboard-grid">
    <div class="panel">
      <div class="panel-heading">
        <div><span class="eyebrow">لا تدع موعداً يفوتك</span><h3>تنبيهات استباقية</h3></div>
        <span class="counter-pill">${docs.filter(d=>daysLeft(d.expiry)<=30).length} تنبيه</span>
      </div>
      <div class="reminder-list">${reminderCards()}</div>
      <button class="panel-footer-link" data-page="notifications">عرض جميع التنبيهات ←</button>
    </div>
    <div class="panel">
      <div class="panel-heading"><div><span class="eyebrow">ابدأ من هنا</span><h3>الخدمات الأكثر استخداماً</h3></div></div>
      <div class="quick-services">
        ${services.slice(0,4).map(s=>`
          <button data-service="${s.id}">
            <span class="service-icon">${s.icon}</span>
            <b>${s.name}</b>
            <small>تقديم طلب جديد ←</small>
          </button>
        `).join('')}
      </div>
    </div>
  </section>

  <section class="panel process-panel">
    <div class="panel-heading">
      <div><span class="eyebrow">متابعة مباشرة</span><h3>آخر طلباتك</h3></div>
      <button class="text-link" data-page="requests">السجل الكامل ←</button>
    </div>
    <div class="table-wrap">${requestsTable(requests.slice(0,4))}</div>
  </section>

  <footer class="footer">
    <span>© 2026 المؤسسة الاستباقية • نسخة تجريبية</span>
    <span>نحو مستقبل رقمي أكثر سهولة وأماناً <b>✦</b></span>
  </footer>`;
}

function renderServices() {
  return pageHeader('الخدمات الرقمية','اختر الخدمة التي تحتاج إليها وابدأ تقديم طلبك إلكترونياً.')
  + `<div class="notice-banner">✦ هذه الخدمات نموذج محاكاة تعليمي، ولا تمثل جهة حكومية أو بديلاً عن الإجراءات الرسمية.</div>
  <div class="cards-grid">
    ${services.map(s=>`
      <article class="service-card">
        <span class="service-icon">${s.icon}</span>
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
        <div class="meta">رسوم افتراضية: <b>${money(s.fee)}</b> • مدة تقديرية: ${s.days} أيام</div>
        <button class="btn btn-primary" onclick="startRequest('${s.id}')">ابدأ الطلب ←</button>
      </article>
    `).join('')}
  </div>`;
}

function renderDocuments() {
  return pageHeader('وثائقي ومستنداتي','تابع صلاحية وثائقك، واحصل على تنبيه استباقي قبل موعد الانتهاء.')
  + `<div class="notice-banner">◷ يتم احتساب الأيام المتبقية تلقائياً داخل هذه النسخة التجريبية.</div>
  <div class="doc-grid">
    ${docs.map(d=>{
      let left=daysLeft(d.expiry);
      return `
        <article class="doc-card">
          <div class="doc-top">
            <span class="doc-symbol">${d.icon}</span>
            <span class="expiry">${left<=30?'● تحتاج متابعة':'● سارية'}</span>
          </div>
          <h3>${d.name}</h3>
          <p>رقم الوثيقة: ${d.number}</p>
          <p>تاريخ الانتهاء: <b>${fmtDate(d.expiry)}</b></p>
          <div class="progress"><span style="width:${Math.max(5,Math.min(100,100-left/3))}%"></span></div>
          <div class="doc-actions">
            <button class="btn btn-primary btn-sm" onclick="startRequest('${serviceForDoc(d.name)}')">بدء التجديد</button>
            <button class="btn btn-outline btn-sm" onclick="editDocument('${d.id}')">تعديل البيانات</button>
          </div>
        </article>`;
    }).join('')}
  </div>
  <div style="margin-top:15px">
    <button class="btn btn-outline" onclick="addDocument()">＋ إضافة وثيقة تجريبية</button>
  </div>`;
}

function serviceForDoc(name) {
  return name.includes('القومي')?'renew-id':
    name.includes('القيادة')?'renew-license':
    name.includes('السفر')?'passport':
    name.includes('السيارة')?'car-license':'renew-id';
}

function renderRequests() {
  return pageHeader('طلباتي','سجل جميع معاملاتك وتابع مراحل الإنجاز والرسوم وطريقة الدفع.')
  + `<div class="panel">
    <div class="filter-row">
      <input id="requestSearch" placeholder="ابحث برقم الطلب أو اسم الخدمة..." oninput="filterRequests()">
      <select id="requestStatus" class="field" style="max-width:170px" onchange="filterRequests()">
        <option value="">كل الحالات</option>
        <option>قيد المراجعة</option>
        <option>مكتمل</option>
        <option>مرفوض</option>
      </select>
      <button class="btn btn-primary" onclick="setPage('services')">＋ طلب جديد</button>
    </div>
    <div class="table-wrap" id="requestsTable">${requestsTable(requests)}</div>
  </div>`;
}

function filterRequests() {
  let q=$('#requestSearch').value.toLowerCase();
  let s=$('#requestStatus').value;
  let list=requests.filter(r=>
    (r.id.toLowerCase().includes(q)||r.service.toLowerCase().includes(q))
    &&(!s||r.status===s)
  );
  $('#requestsTable').innerHTML=requestsTable(list);
}

function renderNotifications() {
  return pageHeader('مركز التنبيهات','تنبيهات ذكية مرتبطة بمواعيد وثائقك وتحديثات طلباتك.')
  + `<div class="panel">
    <div class="panel-heading">
      <h3>كل التنبيهات (${notices.length})</h3>
      <button class="text-link" onclick="markAllRead()">تحديد الكل كمقروء</button>
    </div>
    <div class="reminder-list">
      ${notices.map(n=>`
        <div class="reminder-item" style="align-items:flex-start">
          <span class="reminder-icon">${n.type==='warning'?'⚠':'✧'}</span>
          <div style="flex:1">
            <b>${n.title} ${n.read?'':'<span style="color:#168cc0">● جديد</span>'}</b>
            <small style="font-size:10px;line-height:1.9">${n.body}</small>
            <small>${n.date}</small>
          </div>
          <button class="btn btn-outline btn-sm" onclick="${n.service?`startRequest('${n.service}')`:`markRead(${n.id})`}">${n.service?'اتخذ إجراء':'تم'}</button>
        </div>
      `).join('')}
    </div>
  </div>`;
}

function renderEmployee() {
  let open=requests.filter(r=>r.status!=='مكتمل');
  return pageHeader('بوابة الموظف','واجهة تجريبية لمراجعة طلبات المواطنين وتحديث مراحل المعالجة.')
  + `<div class="notice-banner">⚙️ وضع الموظف تجريبي: أي تحديث تجريه سيظهر مباشرة في سجل المواطن داخل هذا المتصفح.</div>
  <div class="stats-grid">
    <article class="stat-card"><div class="stat-icon blue">▤</div><div><small>إجمالي الطلبات</small><strong>${requests.length}</strong></div></article>
    <article class="stat-card"><div class="stat-icon orange">◷</div><div><small>تحتاج مراجعة</small><strong>${open.length}</strong></div></article>
    <article class="stat-card"><div class="stat-icon green">✓</div><div><small>مكتملة</small><strong>${requests.length-open.length}</strong></div></article>
    <article class="stat-card"><div class="stat-icon purple">♧</div><div><small>وثائق المواطنين</small><strong>${docs.length}</strong></div></article>
  </div>
  <div class="panel" style="margin-top:15px">
    <div class="panel-heading"><h3>إدارة الطلبات</h3><span class="counter-pill">بيانات محلية تجريبية</span></div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>رقم الطلب</th><th>المواطن</th><th>الخدمة</th><th>الحالة</th><th>تحديث الحالة</th></tr></thead>
        <tbody>
          ${requests.map(r=>`
            <tr>
              <td><b>${r.id}</b></td>
              <td>عبدالله سعيد</td>
              <td>${r.service}</td>
              <td><span class="status ${statusClass(r.status)}">${r.status}</span></td>
              <td>
                <select class="field" style="padding:5px;width:145px" onchange="updateRequest('${r.id}',this.value)">
                  <option ${r.status==='قيد المراجعة'?'selected':''}>قيد المراجعة</option>
                  <option ${r.status==='جارٍ التنفيذ'?'selected':''}>جارٍ التنفيذ</option>
                  <option ${r.status==='مكتمل'?'selected':''}>مكتمل</option>
                  <option ${r.status==='مرفوض'?'selected':''}>مرفوض</option>
                </select>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

function renderAdmin() {
  return pageHeader('لوحة الإدارة','نظرة عامة على أداء المنصة والطلبات والخدمات في النموذج التجريبي.')
  + `<div class="stats-grid">
    <article class="stat-card"><div class="stat-icon blue">♙</div><div><small>المواطنون المسجلون</small><strong>1,284</strong><span class="stat-note">بيانات عرض توضيحية</span></div></article>
    <article class="stat-card"><div class="stat-icon orange">◷</div><div><small>الطلبات المفتوحة</small><strong>${requests.filter(r=>r.status!=='مكتمل').length+126}</strong><span class="stat-note">بيانات عرض توضيحية</span></div></article>
    <article class="stat-card"><div class="stat-icon green">✓</div><div><small>معدل الإنجاز</small><strong>94%</strong><span class="stat-note">مؤشر افتراضي</span></div></article>
    <article class="stat-card"><div class="stat-icon purple">▦</div><div><small>الخدمات المتاحة</small><strong>${services.length}</strong><span class="stat-note">خدمات داخل النموذج</span></div></article>
  </div>
  <div class="dashboard-grid">
    <div class="panel">
      <div class="panel-heading"><h3>حالة الطلبات</h3><span class="counter-pill">مؤشرات افتراضية</span></div>
      ${[['مكتمل',72,'#16a77c'],['قيد المراجعة',20,'#e7a13b'],['جارٍ التنفيذ',8,'#367bd4']].map(x=>`
        <div style="margin:17px 0">
          <div style="display:flex;justify-content:space-between;font-size:11px"><b>${x[0]}</b><span>${x[1]}%</span></div>
          <div class="progress"><span style="width:${x[1]}%;background:${x[2]}"></span></div>
        </div>
      `).join('')}
    </div>
    <div class="panel">
      <div class="panel-heading"><h3>إعدادات النموذج</h3></div>
      <p class="muted" style="font-size:11px;line-height:2">
        يمكنك تجربة المنصة دون خادم أو قاعدة بيانات. جميع حسابات المواطنين والطلبات والدفع محفوظة محلياً على هذا المتصفح فقط.
      </p>
      <button class="btn btn-outline" onclick="exportData()">↓ تصدير بيانات التجربة JSON</button>
      <button class="btn btn-outline" style="margin-right:6px" onclick="resetDemo()">إعادة ضبط البيانات</button>
    </div>
  </div>
  <div class="panel" style="margin-top:15px">
    <div class="panel-heading"><h3>آخر الطلبات</h3></div>
    <div class="table-wrap">${requestsTable(requests)}</div>
  </div>`;
}

function renderAssistant() {
  return pageHeader('المساعد الذكي','اسأل عن الوثائق والخدمات وطريقة متابعة طلباتك.')
  + `<div class="assistant-box">
    <span class="hero-tag">✦ مساعد المؤسسة الاستباقية</span>
    <h2>كيف يمكنني مساعدتك؟</h2>
    <p>أنا مساعد تجريبي أساعدك في الوصول للخدمات ومعرفة الوثائق التي اقترب موعد انتهائها.</p>
    <div class="chat-log" id="chatLog">
      <div class="chat-message bot">أهلاً بك! يمكنني مساعدتك في معرفة الوثائق القريبة من الانتهاء أو الوصول إلى خدمة مناسبة. كيف أساعدك؟</div>
    </div>
    <div class="chat-input">
      <input id="chatInput" placeholder="اكتب سؤالك هنا..." onkeydown="if(event.key==='Enter')sendChat()">
      <button class="btn btn-primary" onclick="sendChat()">إرسال</button>
    </div>
    <div class="small-note" style="color:#9fb5cc;margin-top:10px">
      هذا مساعد محاكاة ولا يستخدم ذكاءً اصطناعياً متصلاً أو بيانات حكومية.
    </div>
  </div>`;
}

function renderPage() {
  const pages={
    home:renderHome,
    services:renderServices,
    documents:renderDocuments,
    requests:renderRequests,
    notifications:renderNotifications,
    employee:renderEmployee,
    admin:renderAdmin,
    assistant:renderAssistant
  };

  $('#pageContent').innerHTML=(pages[currentPage]||renderHome)();
  bindDynamic();
}

function bindDynamic() {
  $$('[data-page]').forEach(b=>b.onclick=()=>setPage(b.dataset.page));
  $$('[data-service]').forEach(b=>b.onclick=()=>startRequest(b.dataset.service));
  $('#navNoticeCount').textContent=notices.filter(n=>!n.read).length;
  $('#sideName').textContent='عبدالله سعيد';
}

function openModal(html) {
  $('#modal').innerHTML=html;
  $('#modalBackdrop').classList.add('show');
}

function closeModal() {
  $('#modalBackdrop').classList.remove('show');
}

function startRequest(id) {
  chosenService=services.find(s=>s.id===id)||services[0];
  formStep=1;
  draft={};
  renderRequestModal();
}

function renderRequestModal() {
  let s=chosenService;
  let body='';

  if(formStep===1) {
    body=`
      <div class="stepper">
        <div class="step active">1. البيانات الشخصية</div>
        <div class="step">2. تفاصيل الطلب</div>
        <div class="step">3. الدفع</div>
      </div>
      <div class="form-grid">
        <div class="field">
          <label>الاسم بالكامل</label>
          <input id="fullName" value="عبدالله سعيد عبدالله">
        </div>
        <div class="field">
          <label>الرقم القومي (بيانات وهمية)</label>
          <input id="nationalId" maxlength="14" value="29801011234567">
        </div>
        <div class="field">
          <label>رقم الهاتف</label>
          <input id="phone" value="01000000000">
        </div>
        <div class="field">
          <label>البريد الإلكتروني</label>
          <input id="email" type="email" value="demo@example.com">
        </div>
        <div class="field full">
          <label>العنوان</label>
          <input id="address" value="الإسكندرية - مصر">
        </div>
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" onclick="nextRequestStep()">التالي: تفاصيل الطلب ←</button>
      </div>`;
  }

  else if(formStep===2) {
    body=`
      <div class="stepper">
        <div class="step">1. البيانات الشخصية</div>
        <div class="step active">2. تفاصيل الطلب</div>
        <div class="step">3. الدفع</div>
      </div>
      <div class="notice-banner">
        الخدمة المختارة: <b>${s.name}</b> — الرسوم الافتراضية: <b>${money(s.fee)}</b>
      </div>
      <div class="form-grid">
        <div class="field">
          <label>نوع الطلب</label>
          <select id="requestType">
            <option>تجديد</option>
            <option>إصدار لأول مرة</option>
            <option>بدل فاقد</option>
          </select>
        </div>
        <div class="field">
          <label>مكتب الخدمة الافتراضي</label>
          <select id="office">
            <option>مركز الخدمات - الإسكندرية</option>
            <option>مركز الخدمات - القاهرة</option>
            <option>مركز الخدمات - الجيزة</option>
          </select>
        </div>
        <div class="field">
          <label>موعد الحضور المقترح</label>
          <input type="date" id="appointment" min="${new Date().toISOString().slice(0,10)}"
          value="${new Date(Date.now()+3*86400000).toISOString().slice(0,10)}">
        </div>
        <div class="field">
          <label>طريقة استلام المستند</label>
          <select id="delivery">
            <option>الاستلام من المكتب</option>
            <option>توصيل تجريبي</option>
          </select>
        </div>
        <div class="field full">
          <label>ملاحظات إضافية (اختياري)</label>
          <textarea id="notes" rows="2" placeholder="أضف أي ملاحظات..."></textarea>
        </div>
        <div class="field full">
          <label>
            <input type="checkbox" id="confirmInfo" checked style="width:auto">
            أقر بأن البيانات المدخلة تجريبية وصحيحة لأغراض العرض.
          </label>
        </div>
      </div>
      <div class="form-actions">
        <button class="btn btn-outline" onclick="formStep=1;renderRequestModal()">رجوع</button>
        <button class="btn btn-primary" onclick="nextRequestStep()">التالي: الدفع ←</button>
      </div>`;
  }

  else {
    body=`
      <div class="stepper">
        <div class="step">1. البيانات الشخصية</div>
        <div class="step">2. تفاصيل الطلب</div>
        <div class="step active">3. الدفع</div>
      </div>

      <div class="notice-banner">
        إجمالي الرسوم التجريبية: <b>${money(s.fee)}</b>.
        لن يتم خصم أي أموال حقيقية.
      </div>

      <div class="field">
        <label>اختر طريقة الدفع</label>
        <div class="payment-options">
          <label class="payment-option selected">
            <input type="radio" name="payment" value="cash" checked onchange="toggleCardFields()">
            <span><b>الدفع النقدي</b><small>الدفع عند الحضور للمكتب</small></span>
          </label>
          <label class="payment-option">
            <input type="radio" name="payment" value="visa" onchange="toggleCardFields()">
            <span><b>بطاقة فيزا تجريبية</b><small>محاكاة دفع دون اتصال بنكي</small></span>
          </label>
        </div>
      </div>

      <div id="cardFields" style="display:none;margin-top:14px">
        <div class="notice-banner">
          بيانات بطاقة وهمية للاختبار فقط. استخدم أي أرقام تجريبية ولا تدخل بيانات بطاقة حقيقية.
        </div>
        <div class="form-grid">
          <div class="field full">
            <label>اسم حامل البطاقة</label>
            <input id="cardName" placeholder="الاسم كما يظهر على البطاقة">
          </div>
          <div class="field full">
            <label>رقم البطاقة التجريبي</label>
            <input id="cardNumber" inputmode="numeric" maxlength="19" placeholder="0000 0000 0000 0000">
          </div>
          <div class="field">
            <label>تاريخ الانتهاء</label>
            <input id="cardExpiry" placeholder="MM/YY" maxlength="5">
          </div>
          <div class="field">
            <label>رمز CVV تجريبي</label>
            <input id="cardCvv" inputmode="numeric" maxlength="3" placeholder="123">
          </div>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn btn-outline" onclick="formStep=2;renderRequestModal()">رجوع</button>
        <button class="btn btn-primary" onclick="submitRequest()">تأكيد الطلب والدفع التجريبي ✓</button>
      </div>`;
  }

  openModal(`
    <div class="modal-head">
      <h2>تقديم طلب: ${s.name}</h2>
      <button class="close-modal" onclick="closeModal()">×</button>
    </div>
    ${body}
    <p class="small-note">
      تنويه: منصة عرض تجريبية مستقلة، لا تتصل بجهة حكومية أو شركة دفع أو قاعدة بيانات خارجية.
    </p>
  `);
}

function nextRequestStep() {
  if(formStep===1) {
    let name=$('#fullName').value.trim();
    let nid=$('#nationalId').value.trim();
    let phone=$('#phone').value.trim();

    if(!name||nid.length!==14||!/^01\d{9}$/.test(phone)) {
      toast('راجع الاسم والرقم القومي (14 رقمًا) ورقم الهاتف (11 رقمًا).');
      return;
    }

    draft={
      name,
      nid,
      phone,
      email:$('#email').value,
      address:$('#address').value
    };

    formStep=2;
    renderRequestModal();
  }

  else if(formStep===2) {
    if(!$('#confirmInfo').checked) {
      toast('يرجى تأكيد أن البيانات تجريبية.');
      return;
    }

    draft.type=$('#requestType').value;
    draft.office=$('#office').value;
    draft.appointment=$('#appointment').value;
    draft.delivery=$('#delivery').value;
    draft.notes=$('#notes').value;

    formStep=3;
    renderRequestModal();
  }
}

function toggleCardFields() {
  let visa=$('input[name="payment"]:checked').value==='visa';
  $('#cardFields').style.display=visa?'block':'none';

  $$('.payment-option').forEach(x=>
    x.classList.toggle('selected',x.querySelector('input').checked)
  );
}

function submitRequest() {
  let payment=$('input[name="payment"]:checked').value;

  if(payment==='visa') {
    let num=$('#cardNumber').value.replace(/\s/g,'');

    if(
      $('#cardName').value.trim().length<3 ||
      num.length<12 ||
      $('#cardExpiry').value.trim().length<4 ||
      $('#cardCvv').value.trim().length<3
    ) {
      toast('أدخل بيانات بطاقة تجريبية مكتملة.');
      return;
    }
  }

  let id='REQ-'+Math.floor(100000+Math.random()*899999);

  let req={
    id,
    service:chosenService.name,
    date:new Date().toISOString().slice(0,10),
    status:'قيد المراجعة',
    progress:25,
    payment:payment==='visa'?'فيزا تجريبية':'نقدي عند الحضور',
    amount:chosenService.fee,
    details:draft
  };

  requests.unshift(req);

  notices.unshift({
    id:Date.now(),
    title:'تم استلام طلبك',
    body:`تم إنشاء الطلب ${id} لخدمة ${chosenService.name}. يمكنك متابعة حالته من صفحة طلباتي.`,
    date:'الآن',
    type:'info',
    read:false
  });

  save();
  closeModal();
  toast(`تم إنشاء الطلب التجريبي بنجاح: ${id}`);
  setPage('requests');
  setTimeout(()=>showRequest(id),250);
}

function showRequest(id) {
  let r=requests.find(x=>x.id===id);
  if(!r)return;

  openModal(`
    <div class="modal-head">
      <h2>تفاصيل الطلب</h2>
      <button class="close-modal" onclick="closeModal()">×</button>
    </div>
    <div class="notice-banner">رقم الطلب: <b>${r.id}</b></div>
    <h3 style="font-size:14px">${r.service}</h3>
    <p class="muted" style="font-size:11px">تاريخ التقديم: ${fmtDate(r.date)}</p>
    <div style="display:flex;justify-content:space-between;font-size:11px">
      <b>نسبة الإنجاز</b><b>${r.progress}%</b>
    </div>
    <div class="progress"><span style="width:${r.progress}%"></span></div>
    <p style="font-size:11px">
      الحالة: <span class="status ${statusClass(r.status)}">${r.status}</span>
    </p>
    <p style="font-size:11px">طريقة الدفع: ${r.payment} • الرسوم: ${money(r.amount)}</p>
    <div class="notice-banner">
      ${r.status==='مكتمل'?'اكتملت المعاملة التجريبية.':'الطلب قيد المعالجة في النظام التجريبي، وسيظهر أي تحديث هنا.'}
    </div>
    <button class="btn btn-primary" onclick="closeModal()">إغلاق</button>
  `);
}

function updateRequest(id,status) {
  let r=requests.find(x=>x.id===id);
  if(!r)return;

  r.status=status;
  r.progress=status==='مكتمل'?100:
    status==='جارٍ التنفيذ'?75:
    status==='مرفوض'?0:50;

  notices.unshift({
    id:Date.now(),
    title:'تحديث حالة الطلب',
    body:`تم تحديث الطلب ${id} إلى: ${status}.`,
    date:'الآن',
    type:'info',
    read:false
  });

  save();
  toast('تم تحديث حالة الطلب.');
  renderPage();
}

function markAllRead() {
  notices=notices.map(n=>({...n,read:true}));
  save();
  renderPage();
  toast('تم تحديد التنبيهات كمقروءة.');
}

function markRead(id) {
  notices=notices.map(n=>n.id===id?{...n,read:true}:n);
  save();
  renderPage();
}

function editDocument(id) {
  let d=docs.find(x=>x.id===id);

  openModal(`
    <div class="modal-head">
      <h2>تعديل بيانات الوثيقة</h2>
      <button class="close-modal" onclick="closeModal()">×</button>
    </div>
    <div class="form-grid">
      <div class="field full">
        <label>اسم الوثيقة</label>
        <input id="editDocName" value="${d.name}">
      </div>
      <div class="field">
        <label>رقم الوثيقة</label>
        <input id="editDocNumber" value="${d.number}">
      </div>
      <div class="field">
        <label>تاريخ الانتهاء</label>
        <input id="editDocExpiry" type="date" value="${d.expiry}">
      </div>
    </div>
    <div class="form-actions">
      <button class="btn btn-primary" onclick="saveDocument('${id}')">حفظ التعديلات</button>
    </div>
  `);
}

function saveDocument(id) {
  let d=docs.find(x=>x.id===id);
  d.name=$('#editDocName').value;
  d.number=$('#editDocNumber').value;
  d.expiry=$('#editDocExpiry').value;

  save();
  closeModal();
  renderPage();
  toast('تم حفظ بيانات الوثيقة محلياً.');
}

function addDocument() {
  openModal(`
    <div class="modal-head">
      <h2>إضافة وثيقة تجريبية</h2>
      <button class="close-modal" onclick="closeModal()">×</button>
    </div>
    <div class="form-grid">
      <div class="field">
        <label>اسم الوثيقة</label>
        <input id="newDocName" placeholder="مثال: بطاقة الرقم القومي">
      </div>
      <div class="field">
        <label>رقم الوثيقة الوهمي</label>
        <input id="newDocNumber" placeholder="رقم تجريبي">
      </div>
      <div class="field full">
        <label>تاريخ الانتهاء</label>
        <input id="newDocExpiry" type="date">
      </div>
    </div>
    <div class="form-actions">
      <button class="btn btn-primary" onclick="saveNewDocument()">إضافة الوثيقة</button>
    </div>
  `);
}

function saveNewDocument() {
  let name=$('#newDocName').value.trim();
  let number=$('#newDocNumber').value.trim();
  let expiry=$('#newDocExpiry').value;

  if(!name||!number||!expiry) {
    toast('أكمل جميع البيانات.');
    return;
  }

  docs.push({
    id:'D-'+Date.now(),
    name,
    number,
    expiry,
    icon:'▤',
    status:'سارية'
  });

  save();
  closeModal();
  renderPage();
  toast('تمت إضافة الوثيقة التجريبية.');
}

function sendChat() {
  let input=$('#chatInput');
  let q=input.value.trim();
  if(!q)return;

  let log=$('#chatLog');

  log.insertAdjacentHTML('beforeend',`<div class="chat-message user"></div>`);
  log.lastElementChild.textContent=q;

  let ans='يمكنك استعراض الخدمات من صفحة الخدمات، أو متابعة معاملاتك من صفحة طلباتي.';

  if(/بطاق|هوية|قومي/.test(q))
    ans='يمكنك اختيار خدمة تجديد بطاقة الرقم القومي من صفحة الخدمات، ثم استكمال بيانات الطلب واختيار الدفع النقدي أو محاكاة الفيزا.';
  else if(/انتهاء|وثائق|مستند/.test(q))
    ans=`لديك ${docs.filter(d=>daysLeft(d.expiry)<=30).length} وثيقة تحتاج إلى متابعة خلال 30 يوماً. افتح صفحة وثائقي لمعرفة التفاصيل.`;
  else if(/طلب|متابع/.test(q))
    ans='افتح صفحة طلباتي وابحث برقم الطلب، وستظهر لك الحالة ونسبة الإنجاز وطريقة الدفع.';

  setTimeout(()=>{
    log.insertAdjacentHTML('beforeend','<div class="chat-message bot"></div>');
    log.lastElementChild.textContent=ans;
    log.scrollTop=log.scrollHeight;
  },250);

  input.value='';
  log.scrollTop=log.scrollHeight;
}

function exportData() {
  let data={
    docs,
    requests,
    notices,
    exportedAt:new Date().toISOString(),
    note:'Demo data only'
  };

  let a=document.createElement('a');
  a.href=URL.createObjectURL(
    new Blob([JSON.stringify(data,null,2)],{type:'application/json'})
  );
  a.download='proactive-demo-data.json';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('تم تجهيز ملف بيانات التجربة.');
}

function resetDemo() {
  if(!confirm('هل تريد إعادة بيانات التجربة إلى حالتها الأصلية؟'))return;

  ['docs','requests','notices'].forEach(k=>
    localStorage.removeItem('proactive_'+k)
  );

  docs=load('docs',defaultDocs);
  requests=load('requests',defaultRequests);

  notices=load('notices',null)||[
    {
      id:1,
      title:'بطاقة الرقم القومي',
      body:'تنتهي صلاحية بطاقتك خلال 15 يوماً. يمكنك بدء طلب التجديد الآن.',
      date:'منذ ساعتين',
      type:'warning',
      read:false,
      service:'renew-id'
    },
    {
      id:2,
      title:'تذكير استباقي',
      body:'اقترب موعد تجديد رخصة السيارة. راجع بيانات الوثيقة.',
      date:'أمس',
      type:'info',
      read:false,
      service:'car-license'
    }
  ];

  save();
  setPage('home');
  toast('تمت إعادة ضبط بيانات العرض.');
}

$('#resetDemo').addEventListener('click',resetDemo);

$('#menuToggle').addEventListener('click',()=>
  $('#sidebar').classList.toggle('open')
);

$('#modalBackdrop').addEventListener('click',e=>{
  if(e.target.id==='modalBackdrop')closeModal();
});

document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeModal();
});

$('#todayText').textContent=fmtDate(today);
$('#welcomeDate').textContent=fmtDate(today);

setPage('home');
