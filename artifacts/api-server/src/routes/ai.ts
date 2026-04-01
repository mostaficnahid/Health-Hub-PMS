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

  const systemPrompt = `You are an expert clinical decision support assistant. When given patient symptoms, provide:
1. **Possible Diagnoses** (ranked by likelihood with brief reasoning)
2. **Recommended Tests** (lab work, imaging, etc.)
3. **Red Flags** to watch for
4. **Initial Management Steps**

Format your response with clear sections using markdown. Be concise and clinically precise. 
IMPORTANT: Always remind the clinician to use their own judgment and this is decision support only.`;

  const userPrompt = `Patient Symptoms: ${symptoms}
${patientAge ? `Age: ${patientAge}` : ""}
${patientGender ? `Gender: ${patientGender}` : ""}
${medicalHistory ? `Relevant Medical History: ${medicalHistory}` : ""}

Please provide a clinical assessment.`;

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

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

router.post("/ai/generate-notes", requireAuth, async (req, res): Promise<void> => {
  const { doctorNotes, patientName, diagnosis, visitType } = req.body;
  if (!doctorNotes) { res.status(400).json({ error: "doctorNotes required" }); return; }

  setSseHeaders(res);

  const systemPrompt = `You are a medical documentation specialist. Convert raw doctor notes into a structured SOAP note format:
- **Subjective**: Patient's chief complaint, history of present illness, symptoms
- **Objective**: Vital signs, physical examination findings, lab results
- **Assessment**: Diagnosis and clinical impressions
- **Plan**: Treatment plan, medications, follow-up instructions

Also generate a brief **Discharge Summary** section. Be professional and use appropriate medical terminology.`;

  const userPrompt = `Raw Doctor Notes: ${doctorNotes}
${patientName ? `Patient: ${patientName}` : ""}
${diagnosis ? `Primary Diagnosis: ${diagnosis}` : ""}
${visitType ? `Visit Type: ${visitType}` : ""}

Convert to structured SOAP notes.`;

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

  const lookAhead = new Date(preferredDate || new Date());
  lookAhead.setDate(lookAhead.getDate() + 30);

  const existingAppts = await db
    .select()
    .from(appointmentsTable)
    .where(and(
      eq(appointmentsTable.doctorId, Number(doctorId)),
      gte(appointmentsTable.scheduledAt, new Date()),
      ne(appointmentsTable.status, "cancelled"),
    ));

  const busySlots = existingAppts.map(a => a.scheduledAt?.toISOString()).filter(Boolean);

  const prompt = `You are a medical scheduling assistant. Suggest optimal appointment slots.

Doctor: Dr. ${doctor[0].firstName} ${doctor[0].lastName} (${doctor[0].specialization})
Patient: ${patient[0].firstName} ${patient[0].lastName}
Visit Reason: ${reason || "General Consultation"}
Preferred Date: ${preferredDate || new Date().toISOString().split("T")[0]}

Currently Busy Slots (already booked): ${busySlots.length > 0 ? busySlots.join(", ") : "No existing appointments"}

Provide 5 specific appointment slot recommendations in this JSON format only (no other text):
{
  "slots": [
    {
      "datetime": "YYYY-MM-DDTHH:MM:00",
      "reason": "Why this slot is ideal",
      "duration": "30 min",
      "priority": "high|medium|low"
    }
  ],
  "notes": "Any scheduling recommendations or considerations"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);
    res.json(parsed);
  } catch {
    res.json({ slots: [], notes: content });
  }
});

router.post("/ai/chat", requireAuth, async (req, res): Promise<void> => {
  const { messages: chatHistory, context } = req.body;
  if (!chatHistory || !Array.isArray(chatHistory)) { res.status(400).json({ error: "messages array required" }); return; }

  setSseHeaders(res);

  const systemPrompt = `You are MediCare AI, an intelligent medical assistant integrated into MediCare PMS. You help healthcare professionals with:
- Clinical decision support and diagnostic reasoning
- Medical terminology and drug information
- Treatment protocols and clinical guidelines
- Patient care planning
- Medical documentation and coding

${context ? `Current Context: ${context}` : ""}

Always be professional, evidence-based, and remind users that AI assistance complements but does not replace clinical judgment. Format responses clearly with markdown when helpful.`;

  const stream = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      ...chatHistory,
    ],
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) res.write(`data: ${JSON.stringify({ content })}\n\n`);
  }

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

export default router;
