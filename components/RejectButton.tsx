"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { Modal } from "./Modal";
import { ActionButton } from "./ActionForm";
import { moderateProject } from "@/lib/actions/admin";
export function RejectButton({ id }: { id: number }) {
  const [open, setOpen] = useState(false); const [reason, setReason] = useState("");
  return (<>
    <button className="btn btn-danger btn-sm" onClick={() => setOpen(true)}><X size={14} />Reject</button>
    <Modal open={open} onClose={() => setOpen(false)} title="Reject project">
      <label className="label" htmlFor={`rr-${id}`}>Reason shown to the graduate</label>
      <textarea id={`rr-${id}`} className="field" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} />
      <div className="flex gap-3 mt-5"><ActionButton action={async () => { const r = await moderateProject(id, "reject", reason); setOpen(false); return r; }} className="btn btn-danger">Reject project</ActionButton><button className="btn btn-line" onClick={() => setOpen(false)}>Cancel</button></div>
    </Modal></>);
}
