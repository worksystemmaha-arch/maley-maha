import { useMemo, useState } from 'react'
import {
  LayoutDashboard, Wallet, Users, GraduationCap, Receipt, ClipboardList, Shirt,
  Bell, Archive, UserCog, Banknote, HandCoins, Settings, LogOut, Search, Menu,
  X, ChevronDown, Plus, Printer, Download, RefreshCw, FileText, CircleDollarSign,
  ArrowLeftRight, CalendarDays, ShieldCheck, BookOpen, Building2, CreditCard
} from 'lucide-react'
import { supabase, supabaseConfigured } from './supabase'

type Screen = { id: string; title: string; group: string; icon: any }
const screens: Screen[] = [
  {id:'dashboard',title:'الواجهة الرئيسية',group:'الرئيسية',icon:LayoutDashboard},
  {id:'payments',title:'تسديد رسوم الاشتراك',group:'إدارة الطلاب والرسوم',icon:CircleDollarSign},
  {id:'reports',title:'التقارير',group:'إدارة الطلاب والرسوم',icon:FileText},
  {id:'transfer',title:'النقل والإيقاف',group:'إدارة الطلاب والرسوم',icon:ArrowLeftRight},
  {id:'fees',title:'الاشتراكات السنوية',group:'إدارة الطلاب والرسوم',icon:Receipt},
  {id:'students',title:'بيانات الطلاب',group:'إدارة الطلاب والرسوم',icon:GraduationCap},
  {id:'uniform-entry',title:'إدراج الزي المدرسي',group:'إدارة الطلاب والرسوم',icon:Shirt},
  {id:'uniform-distribution',title:'توزيع الزي المدرسي',group:'إدارة الطلاب والرسوم',icon:ClipboardList},
  {id:'notifications',title:'الإشعارات المالية',group:'إدارة الطلاب والرسوم',icon:Bell},
  {id:'debts',title:'الديون حسب الصف',group:'إدارة الطلاب والرسوم',icon:Wallet},
  {id:'treasury',title:'الرصيد والخزينة',group:'المالية وشؤون الموظفين',icon:Building2},
  {id:'suspended',title:'الموقوفون والأرشيف',group:'المالية وشؤون الموظفين',icon:Archive},
  {id:'teacher-payroll',title:'مرتبات المعلمين',group:'المالية وشؤون الموظفين',icon:BookOpen},
  {id:'admin-payroll',title:'مرتبات الإداريين',group:'المالية وشؤون الموظفين',icon:Banknote},
  {id:'advances',title:'سلف الموظفين',group:'المالية وشؤون الموظفين',icon:HandCoins},
  {id:'users',title:'إضافة مسؤول',group:'المالية وشؤون الموظفين',icon:UserCog},
  {id:'expenses',title:'المصروفات العامة',group:'المالية وشؤون الموظفين',icon:CreditCard},
  {id:'employees',title:'بيانات الموظفين',group:'المالية وشؤون الموظفين',icon:Users},
  {id:'recipients',title:'إضافة مستلم',group:'الإعدادات',icon:UserCog},
]
const fields: Record<string,string[]> = {
  payments:['اسم الطالب','الرقم الوطني','الصف','الشعبة','رقم القيد','قيمة الاشتراك','إجمالي الخصومات','الديون الكلية','قيمة القسط','قيمة الخصم','طريقة الدفع','ملاحظات'],
  students:['اسم الطالب','اسم الأب','اسم الجد','اللقب','اسم الأم','الجنس','الجنسية','الرقم الوطني','تاريخ الميلاد','رقم الهاتف','عنوان الإقامة','العام الدراسي','الصف','الشعبة','رقم القيد'],
  fees:['العام الدراسي','الصف','قيمة الاشتراك'],
  transfer:['اسم الطالب','الرقم الوطني','اسم الأم','الصف','الاشتراك','قيمة الديون','العام الدراسي'],
  notifications:['قيمة القسط','العام الدراسي','الصف'],
  employees:['الاسم','الوظيفة','الدرجة الوظيفية','التخصص','تكلفة الحصة الرئيسية','تكلفة الحصة الاحتياطية','المرتب الأساسي','رقم الهاتف'],
  advances:['العام الدراسي','اسم الموظف','رقم الموظف','قيمة السلفة','التاريخ'],
  'teacher-payroll':['العام الدراسي','الشهر','اسم المعلم','الحصص الرئيسية','تكلفة الحصة الرئيسية','الحصص الاحتياطية','تكلفة الحصة الاحتياطية','البنود الإضافية','السلف'],
  'admin-payroll':['العام الدراسي','الشهر','اسم الموظف','المرتب الأساسي','المكافآت','السلف','أيام الغياب','قيمة الغياب'],
  treasury:['المبلغ المستلم','من الحساب','إلى الحساب','التاريخ','ملاحظات'],
  expenses:['التاريخ','بند المصروفات','القيمة','طريقة الدفع','العام الدراسي','رقم الفاتورة','اسم المورد','ملاحظات'],
  recipients:['اسم المستلم','رقم الهاتف'],
  'uniform-entry':['الصنف','الكمية','السعر','تاريخ الإدراج'],
  'uniform-distribution':['اسم الطالب','الصنف','الكمية','السعر','التاريخ'],
}
const demoRows = [
  ['—','لا توجد بيانات معروضة بعد','—','—','—'],
  ['—','اربط قاعدة Supabase لعرض السجلات الحقيقية','—','—','—'],
]
function App() {
  const [screen,setScreen] = useState('dashboard')
  const [user,setUser] = useState('المدير')
  const [role, setRole] = useState<'manager' | 'accountant' | 'employee'>('employee')
  const [logged,setLogged] = useState(false)
  const [mobileOpen,setMobileOpen] = useState(false)
  const [query,setQuery] = useState('')
  const current = screens.find(s=>s.id===screen) || screens[0]
  const grouped = useMemo(()=>['الرئيسية','إدارة الطلاب والرسوم','المالية وشؤون الموظفين','الإعدادات'].map(g=>({g,items:screens.filter(s=>s.group===g)})),[])
  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const username = String(data.get('username') || '').trim()
    const password = String(data.get('password') || '')

    if (!username || !password) {
      return alert('يرجى إدخال اسم المستخدم وكلمة المرور')
    }
    if (!supabaseConfigured || !supabase) {
      return alert('supabase غير متصل (supabaseConfigured = false)')
    }

    const { data: account, error } = await supabase
      .from('app_users')
      .select('username, display_name, role, can_access')
      .eq('username', username)
      .maybeSingle()

    if (error) {
      return alert('خطأ من Supabase: ' + error.message)
    }

    if (!account) {
      return alert('لم يتم العثور على المستخدم في app_users: ' + username)
    }

    if (account.can_access === false) {
      return alert('هذا الحساب موقوف حالياً من الوصول إلى المنظومة.')
    }

    const resolvedRole: 'manager' | 'accountant' | 'employee' =
      account.role === 'manager' || account.role === 'accountant' || account.role === 'employee'
        ? account.role
        : 'employee'

    setUser(account.display_name || account.username)
    setRole(resolvedRole)
    setLogged(true)
  }
  async function logout(){ if(supabase) await supabase.auth.signOut(); setLogged(false); setScreen('dashboard') }
  const nav = (id:string)=>{setScreen(id);setMobileOpen(false);setQuery('')}
  if(!logged) return <div className="login-page"><div className="login-card">
    <div className="brand-mark"><GraduationCap size={38}/></div><div className="brand-name">مدرسة</div>
    <h1>المنظومة المالية والإدارية</h1><p className="muted">يرجى تسجيل الدخول للمتابعة</p>
    <form onSubmit={login} className="login-form">
      <label>اسم المستخدم<input name="username" autoComplete="username" placeholder="أدخل اسم المستخدم" /></label>
      <label>كلمة المرور<input name="password" type="password" autoComplete="current-password" placeholder="أدخل كلمة المرور" /></label>
      <button className="primary full">موافق</button>
      <button type="button" className="ghost full" onClick={()=>window.close()}>خروج</button>
    </form>
    <div className="login-links"><button onClick={()=>alert('إدارة المستخدمين تُتاح للمدير بعد تسجيل الدخول.')}>إنشاء أو حذف مستخدم</button><button onClick={()=>alert('تغيير كلمة المرور يتطلب تفعيل خدمة الحسابات.')}>تغيير كلمة المرور</button><button onClick={()=>alert('إعدادات المنظومة')}>الإعدادات</button><button onClick={()=>alert('المنظومة المالية والإدارية — مدرسة')}>حول المنظومة</button></div>
    {!supabaseConfigured && <div className="setup-note">وضع التجهيز: اربط مشروع Supabase لتفعيل الدخول والبيانات.</div>}
  </div></div>
  return <div className="app-shell">
    <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileOpen(!mobileOpen)}><Menu/></button><div className="top-user"><span className="avatar">{user.slice(0,1)}</span><span>{user}</span><ChevronDown size={15}/></div><div className="top-brand"><div className="mini-logo"><GraduationCap size={22}/></div><strong>مدرسة</strong><span>المنظومة المالية والإدارية</span></div><div className="top-actions"><span className="today"><CalendarDays size={16}/> {new Date().toLocaleDateString('ar-LY')}</span><button className="icon-btn" title="الإعدادات"><Settings size={19}/></button></div></header>
    <div className="layout">
      <aside className={`sidebar ${mobileOpen?'open':''}`}>
        <div className="side-head"><span>القائمة الرئيسية</span><button className="icon-btn close-mobile" onClick={()=>setMobileOpen(false)}><X/></button></div>
        {grouped.map(group=><div className="nav-group" key={group.g}><div className="group-title">{group.g}</div>{group.items.map(item=>{const Icon=item.icon;return <button key={item.id} className={`nav-item ${screen===item.id?'active':''} ${item.id==='debts'?'danger-link':''}`} onClick={()=>nav(item.id)}><Icon size={17}/><span>{item.title}</span></button>})}</div>)}
        <button className="nav-item logout" onClick={logout}><LogOut size={17}/> خروج</button>
      </aside>
      <main className="main-content">
        <div className="page-heading"><div><div className="eyebrow">مدرسة / {current.group}</div><h1>{current.title}</h1><p>إدارة ومتابعة العمليات والبيانات المالية والإدارية</p></div><div className="heading-actions"><button className="soft-btn"><Download size={16}/> نسخ البيانات</button><button className="primary" onClick={()=>alert('سيتم تفعيل الحفظ بعد ربط الجداول في Supabase.')}><Plus size={17}/> جديد</button></div></div>
        {screen==='dashboard'?<Dashboard nav={nav}/>:<ScreenView screen={screen} query={query} setQuery={setQuery}/>}
        <footer>مدرسة © {new Date().getFullYear()} <span>المنظومة المالية والإدارية</span></footer>
      </main>
    </div>
  </div>
}
function Dashboard({nav}:{nav:(id:string)=>void}){
 const cards=[['إجمالي الطلاب','—','طلاب مسجلون',GraduationCap],['إيرادات اليوم','—','نقداً وصكوك وبطاقة',CircleDollarSign],['مصروفات اليوم','—','جميع طرق الدفع',Receipt],['الرصيد المتاح','—','الخزينة',Wallet]]
 return <><div className="stats-grid">{cards.map(([label,value,sub,Icon]:any)=><div className="stat-card" key={label}><div className="stat-icon"><Icon size={21}/></div><div><span>{label}</span><strong>{value}</strong><small>{sub}</small></div></div>)}</div><div className="dashboard-columns"><section className="panel"><div className="panel-title"><h2>إدارة الطلاب والرسوم</h2><span>الوصول السريع</span></div><div className="shortcut-grid">{screens.filter(s=>s.group==='إدارة الطلاب والرسوم').map(s=><button key={s.id} className={`shortcut ${s.id==='debts'?'shortcut-danger':''}`} onClick={()=>nav(s.id)}><s.icon size={20}/><span>{s.title}</span></button>)}</div></section><section className="panel"><div className="panel-title"><h2>المالية وشؤون الموظفين</h2><span>الوصول السريع</span></div><div className="shortcut-grid">{screens.filter(s=>s.group==='المالية وشؤون الموظفين').map(s=><button key={s.id} className="shortcut" onClick={()=>nav(s.id)}><s.icon size={20}/><span>{s.title}</span></button>)}</div></section></div><div className="panel lower-actions"><button className="green-btn"><Download size={17}/> نسخ البيانات</button><button className="soft-btn"><Plus size={17}/> إضافة نشاط</button><button className="soft-btn" onClick={()=>nav('expenses')}><CircleDollarSign size={17}/> الإيرادات الإضافية</button><button className="soft-btn" onClick={()=>nav('suspended')}><Archive size={17}/> الأرشيف والموقوفون</button></div></>
}
function ScreenView({screen,query,setQuery}:{screen:string;query:string;setQuery:(v:string)=>void}){
 const title=screens.find(s=>s.id===screen)?.title||''
 const fs=fields[screen]||[]
 return <div className="screen-grid">
  <section className="panel form-panel"><div className="panel-title"><h2>بيانات {title}</h2><span className="status-pill">جاهز للإدخال</span></div>
   <div className="form-grid">{fs.map((f,i)=><label key={f} className={f==='ملاحظات'||f==='عنوان الإقامة'?'wide':''}>{f}{f.includes('طريقة الدفع')?<select><option>نقداً</option><option>صك</option><option>بطاقة</option></select>:f.includes('الجنس')?<select><option>ذكر</option><option>أنثى</option></select>:f.includes('التاريخ')||f.includes('الميلاد')?<input type="date"/>:f.includes('الشهر')?<input type="month"/>:<input placeholder={`أدخل ${f}`} />}</label>)}</div>
   <div className="form-actions"><button className="primary" onClick={()=>alert('ربط الحفظ بقاعدة البيانات ضمن مرحلة التكامل.')}>حفظ</button><button className="soft-btn">تعديل</button><button className="soft-btn">جديد</button><button className="danger-btn">حذف</button><button className="ghost">خروج</button></div>
  </section>
  <section className="panel table-panel"><div className="panel-title"><h2>السجلات</h2><span>عرض البيانات</span></div><div className="search-row"><div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث في السجلات..." /></div><button className="soft-btn"><Printer size={16}/> طباعة</button><button className="soft-btn"><RefreshCw size={16}/></button></div><div className="table-wrap"><table><thead><tr><th>التسلسل</th><th>البيان</th><th>التاريخ</th><th>الحالة</th><th>الإجراء</th></tr></thead><tbody>{demoRows.filter(r=>r.join(' ').includes(query)).map((r,i)=><tr key={i}><td>{i+1}</td><td>{r[1]}</td><td>—</td><td><span className="status-pill">بانتظار الربط</span></td><td>—</td></tr>)}</tbody></table></div><div className="table-foot">لا توجد سجلات فعلية حتى يتم ربط Supabase وإعداد الجداول.</div></section>
 </div>
}
export default App
