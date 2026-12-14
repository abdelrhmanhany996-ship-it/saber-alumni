/** Arabic for server-action messages (actions return English; the client shows the Arabic when the UI is Arabic). */
const MAP: Record<string, string> = {
  "Not found": "غير موجود",
  "Add an email to the graduate first": "أضف بريداً إلكترونياً للخريج أولاً",
  "This graduate already has an account": "هذا الخريج لديه حساب بالفعل",
  "Account created. Temporary password (shown once):": "تم إنشاء الحساب. كلمة المرور المؤقتة (تظهر مرة واحدة):",
  "Write the reason for rejecting (shown to the graduate)": "اكتب سبب الرفض (يظهر للخريج)",
  "Only approved projects can be featured": "لا يمكن تمييز إلا المشاريع المعتمدة",
  "Batch has students/graduates": "الدفعة بها طلاب أو خريجون",
  "Student not found": "الطالب غير موجود",
  "Only students who completed their course can be converted": "لا يمكن تحويل إلا الطلاب الذين أنهوا دورتهم",
  "Already converted to a graduate": "تم تحويله إلى خريج بالفعل",
  "A user with this email already exists": "يوجد مستخدم بهذا البريد بالفعل",
  "Choose a CSV file": "اختر ملف CSV",
  "CSV too large (max 2MB)": "ملف CSV كبير جداً (الحد الأقصى 2MB)",
  "CSV has no data rows": "ملف CSV لا يحتوي على بيانات",
  "Maximum 2000 rows per import": "الحد الأقصى 2000 صف في كل استيراد",
  "Missing required column: full_name": "العمود الإلزامي full_name غير موجود",
  "User created. Temporary password (shown once):": "تم إنشاء المستخدم. كلمة المرور المؤقتة (تظهر مرة واحدة):",
  "You cannot change your own role": "لا يمكنك تغيير دورك بنفسك",
  "Graduate accounts have a fixed role": "دور حسابات الخريجين ثابت",
  "You cannot deactivate yourself": "لا يمكنك تعطيل حسابك بنفسك",
  "Password reset. Temporary password (shown once):": "تمت إعادة تعيين كلمة المرور. كلمة المرور المؤقتة (تظهر مرة واحدة):",
  "No pending submission": "لا يوجد تعديل بانتظار المراجعة",
  "Write a comment explaining what you edited and why (shown to the graduate)": "اكتب تعليقاً يوضح ما عدّلته ولماذا (يظهر للخريج)",
  "Graduate created. Temporary password (shown once):": "تم إنشاء الخريج. كلمة المرور المؤقتة (تظهر مرة واحدة):",
  "Graduate created": "تم إنشاء الخريج",
  "Converted to graduate. Temporary password (shown once):": "تم التحويل إلى خريج. كلمة المرور المؤقتة (تظهر مرة واحدة):",
  "Converted to graduate": "تم التحويل إلى خريج",
  "Submitted for supervisor review. It goes public after approval.": "أُرسل للمراجعة، وسيظهر للعامة بعد اعتماد المشرف.",
  "Submitted for supervisor review": "أُرسل لمراجعة المشرف",
  "Submitted for academy review": "أُرسل لمراجعة الأكاديمية",
  "End date is before start date": "تاريخ الانتهاء قبل تاريخ البدء",
  "Invalid skills": "المهارات غير صالحة",
  "A cover image is required": "صورة الغلاف مطلوبة",
  "Maximum 12 images per upload": "الحد الأقصى 12 صورة في كل رفع",
  "Current password is incorrect": "كلمة المرور الحالية غير صحيحة",
  "New password must be 10+ characters with letters and numbers": "كلمة المرور الجديدة يجب أن تكون 10 أحرف على الأقل وتحتوي على حروف وأرقام",
  "Already exists (duplicate)": "موجود بالفعل (مكرر)",
  "Cannot complete: record is in use": "لا يمكن الإتمام: السجل مستخدم",
  "Invalid input": "بيانات غير صالحة",
  "Something went wrong": "حدث خطأ ما",
};
export function msgAr(m: string): string {
  if (MAP[m]) return MAP[m];
  const imp = /^Imported (\d+), skipped (\d+) duplicates\/invalid(?:, (\d+) rows rejected \((.*)\))?$/.exec(m);
  if (imp) return `تم استيراد ${imp[1]}، وتجاهل ${imp[2]} مكرر أو غير صالح${imp[3] ? `، ورفض ${imp[3]} صفوف (${imp[4]})` : ""}`;
  const fld = /^([\w.]+|form): (.+)$/.exec(m); // zod: "field: message"
  if (fld) return `تحقق من الحقل: ${fld[1]}`;
  return m;
}
