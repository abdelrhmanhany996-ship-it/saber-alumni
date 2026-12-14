import "server-only";
import { get, run, tx, setSetting, slugify, bootCtx } from "./db";
import { hashPassword } from "./auth";

export const SAMPLE_PASSWORD = "Sample#Pass2026";
const art = (s: string) => `/api/art/${encodeURIComponent(s)}`;
const av = (n: string) => `/api/avatar?name=${encodeURIComponent(n)}`;

let started: Promise<void> | null = null;
export function bootstrap(): Promise<void> {
  return (started ??= bootCtx.run(true, init).catch((e) => { started = null; throw e; }));
}
async function init() {
  if (await get("SELECT 1 FROM users LIMIT 1")) return;
  await tx(async () => {
    // Claim: only one instance seeds; concurrent callers wait on the unique key then skip.
    const claim = await run("INSERT INTO settings (key,value) VALUES ('seeded','1') ON CONFLICT (key) DO NOTHING");
    if (!claim.count) return;
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(), pw = process.env.ADMIN_PASSWORD;
    if (email && pw) await run("INSERT INTO users (email,password_hash,name,role) VALUES (?,?,?,'admin')", email, hashPassword(pw), "Administrator");
    const sample = process.env.SEED_SAMPLE_DATA ? process.env.SEED_SAMPLE_DATA === "1" : process.env.NODE_ENV !== "production";
    if (sample) await seedSample();
  });
}

async function seedSample() {
  {
    const ph = hashPassword(SAMPLE_PASSWORD);
    await run("INSERT INTO users (email,password_hash,name,role) VALUES (?,?,?,?)", "admin@sample.saber.test", ph, "Sample Admin", "admin");
    await run("INSERT INTO users (email,password_hash,name,role) VALUES (?,?,?,?)", "supervisor@sample.saber.test", ph, "Sample Supervisor", "supervisor");
    await setSetting("about_note", "");

    const courses = [
      ["3ds Max & Corona Visualization", "تصور معماري بـ 3ds Max و Corona", "Architectural Visualization", "Instructor A. Mansour"],
      ["Interior Design Mastery", "احتراف التصميم الداخلي", "Interior Design", "Instructor L. Haddad"],
      ["Revit BIM Professional", "ريفت BIM الاحترافي", "BIM & Drafting", "Instructor K. Farouk"],
      ["Unreal Engine for Architecture", "أنريل إنجن للعمارة", "Real-Time Visualization", "Instructor Y. Nasser"],
    ];
    const cid: number[] = [];
    for (const [en, ar, spec, ins] of courses) cid.push((await run("INSERT INTO courses (slug,name_en,name_ar,specialization,instructor) VALUES (?,?,?,?,?)", slugify(en), ar, spec, spec, ins)).id);
    const batchOf: Record<string, number> = {};
    const mk = async (ci: number, name: string, date: string) => { batchOf[`${ci}-${date.slice(0, 4)}`] = (await run("INSERT INTO batches (course_id,name,graduation_date) VALUES (?,?,?)", cid[ci], name, date)).id; };
    for (const ci of [0, 1, 2, 3]) { await mk(ci, "Batch 2024", "2024-06-30"); await mk(ci, "Batch 2025", "2025-06-30"); }
    await mk(0, "Batch 2026", "2026-06-30"); await mk(1, "Batch 2026", "2026-06-30");

    // [name, title, course, year, company, loc, yrs, status, avail, featured, skills, summary]
    type G = [string, string, number, number, string, string, number, string, number, number, string[], string];
    const G: G[] = [
      ["Layla Haddad", "Senior 3D Visualization Artist", 0, 2024, "Studio Meridian (sample)", "Cairo, Egypt", 6, "employed", 0, 1, ["3ds Max", "Corona Renderer", "Photoshop", "V-Ray"], "Photoreal exterior renders for high-rise residential."],
      ["Omar Farouk", "Architectural Designer", 2, 2024, "Arcline Studio (sample)", "Dubai, UAE", 4, "employed", 0, 1, ["Revit", "AutoCAD", "SketchUp", "Photoshop"], "BIM coordination and design development."],
      ["Nour El-Sayed", "Interior Designer", 1, 2025, "Freelance", "Alexandria, Egypt", 3, "freelance", 1, 1, ["SketchUp", "V-Ray", "AutoCAD", "Photoshop"], "Residential and boutique hospitality interiors."],
      ["Karim Mansour", "Real-Time Visualization Artist", 3, 2025, "Nova Spatial (sample)", "Riyadh, KSA", 5, "employed", 0, 1, ["Unreal Engine", "3ds Max", "Blender", "Photoshop"], "Interactive walkthroughs for developers."],
      ["Salma Ibrahim", "Junior Visualizer", 0, 2025, "—", "Giza, Egypt", 1, "seeking", 1, 0, ["3ds Max", "Corona Renderer", "Photoshop"], "Recent graduate focused on interior renders."],
      ["Youssef Nasser", "Lead Architect", 2, 2024, "Horizon Partners (sample)", "Doha, Qatar", 9, "employed", 0, 0, ["Revit", "AutoCAD", "SketchUp"], "Mixed-use design and delivery."],
      ["Dina Abdelrahman", "Interior Designer", 1, 2024, "Casa Atelier (sample)", "Cairo, Egypt", 5, "employed", 0, 0, ["SketchUp", "V-Ray", "Photoshop", "AutoCAD"], "Retail and workplace interiors."],
      ["Mostafa Adel", "Freelance Visualizer", 0, 2024, "Freelance", "Remote", 7, "freelance", 1, 1, ["3ds Max", "Corona Renderer", "Blender", "Photoshop"], "Exterior and landscape visualization for studios worldwide."],
      ["Rana Khaled", "BIM Technician", 2, 2025, "Structa (sample)", "Cairo, Egypt", 2, "employed", 0, 0, ["Revit", "AutoCAD"], "Revit families and documentation."],
      ["Tarek Samir", "Unreal Engine Artist", 3, 2024, "Pixelforma (sample)", "Amman, Jordan", 4, "employed", 1, 0, ["Unreal Engine", "Blender", "3ds Max"], "Real-time scenes for architecture and product."],
      ["Mariam Fathy", "Interior Visualizer", 1, 2026, "—", "Cairo, Egypt", 0, "seeking", 1, 0, ["3ds Max", "V-Ray", "Photoshop"], "Fresh graduate, portfolio of residential interiors."],
      ["Hassan Reda", "3D Artist", 0, 2026, "—", "Mansoura, Egypt", 1, "studying", 1, 0, ["3ds Max", "Corona Renderer", "Blender"], "Continuing studies in computer graphics."],
    ];
    const cats = ["Residential", "Commercial", "Hospitality", "Interior", "Exterior", "Landscape", "Concept"];
    const swPool = (sk: string[]) => sk.filter((s) => !["Photoshop"].includes(s)).slice(0, 3).concat("Photoshop").filter((v, i, a) => a.indexOf(v) === i);
    const titles = ["Skyline Residences", "Nile Edge Villa", "Atrium Offices", "Courtyard House", "Harbor Hotel Lobby", "Monolith Apartment", "Terrace Pavilion", "Sandstone Library", "Linear Park", "Loft No. 9", "Concrete Chapel", "Arcade Market"];
    let tcount = 0, pcount = 0;
    for (const [gi, [name, title, ci, yr, company, loc, yrs, st, av_, feat, skills, summary]] of G.entries()) {
      const slug = slugify(name);
      const gdate = `${yr}-06-30`;
      const stu = (await run("INSERT INTO training_students (external_ref,full_name,email,phone,course_id,batch_id,status,completed_at,certificate_code,is_sample) VALUES (?,?,?,?,?,?,?,?,?,1)",
        `SAMPLE-${1000 + ++tcount}`, name, `${slug}@example.test`, `+000 0000 ${1000 + gi}`, cid[ci], batchOf[`${ci}-${yr}`] ?? null, "completed", gdate, `SG-SAMPLE-${yr}-${100 + gi}`)).id;
      const gid = (await run(`INSERT INTO graduates (slug,student_id,full_name,title,specialization,company,location,years_exp,employment_status,available,verified,featured,bio,summary,achievements,interests,photo,cover,email,phone,show_email,show_phone,course_id,batch_id,graduation_date,linkedin,behance,website,is_sample)
        VALUES (?,?,?,?,?,?,?,?,?,?,1,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`,
        slug, stu, name, title, courses[ci][2], company, loc, yrs, st, av_, feat,
        `${summary} SAMPLE PROFILE — fictional placeholder text for development.\n\nPassionate about turning architectural intent into images and spaces that communicate clearly. Comfortable collaborating with architects, developers and marketing teams from concept through delivery.`,
        summary, "• Delivered 30+ projects across residential and commercial typologies.\n• Recognised internally for render quality and turnaround.", "Competitions, real-time workflows, sustainable design, teaching.",
        av(name), art(`${slug}-cover`), `${slug}@example.test`, `+000 0000 ${1000 + gi}`, gi % 2, gi % 3 === 0 ? 1 : 0, cid[ci], batchOf[`${ci}-${yr}`] ?? null, gdate,
        `https://www.linkedin.com/`, `https://www.behance.net/`, gi % 2 ? `https://example.test/${slug}` : null)).id;
      await run("UPDATE training_students SET graduate_id=? WHERE id=?", gid, stu);
      await run("INSERT INTO graduate_courses (graduate_id,course_id,batch_id,graduation_date,instructor,certificate_code,achievements) VALUES (?,?,?,?,?,?,?)", gid, cid[ci], batchOf[`${ci}-${yr}`] ?? null, gdate, courses[ci][3], `SG-SAMPLE-${yr}-${100 + gi}`, "Graduated with distinction (sample).");
      for (const [i, sk] of skills.entries()) await run("INSERT INTO skills (graduate_id,name,level) VALUES (?,?,?)", gid, sk, Math.max(2, 5 - (i > 2 ? 2 : i % 3)));
      if (yrs > 0) {
        if (company !== "Freelance" && company !== "—") await run("INSERT INTO experiences (graduate_id,company,position,start_date,is_current,responsibilities,achievements) VALUES (?,?,?,?,1,?,?)", gid, company, title, `${yr + 1}-01-01`, "Lead production on client projects; mentor junior team members.", "Cut average delivery time by 30% (sample).");
        if (yrs > 3) await run("INSERT INTO experiences (graduate_id,company,position,start_date,end_date,responsibilities,achievements) VALUES (?,?,?,?,?,?,?)", gid, "Previous Studio (sample)", "Junior " + title.replace(/^(Senior|Lead|Junior) /, ""), `${yr - 1}-02-01`, `${yr + 1}-01-01`, "Produced drawings and visuals under senior supervision.", "Promoted within 18 months (sample).");
        if (company === "Freelance") await run("INSERT INTO experiences (graduate_id,company,position,start_date,is_current,responsibilities) VALUES (?,?,?,?,1,?)", gid, "Independent", title, `${yr}-09-01`, "Client work for studios and developers.");
      }
      const nProj = 2 + (gi % 3);
      for (let k = 0; k < nProj; k++) {
        const t = titles[(gi * 3 + k) % titles.length];
        const pslug = `${slugify(t)}-${slug}-${k}`;
        const kind = k === 0 ? "course" : k === 1 && yrs > 0 ? "professional" : "course";
        const status = gi === 4 && k === 2 ? "pending" : "approved";
        const feat2 = k === 0 && feat ? 1 : 0;
        await run(`INSERT INTO projects (slug,graduate_id,kind,title,description,category,course_id,software,completed_at,cover,images,before_img,after_img,links,status,featured,is_sample)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`,
          pslug, gid, kind, t, `SAMPLE PROJECT — placeholder description. ${t} explores light, massing and material through a controlled visual narrative, developed ${kind === "course" ? "during the academy course" : "in professional practice"}.`,
          cats[(gi + k * 2) % cats.length], kind === "course" ? cid[ci] : null, JSON.stringify(swPool(skills)),
          kind === "course" ? `${yr}-0${3 + k}-15` : `${yr + 1}-0${2 + k}-10`, art(`${pslug}-0`), JSON.stringify([1, 2, 3, 4, 5].map((n) => art(`${pslug}-${n}`))),
          k === 0 ? art(`${pslug}-before`) : null, k === 0 ? art(`${pslug}-after`) : null, JSON.stringify(k === 0 ? [{ label: "Behance case study", url: "https://www.behance.net/" }] : []),
          status, feat2);
        pcount++;
      }
      void pcount;
    }

    // Completed Training OS students NOT yet converted → shows the conversion workflow
    const pending: [string, number, number][] = [["Ahmed Gamal", 0, 2026], ["Heba Wael", 1, 2026], ["Sherif Magdy", 0, 2026]];
    for (const [i, [name, ci, yr]] of pending.entries()) {
      const sid = (await run("INSERT INTO training_students (external_ref,full_name,email,phone,course_id,batch_id,status,completed_at,certificate_code,is_sample) VALUES (?,?,?,?,?,?,'completed',?,?,1)",
        `SAMPLE-${2000 + i}`, name, `${slugify(name)}@example.test`, `+000 0000 ${2000 + i}`, cid[ci], batchOf[`${ci}-${yr}`], `${yr}-06-30`, `SG-SAMPLE-${yr}-${900 + i}`)).id;
      for (let k = 0; k < 2; k++) {
        const s = `${slugify(name)}-course-${k}`;
        await run("INSERT INTO training_student_projects (student_id,title,description,software,cover,images,completed_at) VALUES (?,?,?,?,?,?,?)", sid, titles[(i * 2 + k + 5) % titles.length], "Final course project (sample).", JSON.stringify(["3ds Max", "Corona Renderer", "Photoshop"]), art(`${s}-0`), JSON.stringify([1, 2, 3].map((n) => art(`${s}-${n}`))), `${yr}-05-2${k}`);
      }
    }
    await run("INSERT INTO training_students (external_ref,full_name,email,phone,course_id,batch_id,status,is_sample) VALUES ('SAMPLE-3001','Ola Sameh','ola-sameh@example.test','+000 0000 3001',?,?,'enrolled',1)", cid[2], batchOf["2-2025"]);

    // Top Students + review-queue demos (clearly sample)
    for (const [slug, rank, note] of [["layla-haddad", 1, "Distinction · best visualization portfolio (sample)"], ["omar-farouk", 2, "Distinction · BIM coordination (sample)"], ["karim-mansour", 3, "Top real-time project of the year (sample)"], ["nour-el-sayed", 4, "Outstanding interiors portfolio (sample)"]] as const)
      await run("UPDATE graduates SET top_rank=?, top_note=? WHERE slug=?", rank, note, slug);
    const salma = (await get<{ id: number }>("SELECT id FROM graduates WHERE slug='salma-ibrahim'"))!;
    await run("INSERT INTO profile_drafts (graduate_id,data) VALUES (?,?)", salma.id, JSON.stringify({ full_name: "Salma Ibrahim", title: "Junior Visualizer", specialization: "Architectural Visualization", company: "—", location: "Giza, Egypt", years_exp: 1, employment_status: "seeking", available: true,
      bio: "SAMPLE PENDING SUBMISSION — updated biography waiting for supervisor approval.", summary: "Recent graduate focused on interior and exterior renders.", achievements: "", interests: "Real-time workflows", linkedin: "", behance: "", website: "", email: "salma-ibrahim@example.test", phone: "", show_email: true, show_phone: false }));
    await run("INSERT INTO experiences (graduate_id,company,position,start_date,is_current,responsibilities,status) VALUES (?,?,?,?,1,?,'pending')", salma.id, "Freelance (sample)", "3D Visualizer", "2026-01-01", "Interior renders for small studios.");
    await run("UPDATE projects SET review_note=?, staff_edited=1 WHERE slug=(SELECT slug FROM projects WHERE graduate_id=(SELECT id FROM graduates WHERE slug='layla-haddad') ORDER BY id LIMIT 1)", "Shortened the description and fixed the category (sample supervisor comment).");

    // Demo graduate login
    const demo = (await get<{ id: number }>("SELECT id FROM graduates WHERE slug='layla-haddad'"))!;
    await run("INSERT INTO users (email,password_hash,name,role,graduate_id) VALUES (?,?,?,?,?)", "layla@sample.saber.test", ph, "Layla Haddad", "graduate", demo.id);
  }
}
