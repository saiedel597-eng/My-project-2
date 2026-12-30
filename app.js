
const KEY = 'haweyati_demo_v1';

const seed = {
    users: [
        {
            id: 'GOV-001',
            name: 'وزارة الخدمات الحكومية',
            email: 'gov@demo.local',
            password: '123456',
            role: 'government',
            status: 'معتمد',
            org: 'الجهة التجريبية'
        },
        {
            id: 'EMP-001',
            name: 'موظف تجريبي',
            email: 'employee@demo.local',
            password: '123456',
            role: 'employee',
            status: 'نشط',
            org: 'الجهة التجريبية'
        },
        {
            id: 'CIT-001',
            name: 'مواطن تجريبي',
            email: 'citizen@demo.local',
            password: '123456',
            role: 'citizen',
            status: 'نشط'
        }
    ],
    requests: [],
    audit: []
};

function db() {
    let data = JSON.parse(localStorage.getItem(KEY) || 'null');

    if (!data) {
        data = seed;
        save(data);
    }

    return data;
}

function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
}

function current() {
    return JSON.parse(
        sessionStorage.getItem('haweyati_session') || 'null'
    );
}

function toast(message) {
    const element = document.createElement('div');
    element.className = 'toast';
    element.textContent = message;

    document.body.append(element);

    setTimeout(() => element.remove(), 2600);
}

function log(action, details = '') {
    const data = db();
    const user = current();

    data.audit.unshift({
        time: new Date().toLocaleString('ar-EG'),
        actor: user?.name || 'زائر',
        role: user?.role || 'زائر',
        action,
        details
    });

    save(data);
}

function login(email, password, role) {
    const data = db();

    const user = data.users.find(item =>
        item.email === email &&
        item.password === password &&
        item.role === role &&
        item.status !== 'بانتظار الاعتماد'
    );

    if (!user) {
        toast('بيانات الدخول غير صحيحة أو الحساب غير معتمد');
        return;
    }

    sessionStorage.setItem(
        'haweyati_session',
        JSON.stringify(user)
    );

    log('تسجيل الدخول', 'دخول ناجح');

    location.href =
        user.role === 'citizen'
            ? 'citizen.html'
            : 'dashboard.html';
}

function logout() {
    log('تسجيل الخروج');

    sessionStorage.removeItem('haweyati_session');

    location.href = 'login.html';
}

function guard(roles) {
    const user = current();

    if (!user) {
        location.href = 'login.html';
        return null;
    }

    if (roles && !roles.includes(user.role)) {
        toast('ليس لديك صلاحية لهذه الصفحة');
        location.href = 'index.html';
        return null;
    }

    return user;
}

function nav() {
    const user = current();

    return `
    <div class="topbar">
        <span>منصة وطنية تجريبية للتحقق من الهوية الرقمية</span>
        <span>نسخة عرض غير مرتبطة بجهة حكومية</span>
    </div>

    <nav class="navbar">

        <a class="brand" href="index.html">
            <span class="brand-mark">هـ</span>
            <span>
                هويتي الرقمية
                <small style="display:block;font-size:10px;color:#718096">
                    المنصة الوطنية الموحدة
                </small>
            </span>
        </a>

        <div class="navlinks">
            <a href="index.html">الرئيسية</a>
            <a href="services.html">الخدمات</a>
            <a href="verify.html">التحقق التجريبي</a>
            <a href="citizen.html">ملفي الرقمي</a>

            ${
                user
                ? `
                    <a href="${user.role === 'citizen'
                        ? 'citizen.html'
                        : 'dashboard.html'}">لوحتي</a>
                    <a href="#" onclick="logout()">خروج</a>
                `
                : `
                    <a href="login.html">تسجيل الدخول</a>
                    <a href="register.html">إنشاء حساب</a>
                `
            }
        </div>

    </nav>`;
}

function footer() {
    return `
    <footer class="footer">
        <strong>هويتي الرقمية</strong>
        <br>
        نموذج أولي تعليمي لا يتصل بأي جهة حكومية.
        <br>
        جميع البيانات والحسابات وعمليات التحقق تجريبية ومحلية.
    </footer>`;
}

const page = document.body.dataset.page;

document.getElementById('site-nav').innerHTML = nav();
document.getElementById('site-footer').innerHTML = footer();

function pageTitle(title, subtitle) {
    return `
    <header class="pagehead">
        <div class="container" style="margin:0 auto">
            <h1>${title}</h1>
            <p>${subtitle}</p>
        </div>
    </header>`;
}

function card(icon, title, description, link) {
    return `
    <a class="card" href="${link}">
        <div class="iconbox">${icon}</div>
        <h3>${title}</h3>
        <p>${description}</p>
    </a>`;
}

/* الصفحة الرئيسية */

function renderHome() {
    document.getElementById('app').innerHTML = `
    <main class="container">

        <section class="hero">

            <div>
                <span class="eyebrow" style="color:#9fe7f3">
                    هوية رقمية • تحقق آمن • خدمات مترابطة
                </span>

                <h1>هويتك الرقمية، بوابتك للخدمات</h1>

                <p>
                    منصة تجريبية لتنظيم حسابات الجهات الحكومية
                    والموظفين والمواطنين، وإدارة طلبات التحقق
                    من الهوية ضمن صلاحيات محددة.
                </p>

                <div class="actions">
                    <a class="btn light" href="login.html">
                        تسجيل الدخول
                    </a>

                    <a class="btn" href="register.html">
                        إنشاء حساب تجريبي
                    </a>
                </div>
            </div>

            <div class="hero-art">
                ⌁
                <div style="font-size:18px;font-weight:700">
                    هوية موثوقة وخدمات رقمية
                </div>
                <div style="font-size:13px;color:#d8efff">
                    إصبع • عين • موافقات
                </div>
            </div>

        </section>

        <div class="section-title">
            <h2>بوابات المنصة</h2>
        </div>

        <div class="role-grid">

            ${card('🏛️','الجهات الحكومية',
                'إدارة الطلبات والخدمات','login.html')}

            ${card('👨‍💼','الموظف الحكومي',
                'مراجعة الطلبات المصرح بها','login.html')}

            ${card('🪪','المواطن',
                'إدارة الملف الرقمي','login.html')}

        </div>

        <div class="section-title">
            <h2>الخدمات الأساسية</h2>
        </div>

        <div class="grid">

            ${card('🪪','الملف الرقمي',
                'عرض بيانات المواطن التجريبية','citizen.html')}

            ${card('☝️','التحقق البيومتري',
                'محاكاة بصمة الإصبع والعين','verify.html')}

            ${card('📋','سجل العمليات',
                'متابعة الأنشطة التجريبية','audit.html')}

        </div>

        <div class="notice warn">
            نسخة تجريبية فقط. لا تستخدم بيانات شخصية حقيقية
            أو صور بصمات حقيقية.
        </div>

    </main>`;
}

/* تسجيل الدخول */

function renderLogin() {

    document.getElementById('app').innerHTML =
        pageTitle(
            'تسجيل الدخول',
            'اختر نوع الحساب وأدخل بيانات الدخول'
        ) +

        `
        <main class="container">

            <div class="panel" style="max-width:650px;margin:auto">

                <form id="loginForm" class="form-grid">

                    <div class="field full">
                        <label>نوع الحساب</label>

                        <select name="role" required>
                            <option value="government">جهة حكومية</option>
                            <option value="employee">موظف حكومي</option>
                            <option value="citizen">مواطن</option>
                        </select>
                    </div>

                    <div class="field full">
                        <label>البريد الإلكتروني</label>
                        <input name="email" type="email" required>
                    </div>

                    <div class="field full">
                        <label>كلمة المرور</label>
                        <input name="password" type="password" required>
                    </div>

                    <div class="field full">
                        <button class="btn" type="submit">
                            دخول آمن
                        </button>
                    </div>

                </form>

                <div class="notice">
                    حسابات العرض:
                    <br>
                    gov@demo.local
                    <br>
                    employee@demo.local
                    <br>
                    citizen@demo.local
                    <br>
                    كلمة المرور: 123456
                </div>

            </div>

        </main>`;

    document.getElementById('loginForm').onsubmit = event => {
        event.preventDefault();

        const form = new FormData(event.target);

        login(
            form.get('email'),
            form.get('password'),
            form.get('role')
        );
    };
}

/* إنشاء حساب */

function renderRegister() {

    document.getElementById('app').innerHTML =
        pageTitle(
            'إنشاء حساب تجريبي',
            'تسجيل جهة أو مواطن في بيئة العرض'
        ) +

        `
        <main class="container">

            <div class="panel">

                <form id="regForm" class="form-grid">

                    <div class="field">
                        <label>نوع الحساب</label>

                        <select name="role">
                            <option value="citizen">مواطن</option>
                            <option value="government">جهة حكومية</option>
                        </select>
                    </div>

                    <div class="field">
                        <label>الاسم أو اسم الجهة</label>
                        <input name="name" required>
                    </div>

                    <div class="field">
                        <label>البريد الإلكتروني</label>
                        <input name="email" type="email" required>
                    </div>

                    <div class="field">
                        <label>كلمة المرور</label>
                        <input name="password"
                               type="password"
                               minlength="6"
                               required>
                    </div>

                    <div class="field full">
                        <label>الجهة التابعة (اختياري)</label>
                        <input name="org">
                    </div>

                    <div class="field full">
                        <button class="btn">إنشاء الحساب</button>
                    </div>

                </form>

                <div class="notice warn">
                    حساب الجهة يحتاج اعتماداً من مسؤول المنصة.
                </div>

            </div>

        </main>`;

    document.getElementById('regForm').onsubmit = event => {

        event.preventDefault();

        const form = new FormData(event.target);
        const data = db();
        const role = form.get('role');
        const email = form.get('email');

        if (data.users.some(user => user.email === email)) {
            toast('البريد الإلكتروني مستخدم بالفعل');
            return;
        }

        const user = {
            id: (role === 'citizen' ? 'CIT-' : 'GOV-')
                + Date.now(),

            name: form.get('name'),
            email,
            password: form.get('password'),
            role,

            status: role === 'government'
                ? 'بانتظار الاعتماد'
                : 'نشط',

            org: form.get('org')
        };

        data.users.push(user);
        save(data);

        toast('تم إنشاء الحساب التجريبي');

        location.href = 'login.html';
    };
}

/* لوحة الجهة والموظف */

function renderDashboard() {

    const user = guard(['government','employee']);

    if (!user) return;

    const data = db();
    const requests = data.requests;

    document.getElementById('app').innerHTML =

        pageTitle(
            user.role === 'government'
                ? 'لوحة تحكم الجهة الحكومية'
                : 'لوحة الموظف الحكومي',

            'مرحباً ' + user.name
        ) +

        `
        <main class="container">

            <div class="stats">

                <div class="stat">
                    <strong>${requests.length}</strong>
                    <span>إجمالي الطلبات</span>
                </div>

                <div class="stat">
                    <strong>
                        ${requests.filter(x =>
                            x.status === 'قيد المراجعة').length}
                    </strong>
                    <span>قيد المراجعة</span>
                </div>

                <div class="stat">
                    <strong>
                        ${requests.filter(x =>
                            x.status === 'مكتمل').length}
                    </strong>
                    <span>طلبات مكتملة</span>
                </div>

                <div class="stat">
                    <strong>
                        ${data.users.filter(x =>
                            x.role === 'citizen').length}
                    </strong>
                    <span>المواطنون</span>
                </div>

            </div>

            <div class="section-title">
                <h2>إدارة الطلبات</h2>
                <a class="btn small" href="services.html">
                    الخدمات
                </a>
            </div>

            <div class="table-wrap">

                <table>
                    <thead>
                        <tr>
                            <th>رقم الطلب</th>
                            <th>المواطن</th>
                            <th>الخدمة</th>
                            <th>الحالة</th>
                            <th>الإجراء</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${
                            requests.length
                            ? requests.map(request => `
                                <tr>
                                    <td>${request.id}</td>
                                    <td>${request.name}</td>
                                    <td>${request.service}</td>
                                    <td>${request.status}</td>
                                    <td>
                                        ${
                                            user.role === 'employee'
                                            ? `<button class="btn small"
                                                onclick="updateReq('${request.id}')">
                                                استكمال المراجعة
                                               </button>`
                                            : '—'
                                        }
                                    </td>
                                </tr>
                            `).join('')
                            : `
                                <tr>
                                    <td colspan="5" class="empty">
                                        لا توجد طلبات حالياً.
                                    </td>
                                </tr>
                            `
                        }

                    </tbody>
                </table>

            </div>

            <div class="grid two" style="margin-top:18px">

                ${card('👥','الموظفون والصلاحيات',
                    'عرض الحسابات والأدوار','admin.html')}

                ${card('🧾','سجل العمليات',
                    'متابعة أنشطة المنصة','audit.html')}

            </div>

        </main>`;
}

window.updateReq = id => {

    const data = db();

    const request = data.requests.find(x => x.id === id);

    if (!request) return;

    request.status = 'مكتمل';

    save(data);

    log('تحديث حالة الطلب', id);

    toast('تم تحديث حالة الطلب تجريبياً');

    renderDashboard();
};

/* الملف الرقمي للمواطن */

function renderCitizen() {

    const user = current();

    if (!user) {
        location.href = 'login.html';
        return;
    }

    if (user.role !== 'citizen') {
        location.href = 'dashboard.html';
        return;
    }

    const data = db();

    const mine = data.requests.filter(
        request => request.userId === user.id
    );

    document.getElementById('app').innerHTML =

        pageTitle(
            'ملفي الرقمي',
            'مساحة المواطن لإدارة بياناته وطلباته التجريبية'
        ) +

        `
        <main class="container">

            <div class="grid two">

                <section class="panel">

                    <div class="iconbox">🪪</div>

                    <h2>${user.name}</h2>

                    <p>رقم الملف: ${user.id}</p>
                    <p>البريد: ${user.email}</p>

                    <span class="tag green">
                        الحساب نشط تجريبياً
                    </span>

                    <hr>

                    <h3>الموقف من التجنيد</h3>

                    <p>
                        الحالة:
                        <span class="tag orange">
                            غير متحقق تجريبياً
                        </span>
                    </p>

                    <p class="muted">
                        لا توجد بيانات متصلة بسجل رسمي.
                        يمكن تقديم طلب استعلام للجهة المختصة
                        عند وجود صلاحية وسند قانوني.
                    </p>

                    <div class="notice">
                        بيانات الموقف من التجنيد معلومات مقيدة،
                        ولا تظهر إلا لصاحب الملف والجهات المخولة.
                    </div>

                    <div class="notice">
                        البيانات المعروضة تجريبية وليست هوية رسمية.
                    </div>

                </section>

                <section class="panel">

                    <h3>طلب خدمة جديدة</h3>

                    <form id="requestForm">

                        <div class="field">
                            <label>الخدمة المطلوبة</label>

                            <select name="service">

                                <option>طلب تحقق من الهوية</option>

                                <option>
                                    مراجعة بيانات الملف الرقمي
                                </option>

                                <option>
                                    استعلام عن الموقف من التجنيد
                                </option>

                                <option>
                                    استعلام عن حالة طلب
                                </option>

                            </select>
                        </div>

                        <div class="field">
                            <label>الغرض من الطلب</label>

                            <textarea
                                name="purpose"
                                rows="3"
                                required
                                placeholder="اكتب الغرض من الطلب">
                            </textarea>
                        </div>

                        <label style="display:flex;gap:8px;margin:12px 0">
                            <input type="checkbox" required>
                            أوافق على استخدام بيانات تجريبية.
                        </label>

                        <button class="btn">
                            إرسال الطلب
                        </button>

                    </form>

                </section>

            </div>

            <div class="section-title">
                <h2>طلباتي</h2>
            </div>

            <div class="table-wrap">

                <table>

                    <thead>
                        <tr>
                            <th>رقم الطلب</th>
                            <th>الخدمة</th>
                            <th>التاريخ</th>
                            <th>الحالة</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${
                            mine.length
                            ? mine.map(request => `
                                <tr>
                                    <td>${request.id}</td>
                                    <td>${request.service}</td>
                                    <td>${request.createdAt}</td>
                                    <td>${request.status}</td>
                                </tr>
                            `).join('')
                            : `
                                <tr>
                                    <td colspan="4" class="empty">
                                        لم تقدم أي طلبات بعد.
                                    </td>
                                </tr>
                            `
                        }

                    </tbody>

                </table>

            </div>

        </main>`;

    document.getElementById('requestForm').onsubmit = event => {

        event.preventDefault();

        const form = new FormData(event.target);
        const data = db();

        const request = {
            id: 'REQ-' + Date.now().toString().slice(-7),
            userId: user.id,
            name: user.name,
            service: form.get('service'),
            purpose: form.get('purpose'),
            status: 'قيد المراجعة',
            createdAt: new Date().toLocaleString('ar-EG')
        };

        data.requests.unshift(request);

        save(data);

        log('إنشاء طلب', request.id);

        toast('تم إرسال الطلب التجريبي');

        renderCitizen();
    };
}

/* التحقق البيومتري التجريبي */

function renderVerify() {

    document.getElementById('app').innerHTML =

        pageTitle(
            'التحقق البيومتري التجريبي',
            'محاكاة واجهة التحقق دون التقاط بصمات حقيقية'
        ) +

        `
        <main class="container">

            <div class="notice warn">
                هذه المحاكاة لا تقرأ بصمة حقيقية ولا تثبت هوية الأشخاص.
            </div>

            <div class="grid two">

                <section class="panel biometric-box">

                    <div class="biometric-symbol">☝</div>

                    <h3>محاكاة بصمة الإصبع</h3>

                    <p>عرض خطوة تحقق توضيحية</p>

                    <button class="btn"
                        onclick="simulateBio('الإصبع')">
                        بدء المحاكاة
                    </button>

                    <div id="fingerResult"></div>

                </section>

                <section class="panel biometric-box">

                    <div class="biometric-symbol">◉</div>

                    <h3>محاكاة بصمة العين</h3>

                    <p>عرض خطوة تحقق توضيحية</p>

                    <button class="btn"
                        onclick="simulateBio('العين')">
                        بدء المحاكاة
                    </button>

                    <div id="eyeResult"></div>

                </section>

            </div>

            <div class="panel">

                <h3>سياق طلب التحقق</h3>

                <p class="muted">
                    في النظام الفعلي يجب تحديد الجهة الطالبة
                    والغرض والسند القانوني والصلاحيات
                    قبل أي تحقق.
                </p>

            </div>

        </main>`;
}

window.simulateBio = kind => {

    const element = document.getElementById(
        kind === 'العين'
            ? 'eyeResult'
            : 'fingerResult'
    );

    element.innerHTML =
        '<span class="tag orange">جارٍ تنفيذ المحاكاة...</span>';

    setTimeout(() => {

        element.innerHTML =
            '<span class="tag green">اكتملت المحاكاة — نتيجة افتراضية</span>';

        log('محاكاة تحقق بيومتري', kind);

        toast('انتهت المحاكاة التجريبية');

    }, 900);
};

/* الخدمات */

function renderServices() {

    document.getElementById('app').innerHTML =

        pageTitle(
            'الجهات والخدمات',
            'الخدمات المتاحة في النموذج التجريبي'
        ) +

        `
        <main class="container">

            <div class="grid">

                ${card('🏛️','خدمات الجهات الحكومية',
                    'إدارة الطلبات والصلاحيات','login.html')}

                ${card('🪪','الملف الرقمي',
                    'بيانات الملف التجريبي','citizen.html')}

                ${card('☝️','التحقق البيومتري',
                    'محاكاة الإصبع والعين','verify.html')}

                ${card('⚖️','الخدمات القانونية',
                    'خدمات تتطلب سنداً قانونياً وصلاحيات خاصة','login.html')}

                ${card('📑','متابعة الطلبات',
                    'متابعة حالة الطلبات','citizen.html')}

                ${card('🔐','الأمان والخصوصية',
                    'مراجعة سجل الأنشطة','audit.html')}

            </div>

        </main>`;
}

/* سجل العمليات */

function renderAudit() {

    const user = guard(['government','employee']);

    if (!user) return;

    const rows = db().audit;

    document.getElementById('app').innerHTML =

        pageTitle(
            'سجل العمليات والتدقيق',
            'سجل الأنشطة التجريبية'
        ) +

        `
        <main class="container">

            <div class="notice">
                هذا السجل محلي وتجريبي.
            </div>

            <div class="table-wrap">

                <table>

                    <thead>
                        <tr>
                            <th>التوقيت</th>
                            <th>المستخدم</th>
                            <th>الدور</th>
                            <th>العملية</th>
                            <th>التفاصيل</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${
                            rows.length
                            ? rows.map(item => `
                                <tr>
                                    <td>${item.time}</td>
                                    <td>${item.actor}</td>
                                    <td>${item.role}</td>
                                    <td>${item.action}</td>
                                    <td>${item.details}</td>
                                </tr>
                            `).join('')
                            : `
                                <tr>
                                    <td colspan="5" class="empty">
                                        لا توجد عمليات مسجلة.
                                    </td>
                                </tr>
                            `
                        }

                    </tbody>

                </table>

            </div>

        </main>`;
}

/* الإدارة المركزية */

function renderAdmin() {

    const user = guard(['government']);

    if (!user) return;

    const users = db().users;

    document.getElementById('app').innerHTML =

        pageTitle(
            'إدارة الحسابات والصلاحيات',
            'عرض الحسابات التجريبية وأدوارها'
        ) +

        `
        <main class="container">

            <div class="notice warn">
                لوحة تجريبية ولا تمنح صلاحيات حكومية حقيقية.
            </div>

            <div class="table-wrap">

                <table>

                    <thead>
                        <tr>
                            <th>رقم الحساب</th>
                            <th>الاسم</th>
                            <th>البريد</th>
                            <th>نوع الحساب</th>
                            <th>الحالة</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${
                            users.map(item => `
                                <tr>
                                    <td>${item.id}</td>
                                    <td>${item.name}</td>
                                    <td>${item.email}</td>
                                    <td>
                                        ${
                                            item.role === 'government'
                                            ? 'جهة حكومية'
                                            : item.role === 'employee'
                                            ? 'موظف'
                                            : 'مواطن'
                                        }
                                    </td>
                                    <td>${item.status}</td>
                                </tr>
                            `).join('')
                        }

                    </tbody>

                </table>

            </div>

        </main>`;
}

/* تشغيل الصفحة المطلوبة */

const renderers = {
    home: renderHome,
    login: renderLogin,
    register: renderRegister,
    dashboard: renderDashboard,
    citizen: renderCitizen,
    verify: renderVerify,
    services: renderServices,
    audit: renderAudit,
    admin: renderAdmin
};

(renderers[page] || renderHome)();
