import "server-only";

/**
 * Bridge to the Training Management System (separate repo, Firebase). Graduates sign in with their Training ID + password;
 * the password is verified by the Training backend (`alumniBridge` Cloud Function, see integration/training-alumni-bridge.js) —
 * Alumni never stores or sees Training password hashes. Eligibility (course completed) is decided by Training.
 */
export type TrainingStudent = { sidn: string; name: string; email?: string; phone?: string; course?: string; completedAt?: string };
export type TrainingResult = { status: "ok"; student: TrainingStudent } | { status: "invalid" | "not_eligible" | "locked" | "off" | "error" };

export const trainingEnabled = () => !!(process.env.TRAINING_BRIDGE_URL && process.env.TRAINING_BRIDGE_KEY);

export async function verifyTraining(loginId: string, password: string): Promise<TrainingResult> {
  if (!trainingEnabled()) return { status: "off" };
  try {
    const r = await fetch(process.env.TRAINING_BRIDGE_URL!, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(12_000),
      headers: { "content-type": "application/json", "x-automation-key": process.env.TRAINING_BRIDGE_KEY! },
      body: JSON.stringify({ action: "verify", loginId: loginId.slice(0, 100), password: password.slice(0, 200) }),
    });
    if (r.status === 401) return { status: "invalid" };
    if (r.status === 429) return { status: "locked" };
    if (r.status === 403) return { status: "not_eligible" };
    if (!r.ok) return { status: "error" };
    const j = await r.json();
    if (!j?.ok || !j.student?.sidn) return { status: "invalid" };
    if (j.eligible === false) return { status: "not_eligible" };
    const s = j.student;
    return { status: "ok", student: { sidn: String(s.sidn).slice(0, 60), name: String(s.name || "").slice(0, 120) || "Graduate", email: s.email ? String(s.email).slice(0, 200) : undefined, phone: s.phone ? String(s.phone).slice(0, 30) : undefined, course: s.course ? String(s.course).slice(0, 120) : undefined, completedAt: s.completedAt ? String(s.completedAt).slice(0, 10) : undefined } };
  } catch { return { status: "error" }; }
}
