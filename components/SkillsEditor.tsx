"use client";
import { useState, useTransition } from "react";
import { X, Plus } from "lucide-react";
import { saveSkills } from "@/lib/actions/graduate";
import { useToast } from "./Toast";
import { useRouter } from "next/navigation";

const PRESETS = ["3ds Max", "Corona Renderer", "V-Ray", "AutoCAD", "Revit", "Photoshop", "SketchUp", "Unreal Engine", "Blender", "Lumion", "D5 Render", "Enscape"];
export function SkillsEditor({ initial }: { initial: { name: string; level: number }[] }) {
  const [skills, setSkills] = useState(initial);
  const [custom, setCustom] = useState("");
  const [pending, start] = useTransition(); const toast = useToast(); const router = useRouter();
  const has = (n: string) => skills.some((s) => s.name.toLowerCase() === n.toLowerCase());
  const add = (n: string) => { n = n.trim().slice(0, 40); if (n && !has(n) && skills.length < 40) setSkills([...skills, { name: n, level: 3 }]); };
  return (
    <div className="space-y-8">
      <div>
        <p className="label">Software presets</p>
        <div className="flex flex-wrap gap-2">{PRESETS.map((p) => <button type="button" key={p} onClick={() => has(p) ? setSkills(skills.filter((s) => s.name.toLowerCase() !== p.toLowerCase())) : add(p)} aria-pressed={has(p)} className={`chip cursor-pointer ${has(p) ? "chip-on" : "hover:border-orange"}`}>{has(p) ? "✓ " : "+ "}{p}</button>)}</div>
      </div>
      <div className="flex gap-3 max-w-md">
        <input className="field" value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(custom); setCustom(""); } }} placeholder="Add a custom skill…" aria-label="Custom skill" maxLength={40} />
        <button type="button" className="btn btn-line" onClick={() => { add(custom); setCustom(""); }} aria-label="Add skill"><Plus size={16} /></button>
      </div>
      <ul className="space-y-3 max-w-xl">
        {skills.map((s, i) => (
          <li key={s.name} className="card flex items-center gap-4 p-3 ps-4">
            <span className="flex-1 text-sm">{s.name}</span>
            <div className="flex gap-1" role="radiogroup" aria-label={`${s.name} proficiency`}>
              {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={s.level === n} aria-label={`${n}/5`} onClick={() => setSkills(skills.map((x, j) => j === i ? { ...x, level: n } : x))} className="h-6 w-6 grid place-items-center group"><span className="h-[3px] w-5 block" style={{ background: n <= s.level ? "var(--orange)" : "var(--border)" }} /></button>)}
            </div>
            <button type="button" aria-label={`Remove ${s.name}`} onClick={() => setSkills(skills.filter((_, j) => j !== i))} className="p-2 text-muted hover:text-orange"><X size={16} /></button>
          </li>
        ))}
        {!skills.length && <li className="text-muted text-sm">No skills yet — pick from the presets above.</li>}
      </ul>
      <button className="btn btn-red" disabled={pending} onClick={() => start(async () => { const r = await saveSkills(skills); if (r.error) toast(r.error, "err"); else { toast("Skills saved"); router.refresh(); } })}>{pending ? "…" : "Save skills"}</button>
    </div>
  );
}
