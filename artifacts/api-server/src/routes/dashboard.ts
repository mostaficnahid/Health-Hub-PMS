import { Router, type IRouter } from "express";
import { db, patientsTable, doctorsTable, appointmentsTable, medicalRecordsTable, activityLogTable } from "@workspace/db";
import { count, eq, gte, sql, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import { GetRecentActivityQueryParams, GetTopDoctorsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/stats", requireAuth, async (_req, res): Promise<void> => {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalPatients,
    totalDoctors,
    totalAppointments,
    todayAppointments,
    completedAppointments,
    cancelledAppointments,
    totalMedicalRecords,
    newPatientsThisMonth,
  ] = await Promise.all([
    db.select({ count: count() }).from(patientsTable),
    db.select({ count: count() }).from(doctorsTable),
    db.select({ count: count() }).from(appointmentsTable),
    db.select({ count: count() }).from(appointmentsTable).where(gte(appointmentsTable.scheduledAt, startOfDay)),
    db.select({ count: count() }).from(appointmentsTable).where(eq(appointmentsTable.status, "completed")),
    db.select({ count: count() }).from(appointmentsTable).where(eq(appointmentsTable.status, "cancelled")),
    db.select({ count: count() }).from(medicalRecordsTable),
    db.select({ count: count() }).from(patientsTable).where(gte(patientsTable.createdAt, startOfMonth)),
  ]);

  res.json({
    totalPatients: Number(totalPatients[0]?.count ?? 0),
    totalDoctors: Number(totalDoctors[0]?.count ?? 0),
    totalAppointments: Number(totalAppointments[0]?.count ?? 0),
    todayAppointments: Number(todayAppointments[0]?.count ?? 0),
    completedAppointments: Number(completedAppointments[0]?.count ?? 0),
    cancelledAppointments: Number(cancelledAppointments[0]?.count ?? 0),
    totalMedicalRecords: Number(totalMedicalRecords[0]?.count ?? 0),
    newPatientsThisMonth: Number(newPatientsThisMonth[0]?.count ?? 0),
  });
});

router.get("/dashboard/appointments-by-status", requireAuth, async (_req, res): Promise<void> => {
  const rows = await db
    .select({ status: appointmentsTable.status, count: count() })
    .from(appointmentsTable)
    .groupBy(appointmentsTable.status);

  res.json(rows.map(r => ({ status: r.status, count: Number(r.count) })));
});

router.get("/dashboard/appointments-by-month", requireAuth, async (_req, res): Promise<void> => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const rows = await db
    .select({
      month: sql<string>`to_char(${appointmentsTable.scheduledAt}, 'Mon YYYY')`,
      monthOrder: sql<string>`to_char(${appointmentsTable.scheduledAt}, 'YYYY-MM')`,
      count: count(),
    })
    .from(appointmentsTable)
    .where(gte(appointmentsTable.scheduledAt, sixMonthsAgo))
    .groupBy(sql`to_char(${appointmentsTable.scheduledAt}, 'Mon YYYY')`, sql`to_char(${appointmentsTable.scheduledAt}, 'YYYY-MM')`)
    .orderBy(sql`to_char(${appointmentsTable.scheduledAt}, 'YYYY-MM')`);

  res.json(rows.map(r => ({ month: r.month, count: Number(r.count) })));
});

router.get("/dashboard/recent-activity", requireAuth, async (req, res): Promise<void> => {
  const parsed = GetRecentActivityQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 10) : 10;

  const rows = await db
    .select()
    .from(activityLogTable)
    .orderBy(activityLogTable.createdAt)
    .limit(limit);

  res.json(rows.map(r => ({
    id: r.id,
    type: r.type,
    description: r.description,
    entityId: r.entityId,
    createdAt: r.createdAt,
  })));
});

router.get("/dashboard/top-doctors", requireAuth, async (req, res): Promise<void> => {
  const parsed = GetTopDoctorsQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 5) : 5;

  const rows = await db
    .select({
      doctorId: doctorsTable.id,
      firstName: doctorsTable.firstName,
      lastName: doctorsTable.lastName,
      specialization: doctorsTable.specialization,
      appointmentCount: count(appointmentsTable.id),
    })
    .from(doctorsTable)
    .leftJoin(appointmentsTable, eq(doctorsTable.id, appointmentsTable.doctorId))
    .groupBy(doctorsTable.id, doctorsTable.firstName, doctorsTable.lastName, doctorsTable.specialization)
    .orderBy(sql`count(${appointmentsTable.id}) DESC`)
    .limit(limit);

  const completedRows = await Promise.all(
    rows.map(async r => {
      const [completed] = await db
        .select({ count: count() })
        .from(appointmentsTable)
        .where(eq(appointmentsTable.doctorId, r.doctorId));
      return {
        doctorId: r.doctorId,
        name: `Dr. ${r.firstName} ${r.lastName}`,
        specialization: r.specialization,
        appointmentCount: Number(r.appointmentCount),
        completedCount: Number(completed?.count ?? 0),
      };
    })
  );

  res.json(completedRows);
});

router.get("/dashboard/patients-by-gender", requireAuth, async (_req, res): Promise<void> => {
  const rows = await db
    .select({ gender: patientsTable.gender, count: count() })
    .from(patientsTable)
    .groupBy(patientsTable.gender);

  res.json(rows.map(r => ({ gender: r.gender, count: Number(r.count) })));
});

router.get("/dashboard/patient-growth", requireAuth, async (_req, res): Promise<void> => {
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
  twelveMonthsAgo.setDate(1);
  twelveMonthsAgo.setHours(0, 0, 0, 0);

  const rows = await db
    .select({
      month: sql<string>`to_char(${patientsTable.createdAt}, 'Mon YYYY')`,
      monthOrder: sql<string>`to_char(${patientsTable.createdAt}, 'YYYY-MM')`,
      count: count(),
    })
    .from(patientsTable)
    .where(gte(patientsTable.createdAt, twelveMonthsAgo))
    .groupBy(
      sql`to_char(${patientsTable.createdAt}, 'Mon YYYY')`,
      sql`to_char(${patientsTable.createdAt}, 'YYYY-MM')`
    )
    .orderBy(sql`to_char(${patientsTable.createdAt}, 'YYYY-MM')`);

  res.json(rows.map(r => ({ month: r.month, count: Number(r.count) })));
});

router.get("/dashboard/diagnosis-distribution", requireAuth, async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      diagnosis: medicalRecordsTable.diagnosis,
      count: count(),
    })
    .from(medicalRecordsTable)
    .groupBy(medicalRecordsTable.diagnosis)
    .orderBy(desc(count()))
    .limit(10);

  res.json(rows.map(r => ({ diagnosis: r.diagnosis || "Unspecified", count: Number(r.count) })));
});

router.get("/dashboard/appointment-types", requireAuth, async (_req, res): Promise<void> => {
  const rows = await db
    .select({ type: appointmentsTable.type, count: count() })
    .from(appointmentsTable)
    .groupBy(appointmentsTable.type);

  res.json(rows.map(r => ({ type: r.type || "General", count: Number(r.count) })));
});

export default router;
