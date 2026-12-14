import "server-only";
import { getLocale } from "./i18n";

/** Inline bilingual text for staff/graduate screens: b("English", "العربية"). */
export type Bi = (en: string, ar: string) => string;
export async function bi(): Promise<Bi> { const ar = (await getLocale()) === "ar"; return (e, a) => (ar ? a : e); }
export async function L(en: string, ar: string) { return (await getLocale()) === "ar" ? ar : en; }

export const STATUS_AR: Record<string, string> = {
  active: "نشط", archived: "مؤرشف", pending: "قيد المراجعة", approved: "معتمد", rejected: "مرفوض", all: "الكل",
  employed: "موظف", freelance: "عمل حر", seeking: "يبحث عن عمل", studying: "طالب", completed: "أنهى الدورة", enrolled: "ملتحق",
  admin: "مدير", supervisor: "مشرف", graduate: "خريج", course: "مشروع دورة", professional: "مشروع مهني",
};
export const st = (b: Bi, k: string) => b(k, STATUS_AR[k] ?? k);
