"use client";
import { useState } from "react";
import { Pencil, X } from "lucide-react";
import { Modal } from "./Modal";
import { ActionForm, ActionButton } from "./ActionForm";
import { ProfileFields } from "./ProfileFields";
import { useBi } from "./DictProvider";
import { editApproveProject, editApproveProfile, reviewProfile } from "@/lib/actions/admin";
import type { Grad } from "@/lib/queries";

const CommentField = () => { const b = useBi(); return (
  <div><label className="label" htmlFor="rv-comment">{b("Comment — what you edited and why (required, shown to the graduate)", "تعليق — ما الذي عدّلته ولماذا (إلزامي، ويظهر للخريج)")}</label>
    <textarea id="rv-comment" name="comment" required minLength={5} maxLength={500} rows={3} className="field" /></div>
); };

export function EditApproveProject({ p }: { p: { id: number; title: string; description: string; category: string } }) {
  const [open, setOpen] = useState(false); const b = useBi();
  return (<>
    <button className="btn btn-line btn-sm" onClick={() => setOpen(true)}><Pencil size={14} />{b("Edit & approve", "تعديل واعتماد")}</button>
    <Modal open={open} onClose={() => setOpen(false)} title={b("Edit & approve project", "تعديل المشروع واعتماده")} wide>
      <ActionForm action={editApproveProject} submit={b("Save edits & approve", "حفظ التعديلات والاعتماد")}>
        <input type="hidden" name="id" value={p.id} />
        <div><label className="label" htmlFor={`ep-t${p.id}`}>{b("Title", "العنوان")}</label><input id={`ep-t${p.id}`} name="title" defaultValue={p.title} required className="field" /></div>
        <div><label className="label" htmlFor={`ep-c${p.id}`}>{b("Category", "التصنيف")}</label><input id={`ep-c${p.id}`} name="category" defaultValue={p.category} className="field" /></div>
        <div><label className="label" htmlFor={`ep-d${p.id}`}>{b("Description", "الوصف")}</label><textarea id={`ep-d${p.id}`} name="description" defaultValue={p.description} rows={6} className="field" /></div>
        <CommentField />
      </ActionForm>
    </Modal></>);
}

export function EditApproveProfile({ g }: { g: Partial<Grad> & { id: number } }) {
  const [open, setOpen] = useState(false); const b = useBi();
  return (<>
    <button className="btn btn-line btn-sm" onClick={() => setOpen(true)}><Pencil size={14} />{b("Edit & approve", "تعديل واعتماد")}</button>
    <Modal open={open} onClose={() => setOpen(false)} title={b("Edit & approve profile", "تعديل الملف واعتماده")} wide>
      <ActionForm action={editApproveProfile} submit={b("Save edits & approve", "حفظ التعديلات والاعتماد")}>
        <input type="hidden" name="graduate_id" value={g.id} />
        <CommentField />
        <ProfileFields g={g} />
      </ActionForm>
    </Modal></>);
}

export function RejectProfile({ id }: { id: number }) {
  const [open, setOpen] = useState(false); const [reason, setReason] = useState(""); const b = useBi();
  return (<>
    <button className="btn btn-danger btn-sm" onClick={() => setOpen(true)}><X size={14} />{b("Reject", "رفض")}</button>
    <Modal open={open} onClose={() => setOpen(false)} title={b("Reject profile changes", "رفض تعديلات الملف")}>
      <label className="label" htmlFor={`rp-${id}`}>{b("Reason shown to the graduate", "السبب (يظهر للخريج)")}</label>
      <textarea id={`rp-${id}`} className="field" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} />
      <div className="flex gap-3 mt-5"><ActionButton action={async () => { const r = await reviewProfile(id, "reject", reason); if (r.ok) setOpen(false); return r; }} className="btn btn-danger">{b("Reject", "رفض")}</ActionButton><button className="btn btn-line" onClick={() => setOpen(false)}>{b("Cancel", "إلغاء")}</button></div>
    </Modal></>);
}
