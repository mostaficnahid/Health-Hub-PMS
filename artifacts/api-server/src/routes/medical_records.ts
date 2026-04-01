import { Router, type IRouter } from "express";
import { db, medicalRecordsTable, patientsTable, doctorsTable, activityLogTable } from "@workspace/db";
import { eq, and, count, SQL } from "drizzle-orm";
import {
  CreateMedicalRecordBody,
  UpdateMedicalRecordBody,
  GetMedicalRecordParams,
  UpdateMedicalRecordParams,
  DeleteMedicalRecordParams,
  ListMedicalRecordsQueryParams,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

async function getRecordWithRelations(id: number) {
  const result = await db
    .select()
    .from(medicalRecordsTable)
    .leftJoin(patientsTable, eq(medicalRecordsTable.patientId, patientsTable.id))
    .leftJoin(doctorsTable, eq(medicalRecordsTable.doctorId, doctorsTable.id))
    .where(eq(medicalRecordsTable.id, id));

  if (!result[0]) return null;
  const { medical_records, patients, doctors } = result[0];
  return { ...medical_records, patient: patients!, doctor: doctors! };
}

router.get("/medical-records", requireAuth, async (req, res): Promise<void> => {
  const parsed = ListMedicalRecordsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { patientId, doctorId, page, limit } = parsed.data;
  const offset = ((page ?? 1) - 1) * (limit ?? 20);
  const pageSize = limit ?? 20;

  const conditions: SQL[] = [];
  if (patientId) conditions.push(eq(medicalRecordsTable.patientId, patientId));
  if (doctorId) conditions.push(eq(medicalRecordsTable.doctorId, doctorId));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, totalResult] = await Promise.all([
    db
      .select()
      .from(medicalRecordsTable)
      .leftJoin(patientsTable, eq(medicalRecordsTable.patientId, patientsTable.id))
      .leftJoin(doctorsTable, eq(medicalRecordsTable.doctorId, doctorsTable.id))
      .where(whereClause)
      .limit(pageSize)
      .offset(offset)
      .orderBy(medicalRecordsTable.visitDate),
    db.select({ count: count() }).from(medicalRecordsTable).where(whereClause),
  ]);

  const records = rows.map(({ medical_records, patients, doctors }) => ({
    ...medical_records,
    patient: patients!,
    doctor: doctors!,
  }));

  const total = Number(totalResult[0]?.count ?? 0);
  res.json({
    data: records,
    total,
    page: page ?? 1,
    limit: pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
});

router.post("/medical-records", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateMedicalRecordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [record] = await db.insert(medicalRecordsTable).values({
    ...parsed.data,
    visitDate: new Date(parsed.data.visitDate),
  }).returning();

  await db.insert(activityLogTable).values({
    type: "medical_record_added",
    description: `Medical record added for patient #${record.patientId}`,
    entityId: record.id,
  });

  const full = await getRecordWithRelations(record.id);
  res.status(201).json(full);
});

router.get("/medical-records/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetMedicalRecordParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const record = await getRecordWithRelations(params.data.id);
  if (!record) {
    res.status(404).json({ error: "Medical record not found" });
    return;
  }

  res.json(record);
});

router.patch("/medical-records/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateMedicalRecordParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateMedicalRecordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = { ...parsed.data, updatedAt: new Date() };
  if (parsed.data.visitDate) {
    updateData.visitDate = new Date(parsed.data.visitDate);
  }

  const [updated] = await db
    .update(medicalRecordsTable)
    .set(updateData)
    .where(eq(medicalRecordsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Medical record not found" });
    return;
  }

  const full = await getRecordWithRelations(updated.id);
  res.json(full);
});

router.delete("/medical-records/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteMedicalRecordParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [record] = await db.delete(medicalRecordsTable).where(eq(medicalRecordsTable.id, params.data.id)).returning();
  if (!record) {
    res.status(404).json({ error: "Medical record not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
