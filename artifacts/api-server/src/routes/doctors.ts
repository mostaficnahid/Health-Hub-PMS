import { Router, type IRouter } from "express";
import { db, doctorsTable } from "@workspace/db";
import { eq, ilike, and, count, SQL } from "drizzle-orm";
import {
  CreateDoctorBody,
  UpdateDoctorBody,
  GetDoctorParams,
  UpdateDoctorParams,
  DeleteDoctorParams,
  ListDoctorsQueryParams,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/doctors", requireAuth, async (req, res): Promise<void> => {
  const parsed = ListDoctorsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { search, specialization, page, limit } = parsed.data;
  const offset = ((page ?? 1) - 1) * (limit ?? 20);
  const pageSize = limit ?? 20;

  const conditions: SQL[] = [];
  if (search) {
    conditions.push(
      ilike(doctorsTable.firstName, `%${search}%`)
    );
  }
  if (specialization) conditions.push(ilike(doctorsTable.specialization, `%${specialization}%`));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [doctors, totalResult] = await Promise.all([
    db.select().from(doctorsTable).where(whereClause).limit(pageSize).offset(offset).orderBy(doctorsTable.createdAt),
    db.select({ count: count() }).from(doctorsTable).where(whereClause),
  ]);

  const total = Number(totalResult[0]?.count ?? 0);
  res.json({
    data: doctors,
    total,
    page: page ?? 1,
    limit: pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
});

router.post("/doctors", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateDoctorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [doctor] = await db.insert(doctorsTable).values(parsed.data).returning();
  res.status(201).json(doctor);
});

router.get("/doctors/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetDoctorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, params.data.id));
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }

  res.json(doctor);
});

router.patch("/doctors/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateDoctorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateDoctorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [doctor] = await db
    .update(doctorsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(doctorsTable.id, params.data.id))
    .returning();

  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }

  res.json(doctor);
});

router.delete("/doctors/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteDoctorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [doctor] = await db.delete(doctorsTable).where(eq(doctorsTable.id, params.data.id)).returning();
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
