import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { relations } from "drizzle-orm";
import { z } from "zod/v4";
import { patientsTable } from "./patients";
import { doctorsTable } from "./doctors";
import { appointmentsTable } from "./appointments";

export const medicalRecordsTable = pgTable("medical_records", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull().references(() => patientsTable.id, { onDelete: "cascade" }),
  doctorId: integer("doctor_id").notNull().references(() => doctorsTable.id, { onDelete: "cascade" }),
  appointmentId: integer("appointment_id").references(() => appointmentsTable.id, { onDelete: "set null" }),
  diagnosis: text("diagnosis").notNull(),
  symptoms: text("symptoms"),
  prescription: text("prescription"),
  labResults: text("lab_results"),
  treatmentPlan: text("treatment_plan"),
  notes: text("notes"),
  visitDate: timestamp("visit_date", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const medicalRecordsRelations = relations(medicalRecordsTable, ({ one }) => ({
  patient: one(patientsTable, {
    fields: [medicalRecordsTable.patientId],
    references: [patientsTable.id],
  }),
  doctor: one(doctorsTable, {
    fields: [medicalRecordsTable.doctorId],
    references: [doctorsTable.id],
  }),
  appointment: one(appointmentsTable, {
    fields: [medicalRecordsTable.appointmentId],
    references: [appointmentsTable.id],
  }),
}));

export const insertMedicalRecordSchema = createInsertSchema(medicalRecordsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMedicalRecord = z.infer<typeof insertMedicalRecordSchema>;
export type MedicalRecord = typeof medicalRecordsTable.$inferSelect;
