import { cookies } from "next/headers";
import { all } from "./db";

export type Locale = "en" | "ar";
export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get("lang")?.value;
  return v === "ar" ? "ar" : "en";
}

const en = {
  "nav.home": "Home", "nav.top": "Top Students", "top.title": "TOP STUDENTS", "top.sub": "The academy's highest-performing graduates, selected by our supervisors.", "top.empty": "No top students yet", "top.emptyDesc": "The academy will list its highest-performing graduates here.", "nav.graduates": "Graduates", "nav.projects": "Projects", "nav.about": "About", "nav.login": "Graduate Login",
  "nav.dashboard": "My Profile", "nav.admin": "Admin", "nav.logout": "Sign out", "nav.menu": "Menu",
  "hero.eyebrow": "Alumni Portal · SABER GROUP Academy", "hero.title": "SABER GROUP ALUMNI", "hero.sub": "WHERE TALENT MEETS OPPORTUNITY.",
  "hero.desc": "Discover exceptional talent, explore creative portfolios, and connect with the next generation of industry professionals.",
  "hero.cta1": "Explore Graduates", "hero.cta2": "Explore Projects", "hero.scroll": "Scroll",
  "stats.graduates": "Total Graduates", "stats.projects": "Completed Projects", "stats.employed": "Employed Graduates", "stats.specs": "Professional Specializations",
  "feat.graduates": "Featured Graduates", "feat.projects": "Featured Projects", "feat.gsub": "Selected talent from across our programs.", "feat.psub": "The strongest work completed during academy courses.",
  "view.all": "View all", "view.profile": "View Profile", "view.project": "View Project",
  "sample.banner": "SAMPLE DATA — Development environment. Graduates, projects and statistics shown are fictional placeholders, not real academy records.",
  "dir.title": "ALUMNI DIRECTORY", "dir.sub": "Every graduate of SABER GROUP Academy. Search by name, skill or specialization.",
  "f.search": "Search name, title, company or skill", "pr.search": "Search by project title, graduate or software", "login.brand": "SABER GROUP", "f.course": "Course", "f.spec": "Specialization", "f.year": "Graduation year", "f.exp": "Experience", "f.skill": "Skill / software",
  "f.status": "Employment status", "f.avail": "Available for work", "f.all": "All", "f.reset": "Reset filters", "f.apply": "Apply", "f.filters": "Filters", "f.results": "results", "f.sort": "Sort",
  "exp.junior": "Junior (0–2 yrs)", "exp.mid": "Mid (3–5 yrs)", "exp.senior": "Senior (6+ yrs)",
  "st.employed": "Employed", "st.freelance": "Freelance", "st.seeking": "Seeking work", "st.studying": "Studying",
  "verified": "Verified Graduate", "available": "Available for work", "yrs": "yrs exp.", "class": "Class of",
  "empty.title": "Nothing here yet", "empty.grads": "No graduates match your filters.", "empty.projects": "No projects match your filters.", "empty.try": "Try removing a filter or searching for something else.",
  "p.about": "About", "p.career": "Career Journey", "p.academy": "Academy Journey", "p.course_projects": "Course Projects", "p.pro_projects": "Professional Projects", "p.skills": "Skills & Software",
  "p.contact": "Contact", "p.contact_btn": "Contact", "p.cv": "Download CV", "p.email": "Email", "p.phone": "Phone", "p.website": "Website", "p.private": "Hidden by graduate",
  "p.summary": "Career summary", "p.achievements": "Achievements", "p.interests": "Career interests", "p.current": "Present", "p.location": "Location", "p.graduated": "Graduated",
  "p.instructor": "Instructor", "p.certificate": "Certificate", "p.responsibilities": "Responsibilities", "p.no_exp": "No work experience added yet.", "p.no_projects": "No projects published yet.",
  "p.copy": "Copy", "p.copied": "Copied to clipboard",
  "pr.title": "PROJECTS", "pr.sub": "Course and professional work by SABER GROUP graduates.", "pr.category": "Category", "pr.kind": "Type", "pr.course": "Course project", "pr.pro": "Professional",
  "pd.by": "By", "pd.software": "Software & tools", "pd.category": "Category", "pd.gallery": "Gallery", "pd.ba": "Before & After", "pd.before": "Before", "pd.after": "After",
  "pd.related": "Related projects", "pd.links": "External links", "pd.completed": "Completed", "pd.more": "More from", "pd.fullscreen": "Open fullscreen",
  "about.title": "ABOUT THE ALUMNI PORTAL", "about.lead": "A curated creative network built for the graduates of SABER GROUP Academy.",
  "about.p1": "SABER GROUP Academy trains architects, designers and visualization artists in the software and craft that studios hire for. The Alumni Portal is where that work lives on: verified graduate profiles, course portfolios and professional projects, all in one place.",
  "about.p2": "Studios and recruiters can search by specialization, software and availability, review real project work in high resolution, and contact graduates directly — respecting each graduate's privacy settings.",
  "about.v1": "Verified", "about.v1d": "Every graduate is verified by the academy against its training records.",
  "about.v2": "Portfolio-first", "about.v2d": "Work is presented at full quality with the software and context behind it.",
  "about.v3": "Graduate-owned", "about.v3d": "Graduates control their profile, projects and what contact information is public.",
  "login.title": "GRADUATE LOGIN", "login.sub": "Sign in to manage your profile and portfolio.", "login.email": "Email or Training ID", "login.trainingOff": "Sign-in with a Training ID is not connected yet. Use your email.", "login.notEligible": "Only students who completed their course can sign in to the Alumni Portal.", "login.trainingHelp": "Graduates: use your Training system ID and password. Staff: use your email.", "login.password": "Password", "login.submit": "Sign in",
  "login.invalid": "Invalid email or password.", "login.locked": "Too many attempts. Try again in 15 minutes.", "login.inactive": "This account has been deactivated.",
  "login.help": "Accounts are created by the academy when you graduate. Contact the academy if you cannot sign in.",
  "footer.tag": "Where talent meets opportunity.", "footer.rights": "All rights reserved.", "footer.explore": "Explore", "footer.academy": "Academy",
  "save": "Save changes", "saved": "Saved", "cancel": "Cancel", "delete": "Delete", "edit": "Edit", "add": "Add", "close": "Close", "confirm": "Confirm", "error": "Something went wrong", "loading": "Loading…",
  "prev": "Previous", "next": "Next", "page": "Page", "of": "of", "back": "Back",
  "lb.close": "Close viewer", "lb.prev": "Previous image", "lb.next": "Next image",
  "err.title": "SOMETHING WENT WRONG", "err.retry": "Try again", "nf.title": "PAGE NOT FOUND", "nf.desc": "The page you are looking for does not exist or has been moved.",
} as const;

const ar: Record<keyof typeof en, string> = {
  "nav.home": "الرئيسية", "nav.top": "المتميزون", "top.title": "الطلاب المتميزون", "top.sub": "أفضل خريجي الأكاديمية أداءً، يختارهم المشرفون.", "top.empty": "لا يوجد طلاب متميزون بعد", "top.emptyDesc": "ستعرض الأكاديمية هنا أفضل خريجيها.", "nav.graduates": "الخريجون", "nav.projects": "المشاريع", "nav.about": "عن البوابة", "nav.login": "تسجيل الدخول",
  "nav.dashboard": "ملفي الشخصي", "nav.admin": "لوحة الإدارة", "nav.logout": "تسجيل الخروج", "nav.menu": "القائمة",
  "hero.eyebrow": "بوابة الخريجين · أكاديمية صابر جروب", "hero.title": "خريجين صابر جروب", "hero.sub": "حيث تلتقي الموهبة بالفرصة.",
  "hero.desc": "تعرّف على أبرز الخريجين، واطّلع على أعمالهم، وتواصل معهم مباشرةً.",
  "hero.cta1": "تصفّح الخريجين", "hero.cta2": "تصفّح المشاريع", "hero.scroll": "مرّر للأسفل",
  "stats.graduates": "إجمالي الخريجين", "stats.projects": "المشاريع المنجزة", "stats.employed": "الخريجون العاملون", "stats.specs": "التخصصات المهنية",
  "feat.graduates": "خريجون مميزون", "feat.projects": "مشاريع مميزة", "feat.gsub": "نخبة من أمهر خريجي برامجنا.", "feat.psub": "أقوى الأعمال المنجزة في دورات الأكاديمية.",
  "view.all": "عرض الكل", "view.profile": "عرض الملف", "view.project": "عرض المشروع",
  "sample.banner": "بيانات تجريبية للتطوير — الخريجون والمشاريع والإحصائيات المعروضة وهمية وليست سجلات حقيقية.",
  "dir.title": "دليل الخريجين", "dir.sub": "جميع خريجي أكاديمية صابر جروب. ابحث بالاسم أو المهارة أو التخصص.",
  "f.search": "ابحث بالاسم أو المسمى الوظيفي أو الشركة أو المهارة", "pr.search": "ابحث بعنوان المشروع أو اسم الخريج أو البرنامج", "login.brand": "صابر جروب", "f.course": "الدورة", "f.spec": "التخصص", "f.year": "سنة التخرج", "f.exp": "سنوات الخبرة", "f.skill": "المهارة / البرنامج",
  "f.status": "الحالة الوظيفية", "f.avail": "متاح للعمل", "f.all": "الكل", "f.reset": "إعادة ضبط", "f.apply": "تطبيق", "f.filters": "التصفية", "f.results": "نتيجة", "f.sort": "الترتيب",
  "exp.junior": "مبتدئ (٠–٢ سنة)", "exp.mid": "متوسط (٣–٥ سنوات)", "exp.senior": "خبير (٦ سنوات فأكثر)",
  "st.employed": "موظف", "st.freelance": "عمل حر", "st.seeking": "يبحث عن عمل", "st.studying": "طالب",
  "verified": "خريج موثّق", "available": "متاح للعمل", "yrs": "سنوات خبرة", "class": "الدفعة",
  "empty.title": "لا يوجد شيء هنا بعد", "empty.grads": "لا يوجد خريجون مطابقون للتصفية.", "empty.projects": "لا توجد مشاريع مطابقة للتصفية.", "empty.try": "جرّب إزالة بعض عوامل التصفية أو البحث بكلمة أخرى.",
  "p.about": "نبذة", "p.career": "المسار المهني", "p.academy": "المسار الأكاديمي", "p.course_projects": "مشاريع الدورة", "p.pro_projects": "المشاريع المهنية", "p.skills": "المهارات والبرامج",
  "p.contact": "التواصل", "p.contact_btn": "تواصل", "p.cv": "تحميل السيرة الذاتية", "p.email": "البريد الإلكتروني", "p.phone": "الهاتف", "p.website": "الموقع الإلكتروني", "p.private": "مخفي بواسطة الخريج",
  "p.summary": "ملخص مهني", "p.achievements": "الإنجازات", "p.interests": "الاهتمامات المهنية", "p.current": "حتى الآن", "p.location": "الموقع", "p.graduated": "تاريخ التخرج",
  "p.instructor": "المدرّب", "p.certificate": "الشهادة", "p.responsibilities": "المسؤوليات", "p.no_exp": "لم تُضَف خبرات عملية بعد.", "p.no_projects": "لا توجد مشاريع منشورة بعد.",
  "p.copy": "نسخ", "p.copied": "تم النسخ",
  "pr.title": "المشاريع", "pr.sub": "أعمال الدورات والمشاريع المهنية لخريجي صابر جروب.", "pr.category": "التصنيف", "pr.kind": "النوع", "pr.course": "مشروع دورة", "pr.pro": "مشروع مهني",
  "pd.by": "بواسطة", "pd.software": "البرامج والأدوات", "pd.category": "التصنيف", "pd.gallery": "المعرض", "pd.ba": "قبل وبعد", "pd.before": "قبل", "pd.after": "بعد",
  "pd.related": "مشاريع ذات صلة", "pd.links": "روابط خارجية", "pd.completed": "تاريخ الإنجاز", "pd.more": "المزيد من أعمال", "pd.fullscreen": "ملء الشاشة",
  "about.title": "عن بوابة الخريجين", "about.lead": "مجتمع مختار من خريجي أكاديمية صابر جروب.",
  "about.p1": "تدرّب أكاديمية صابر جروب المعماريين والمصممين وفناني التصور على البرامج والمهارات التي يتطلبها سوق العمل. وبوابة الخريجين هي المكان الذي تستمر فيه هذه الأعمال: ملفات موثّقة، ومعارض أعمال الدورات، والمشاريع المهنية في مكان واحد.",
  "about.p2": "يمكن للشركات وفرق التوظيف البحث حسب التخصص والبرنامج والتوافر، ومراجعة أعمال حقيقية بجودة عالية، والتواصل مباشرةً مع الخريجين مع احترام إعدادات الخصوصية.",
  "about.v1": "موثّق", "about.v1d": "تتحقق الأكاديمية من كل خريج وفق سجلات التدريب.",
  "about.v2": "الأعمال أولاً", "about.v2d": "تُعرض الأعمال بأعلى جودة، مع البرامج المستخدمة وسياق كل مشروع.",
  "about.v3": "بيد الخريج", "about.v3d": "يتحكم الخريج في ملفه ومشاريعه وفي بيانات التواصل المعلنة.",
  "login.title": "تسجيل الدخول", "login.sub": "سجّل دخولك لإدارة ملفك ومعرض أعمالك.", "login.email": "البريد الإلكتروني أو رقم الطالب (Training ID)", "login.trainingOff": "تسجيل الدخول برقم الطالب غير مفعّل بعد. استخدم بريدك الإلكتروني.", "login.notEligible": "تسجيل الدخول إلى بوابة الخريجين متاح فقط للطلاب الذين اعتمدتهم الأكاديمية.", "login.trainingHelp": "الخريجون: استخدموا رقم الطالب وكلمة المرور الخاصة بنظام التدريب. الموظفون: استخدموا البريد الإلكتروني.", "login.password": "كلمة المرور", "login.submit": "تسجيل الدخول",
  "login.invalid": "بيانات الدخول غير صحيحة.", "login.locked": "محاولات كثيرة. حاول مجدداً بعد ١٥ دقيقة.", "login.inactive": "هذا الحساب معطّل.",
  "login.help": "تُنشئ الأكاديمية الحسابات عند التخرج. إذا تعذّر عليك الدخول، تواصل مع الأكاديمية.",
  "footer.tag": "حيث تلتقي الموهبة بالفرصة.", "footer.rights": "جميع الحقوق محفوظة.", "footer.explore": "استكشف", "footer.academy": "الأكاديمية",
  "save": "حفظ التغييرات", "saved": "تم الحفظ", "cancel": "إلغاء", "delete": "حذف", "edit": "تعديل", "add": "إضافة", "close": "إغلاق", "confirm": "تأكيد", "error": "حدث خطأ ما", "loading": "جارٍ التحميل…",
  "prev": "السابق", "next": "التالي", "page": "صفحة", "of": "من", "back": "رجوع",
  "lb.close": "إغلاق العارض", "lb.prev": "الصورة السابقة", "lb.next": "الصورة التالية",
  "err.title": "حدث خطأ ما", "err.retry": "حاول مرة أخرى", "nf.title": "الصفحة غير موجودة", "nf.desc": "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.",
};

export type Dict = Record<keyof typeof en, string>;
export type Key = keyof typeof en;
export const dict = async (l: Locale): Promise<Dict> => {
  const base = l === "ar" ? ar : en;
  const rows = await all<{ key: string; value: string }>("SELECT key,value FROM settings WHERE key LIKE ?", `content:%:${l}`);
  if (!rows.length) return base;
  const o: Record<string, string> = {};
  for (const r of rows) o[r.key.split(":")[1]] = r.value;
  return { ...base, ...o };
};
export async function getT() { const d = await dict(await getLocale()); return (k: Key) => d[k]; }
