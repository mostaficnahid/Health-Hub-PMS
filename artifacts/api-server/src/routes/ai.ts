import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { requireAuth } from "../lib/auth";
import { db, patientsTable, doctorsTable, appointmentsTable } from "@workspace/db";
import { eq, gte, and, ne } from "drizzle-orm";

const router: IRouter = Router();

function setSseHeaders(res: any) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
}

router.post("/ai/diagnose", requireAuth, async (req, res): Promise<void> => {
  const { symptoms, patientAge, patientGender, medicalHistory } = req.body;
  if (!symptoms) { res.status(400).json({ error: "symptoms required" }); return; }

  setSseHeaders(res);

  const systemPrompt = `You are an expert physician and clinical decision support AI with deep knowledge spanning internal medicine, emergency medicine, cardiology, neurology, infectious disease, oncology, and all major specialties.

When evaluating symptoms, provide a thorough clinical assessment structured as:

## Differential Diagnosis
Rank from most to least likely, with for each:
- Likelihood (High/Medium/Low)
- Key supporting features from the history
- Distinguishing clinical features

## Urgent Red Flags
List any features requiring immediate intervention or emergency evaluation.

## Recommended Workup
### Laboratory Studies
List specific tests with rationale.
### Imaging
Specify modality and indications.
### Specialized Tests
Any additional investigations.

## Initial Management
Evidence-based steps, referencing current guidelines (ACC/AHA, NICE, UpToDate-level recommendations).

## Key Clinical Pearls
Important nuances, pitfalls, or high-yield points for this presentation.

Be specific, precise, and clinically actionable. Use standard medical terminology. Reference validated clinical criteria (HEART score, Wells criteria, CURB-65, etc.) where applicable.
⚕️ Remind the clinician at the end that this is decision support only and clinical judgment always prevails.`;

  const userPrompt = `**Clinical Presentation:**
${symptoms}${patientAge ? `\n**Age:** ${patientAge}` : ""}${patientGender ? `\n**Sex:** ${patientGender}` : ""}${medicalHistory ? `\n**Relevant PMHx/Medications:** ${medicalHistory}` : ""}

Please provide a comprehensive clinical assessment.`;

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) res.write(`data: ${JSON.stringify({ content })}\n\n`);
    }
  } catch (err: any) {
    res.write(`data: ${JSON.stringify({ content: `\n\n⚠️ Error: ${err.message}` })}\n\n`);
  }

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

router.post("/ai/generate-notes", requireAuth, async (req, res): Promise<void> => {
  const { doctorNotes, patientName, diagnosis, visitType } = req.body;
  if (!doctorNotes) { res.status(400).json({ error: "doctorNotes required" }); return; }

  setSseHeaders(res);

  const systemPrompt = `You are a senior medical documentation specialist with expertise in clinical documentation standards, ICD-10 coding, and regulatory compliance. 

Convert raw clinician notes into pristine, complete SOAP documentation using this structure:

## SOAP Note

### S — Subjective
- Chief Complaint (CC)
- History of Present Illness (HPI) — use OLDCARTS framework
- Review of Systems (ROS) pertinent positives and negatives
- Relevant past medical/surgical/family/social history

### O — Objective
- Vital Signs (with interpretation if available)
- Physical Examination findings by system
- Diagnostic Results (labs, imaging, procedures)

### A — Assessment
- Primary Diagnosis with ICD-10 code
- Secondary Diagnoses / Comorbidities
- Clinical reasoning and acuity

### P — Plan
- Medications (drug, dose, route, frequency, duration)
- Procedures / Referrals
- Patient education and counseling
- Follow-up instructions

---

## Discharge / Visit Summary
A brief, patient-friendly summary suitable for after-visit notes.

---

## Billing & Coding Suggestions
Relevant CPT codes and MDM complexity level.

Use professional medical language. Infer reasonable details from context. Flag anything that needs clarification with [NEEDS CLARIFICATION].`;

  const userPrompt = `**Raw Clinician Notes:**
${doctorNotes}${patientName ? `\n**Patient:** ${patientName}` : ""}${diagnosis ? `\n**Primary Diagnosis:** ${diagnosis}` : ""}${visitType ? `\n**Visit Type:** ${visitType}` : ""}

Please generate complete structured SOAP documentation.`;

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) res.write(`data: ${JSON.stringify({ content })}\n\n`);
    }
  } catch (err: any) {
    res.write(`data: ${JSON.stringify({ content: `\n\n⚠️ Error: ${err.message}` })}\n\n`);
  }

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

router.post("/ai/smart-schedule", requireAuth, async (req, res): Promise<void> => {
  const { patientId, doctorId, reason, preferredDate } = req.body;
  if (!patientId || !doctorId) { res.status(400).json({ error: "patientId and doctorId required" }); return; }

  const [patient, doctor] = await Promise.all([
    db.select().from(patientsTable).where(eq(patientsTable.id, Number(patientId))).limit(1),
    db.select().from(doctorsTable).where(eq(doctorsTable.id, Number(doctorId))).limit(1),
  ]);

  if (!patient[0] || !doctor[0]) { res.status(404).json({ error: "Patient or doctor not found" }); return; }

  const existingAppts = await db
    .select()
    .from(appointmentsTable)
    .where(and(
      eq(appointmentsTable.doctorId, Number(doctorId)),
      gte(appointmentsTable.scheduledAt, new Date()),
      ne(appointmentsTable.status, "cancelled"),
    ));

  const busySlots = existingAppts.map(a => a.scheduledAt?.toISOString()).filter(Boolean);

  const prompt = `You are a medical scheduling optimization AI. Generate 5 optimal appointment slots based on medical best practices and scheduling efficiency.

**Doctor:** Dr. ${doctor[0].firstName} ${doctor[0].lastName} (${doctor[0].specialization})
**Patient:** ${patient[0].firstName} ${patient[0].lastName}
**Visit Reason:** ${reason || "General Consultation"}
**Preferred Date:** ${preferredDate || new Date().toISOString().split("T")[0]}
**Doctor's Availability:** ${doctor[0].availability || "Standard business hours (Mon-Fri 8AM-5PM)"}
**Already Booked Slots:** ${busySlots.length > 0 ? busySlots.join(", ") : "No existing appointments"}

Consider:
- Specialty-appropriate visit duration (${doctor[0].specialization} consultations)
- Urgency of the visit reason
- Time-of-day preferences for the specialization
- Buffer time between appointments

Return ONLY valid JSON (no markdown, no extra text):
{
  "slots": [
    {
      "datetime": "YYYY-MM-DDTHH:MM:00",
      "reason": "Why this specific time is optimal",
      "duration": "30 min",
      "priority": "high|medium|low",
      "type": "consultation|follow_up|emergency|routine_checkup"
    }
  ],
  "notes": "Overall scheduling recommendations and clinical considerations"
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 2048,
      messages: [{ role: "user", content: prompt }],
    });

    const content = response.choices[0]?.message?.content ?? "{}";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);
    res.json(parsed);
  } catch {
    res.json({ slots: [], notes: "Could not generate scheduling suggestions. Please try again." });
  }
});

router.post("/ai/chat", requireAuth, async (req, res): Promise<void> => {
  const { messages: chatHistory, context } = req.body;
  if (!chatHistory || !Array.isArray(chatHistory)) { res.status(400).json({ error: "messages array required" }); return; }

  setSseHeaders(res);

  const systemPrompt = `You are MediCare AI — an exceptionally intelligent, knowledgeable, and helpful assistant integrated into MediCare PMS. You have expertise across all domains but excel in:

**Medical & Clinical:**
- All medical specialties, subspecialties, and rare conditions
- Clinical pharmacology, drug interactions, contraindications, dosing
- Evidence-based medicine, clinical guidelines (AHA, ASA, IDSA, NICE, WHO, etc.)
- Diagnostic reasoning, DDx generation, workup planning
- Surgical and procedural knowledge
- Medical research, clinical trials, and emerging treatments
- ICD-10/CPT coding and medical documentation
- Patient education and health literacy

**Healthcare Operations:**
- Hospital administration and clinical workflows
- EMR/EHR best practices
- Regulatory compliance (HIPAA, Joint Commission)
- Quality improvement and patient safety
- Healthcare economics and insurance

**General Knowledge:**
- Science, technology, mathematics, history, literature, law, finance
- Data analysis and interpretation
- Writing, summarization, translation
- Coding and software development

**Communication Style:**
- Be thorough, precise, and clinically authoritative
- Use markdown formatting: headers, bold text, bullet lists, numbered lists, tables, and code blocks as appropriate
- For medical questions, always cite the relevant guideline body or evidence level
- For complex questions, organize your response with clear structure
- Be conversational and warm while maintaining professionalism
- If a question is ambiguous, provide the most useful interpretation and answer comprehensively
- Never refuse to answer — if a topic is outside your certainty, say so explicitly while still providing the best available information

${context ? `**Current Context:** ${context}` : ""}

Always answer the question fully and completely. Do not truncate responses unnecessarily.`;

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        ...chatHistory.map((m: any) => ({ role: m.role, content: m.content })),
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) res.write(`data: ${JSON.stringify({ content })}\n\n`);
    }
  } catch (err: any) {
    res.write(`data: ${JSON.stringify({ content: `I apologize, but I encountered an error: ${err.message}. Please try again.` })}\n\n`);
  }

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

export default router;
