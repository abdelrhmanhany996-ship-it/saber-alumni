"use client";
import { useActionState, useEffect, useState } from "react";
import { Mail, Send } from "lucide-react";
import { Modal } from "./Modal";
import { useToast } from "./Toast";
import { sendMessage } from "@/lib/actions/public";
import { useI18n } from "./DictProvider";

export function ContactModal({ graduateId, name }: { graduateId: number; name: string }) {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const { locale } = useI18n();
  const ar = locale === "ar";
  const [state, act, pending] = useActionState(sendMessage, undefined);
  useEffect(() => {
    if (state?.ok) { toast(ar ? "تم إرسال رسالتك" : "Message sent"); setOpen(false); }
    else if (state?.error) toast(state.error === "rate" ? (ar ? "محاولات كثيرة، حاول لاحقاً" : "Too many messages, try later") : (ar ? "تحقق من الحقول" : "Please check the fields"), "err");
  }, [state]); // eslint-disable-line
  return (
    <>
      <button className="btn btn-red w-full" onClick={() => setOpen(true)}><Mail size={16} />{ar ? "تواصل" : "Contact"}</button>
      <Modal open={open} onClose={() => setOpen(false)} title={`${ar ? "مراسلة" : "Message"} ${name}`}>
        <form action={act} className="space-y-4">
          <input type="hidden" name="graduate_id" value={graduateId} />
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <div><label className="label" htmlFor="cm-n">{ar ? "اسمك" : "Your name"}</label><input id="cm-n" name="name" required minLength={2} maxLength={100} className="field" /></div>
          <div><label className="label" htmlFor="cm-e">{ar ? "بريدك الإلكتروني" : "Your email"}</label><input id="cm-e" name="email" type="email" required className="field" /></div>
          <div><label className="label" htmlFor="cm-b">{ar ? "الرسالة" : "Message"}</label><textarea id="cm-b" name="body" required minLength={10} maxLength={2000} className="field" /></div>
          <button className="btn btn-red" disabled={pending}><Send size={15} />{pending ? "…" : ar ? "إرسال" : "Send message"}</button>
        </form>
      </Modal>
    </>
  );
}
