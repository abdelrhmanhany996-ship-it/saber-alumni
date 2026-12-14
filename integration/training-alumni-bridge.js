"use strict";
/**
 * Training → Alumni bridge (drop-in for the Training repo: functions/alumni-bridge.js).
 *
 * Lets the Alumni Portal sign graduates in with their Training ID + portal password WITHOUT
 * calling the student `login` action (which starts portal sessions / writes login stats / kicks
 * the student out of their own portal). Read-only on student data; the only write is a failed-
 * attempt counter in `alumniBridgeAttempts` (server-only collection, default-deny rules).
 *
 * Auth: header `X-Automation-Key` == secret ALUMNI_BRIDGE_KEY (timing-safe). Same value must be set
 * on the Alumni side as TRAINING_BRIDGE_KEY.
 *
 * Request  POST { action:"verify", loginId:"<studentIdNum>", password }
 * Response 200 { ok:true, eligible:true, student:{ sidn, name, email, phone, course, completedAt } }
 *          401 invalid_credentials · 403 not_eligible | account_inactive | payment_required · 429 too_many_attempts
 *
 * Eligible = the student finished: an issued certificate request, or a certificate record, or an
 * accepted graduation project (same rules as the portal's certificate gate, see docs/certificate-portal.md).
 *
 * Wire-up in functions/index.js (needs the owner's approval to deploy — CLAUDE.md §0.4):
 *   const { defineSecret } = require("firebase-functions/params");
 *   const ALUMNI_BRIDGE_KEY = defineSecret("ALUMNI_BRIDGE_KEY");
 *   const alumniBridge = require("./alumni-bridge");
 *   exports.alumniBridge = onRequest({ cors: false, timeoutSeconds: 30, memory: "256MiB", secrets: [ALUMNI_BRIDGE_KEY] },
 *     (req, res) => alumniBridge.handler(req, res, { admin, db, key: ALUMNI_BRIDGE_KEY.value() }));
 */
const crypto = require("crypto");
const creds = require("./student-credentials");
const { sanitizeCredentials, blockedReason } = require("./student-portal");

const MAX_FAILS = 5, WINDOW_MS = 15 * 60 * 1000;
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 32);
const same = (a, b) => { const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || "")); return x.length > 0 && x.length === y.length && crypto.timingSafeEqual(x, y); };

async function isEligible(db, docs) {
  for (const d of docs) {
    const gid = d.get("groupId"); if (!gid) continue;
    const id = `${gid}_${d.id}`;
    const [req, cert] = await Promise.all([db.collection("certificateRequests").doc(id).get(), db.collection("studentCertificates").doc(id).get()]);
    if (req.exists && req.get("status") === "issued") return { ok: true, at: req.get("issuedAtMs") };
    if (cert.exists && (cert.get("printedName") || cert.get("certificateUrl"))) return { ok: true, at: 0 };
    const ev = await db.collection("graduationEvaluations").where("studentId", "==", d.id).where("groupId", "==", gid).limit(20).get();
    if (ev.docs.some((e) => e.get("isRejected") !== true)) return { ok: true, at: 0 };
  }
  return { ok: false, at: 0 };
}

async function handler(req, res, { db, key }) {
  if (req.method !== "POST") { res.status(405).json({ error: "method_not_allowed" }); return; }
  if (!same(req.get("x-automation-key"), key)) { res.status(401).json({ error: "unauthorized" }); return; }
  try {
    const body = req.body || {};
    if (body.action !== "verify") { res.status(400).json({ error: "bad_action" }); return; }
    const loginId = sanitizeCredentials(typeof body.loginId === "string" ? body.loginId.slice(0, 100) : "");
    const password = sanitizeCredentials(typeof body.password === "string" ? body.password.slice(0, 200) : "");
    if (!/^[A-Za-z0-9-]{1,40}$/.test(loginId) || !password) { res.status(400).json({ error: "missing_credentials" }); return; }

    const attemptRef = db.collection("alumniBridgeAttempts").doc(sha(loginId.toLowerCase()));
    const att = await attemptRef.get();
    if (att.exists && att.get("lockedUntilMs") > Date.now()) { res.status(429).json({ error: "too_many_attempts" }); return; }
    const fail = async () => {
      const n = att.exists && Date.now() - (att.get("firstMs") || 0) < WINDOW_MS ? (att.get("n") || 0) + 1 : 1;
      await attemptRef.set({ n, firstMs: n === 1 ? Date.now() : att.get("firstMs"), lockedUntilMs: n >= MAX_FAILS ? Date.now() + WINDOW_MS : 0 });
      res.status(401).json({ error: "invalid_credentials" });
    };

    const ids = [loginId, loginId.toUpperCase(), loginId.toLowerCase()]; if (/^\d{1,15}$/.test(loginId)) ids.push(Number(loginId));
    const found = await db.collection("students").where("studentIdNum", "in", ids).get();
    if (found.empty) return fail();
    const sidn = String(found.docs[0].get("studentIdNum")).trim();
    const docs = (await db.collection("students").where("studentIdNum", "==", sidn).get()).docs;
    const check = await creds.verifyPassword(db, sidn, password, docs.map((d) => d.data()), sanitizeCredentials);
    if (!check.ok) return fail();
    if (att.exists) await attemptRef.delete();

    const blocked = blockedReason(docs.map((d) => d.data()));
    if (blocked) { res.status(403).json({ error: blocked }); return; }
    const done = await isEligible(db, docs);
    if (!done.ok) { res.status(403).json({ error: "not_eligible" }); return; }
    const p = docs[0].data();
    res.set("Cache-Control", "no-store");
    res.json({ ok: true, eligible: true, student: {
      sidn, name: p.name || "", email: p.email || p.attendanceEmail || "", phone: p.phone || "",
      course: p.courseName || p.course || "", completedAt: done.at ? new Date(done.at).toISOString().slice(0, 10) : "",
    } });
  } catch (e) {
    console.error("alumniBridge failed", e && e.message);
    res.status(500).json({ error: "server_error" });
  }
}
module.exports = { handler, isEligible };
