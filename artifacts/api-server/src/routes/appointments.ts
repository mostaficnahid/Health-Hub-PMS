import { Router, type IRouter } from "express";
import { db, appointmentsTable, patientsTable, doctorsTable, activityLogTable } from "@workspace/db";
import { eq, and, count, SQL, gte, lte } from "drizzle-orm";
import {
  CreateAppointmentBody,
  UpdateAppointmentBody,
  GetAppointmentParams,
  UpdateAppointmentParams,
  DeleteAppointmentParams,
  ListAppointmentsQueryParams,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

async function getAppointmentWithRelations(id: number) {
  const result = await db
    .select()
    .from(appointmentsTable)
    .leftJoin(patientsTable, eq(appointmentsTable.patientId, patientsTable.id))
    .leftJoin(doctorsTable, eq(appointmentsTable.doctorId, doctorsTable.id))
    .where(eq(appointmentsTable.id, id));

  if (!result[0]) return null;

  const { appointments, patients, doctors } = result[0];
  return { ...appointments, patient: patients!, doctor: doctors! };
}

router.get("/appointments", requireAuth, async (req, res): Promise<void> => {
  const parsed = ListAppointmentsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { patientId, doctorId, status, date, page, limit } = parsed.data;
  const offset = ((page ?? 1) - 1) * (limit ?? 20);
  const pageSize = limit ?? 20;

  const conditions: SQL[] = [];
  if (patientId) conditions.push(eq(appointmentsTable.patientId, patientId));
  if (doctorId) conditions.push(eq(appointmentsTable.doctorId, doctorId));
  if (status) conditions.push(eq(appointmentsTable.status, status));
  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    conditions.push(gte(appointmentsTable.scheduledAt, start));
    conditions.push(lte(appointmentsTable.scheduledAt, end));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, totalResult] = await Promise.all([
    db
      .select()
      .from(appointmentsTable)
      .leftJoin(patientsTable, eq(appointmentsTable.patientId, patientsTable.id))
      .leftJoin(doctorsTable, eq(appointmentsTable.doctorId, doctorsTable.id))
      .where(whereClause)
      .limit(pageSize)
      .offset(offset)
      .orderBy(appointmentsTable.scheduledAt),
    db.select({ count: count() }).from(appointmentsTable).where(whereClause),
  ]);

  const appointments = rows.map(({ appointments, patients, doctors }) => ({
    ...appointments,
    patient: patients!,
    doctor: doctors!,
  }));

  const total = Number(totalResult[0]?.count ?? 0);
  res.json({
    data: appointments,
    total,
    page: page ?? 1,
    limit: pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
});

router.post("/appointments", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateAppointmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [appointment] = await db.insert(appointmentsTable).values({
    ...parsed.data,
    scheduledAt: new Date(parsed.data.scheduledAt),
  }).returning();

  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, appointment.patientId));

  await db.insert(activityLogTable).values({
    type: "appointment_scheduled",
    description: `Appointment scheduled for ${patient?.firstName} ${patient?.lastName}`,
    entityId: appointment.id,
  });

  const full = await getAppointmentWithRelations(appointment.id);
  res.status(201).json(full);
});

router.get("/appointments/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const appointment = await getAppointmentWithRelations(params.data.id);
  if (!appointment) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  res.json(appointment);
});

router.patch("/appointments/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateAppointmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = { ...parsed.data, updatedAt: new Date() };
  if (parsed.data.scheduledAt) {
    updateData.scheduledAt = new Date(parsed.data.scheduledAt);
  }

  const [updated] = await db
    .update(appointmentsTable)
    .set(updateData)
    .where(eq(appointmentsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  if (updated.status === "completed") {
    await db.insert(activityLogTable).values({
      type: "appointment_completed",
      description: `Appointment #${updated.id} marked as completed`,
      entityId: updated.id,
    }).catch(() => {});
  } else if (updated.status === "cancelled") {
    await db.insert(activityLogTable).values({
      type: "appointment_cancelled",
      description: `Appointment #${updated.id} was cancelled`,
      entityId: updated.id,
    }).catch(() => {});
  }

  const full = await getAppointmentWithRelations(updated.id);
  res.json(full);
});

router.delete("/appointments/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [appointment] = await db.delete(appointmentsTable).where(eq(appointmentsTable.id, params.data.id)).returning();
  if (!appointment) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
