import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { patientsTable, doctorsTable, appointmentsTable, medicalRecordsTable, activityLogTable } from "@workspace/db";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding database...");

  // Admin user
  const hashedPw = await bcrypt.hash("admin123", 10);
  const hashedDrPw = await bcrypt.hash("doctor123", 10);

  const existingAdmin = await db.select().from(usersTable).where(eq(usersTable.email, "admin@medicare.com"));
  let adminUser: { id: number; role: string };
  let drSmithUser: { id: number; role: string };
  let drJohnsonUser: { id: number; role: string };

  if (existingAdmin.length === 0) {
    const [u1] = await db.insert(usersTable).values({
      name: "Admin User",
      email: "admin@medicare.com",
      passwordHash: hashedPw,
      role: "admin",
    }).returning();
    adminUser = u1;
    console.log("✅ Created admin user (admin@medicare.com / admin123)");
  } else {
    adminUser = existingAdmin[0];
    console.log("⏭️  Admin user already exists");
  }

  const existingDr1 = await db.select().from(usersTable).where(eq(usersTable.email, "dr.smith@medicare.com"));
  if (existingDr1.length === 0) {
    const [u2] = await db.insert(usersTable).values({
      name: "Dr. Sarah Smith",
      email: "dr.smith@medicare.com",
      passwordHash: hashedDrPw,
      role: "doctor",
    }).returning();
    drSmithUser = u2;
  } else {
    drSmithUser = existingDr1[0];
  }

  const existingDr2 = await db.select().from(usersTable).where(eq(usersTable.email, "dr.johnson@medicare.com"));
  if (existingDr2.length === 0) {
    const [u3] = await db.insert(usersTable).values({
      name: "Dr. Michael Johnson",
      email: "dr.johnson@medicare.com",
      passwordHash: hashedDrPw,
      role: "doctor",
    }).returning();
    drJohnsonUser = u3;
  } else {
    drJohnsonUser = existingDr2[0];
  }

  const existingRec = await db.select().from(usersTable).where(eq(usersTable.email, "reception@medicare.com"));
  if (existingRec.length === 0) {
    await db.insert(usersTable).values({
      name: "Jane Receptionist",
      email: "reception@medicare.com",
      passwordHash: await bcrypt.hash("recept123", 10),
      role: "receptionist",
    });
    console.log("✅ Created receptionist user (reception@medicare.com / recept123)");
  }

  // Doctors
  const existingDocs = await db.select().from(doctorsTable);
  let doc1: { id: number }, doc2: { id: number }, doc3: { id: number };

  if (existingDocs.length === 0) {
    const [d1] = await db.insert(doctorsTable).values({
      firstName: "Sarah",
      lastName: "Smith",
      email: "dr.smith@medicare.com",
      phone: "+1-555-0101",
      specialization: "Cardiology",
      licenseNumber: "MD-2024-001",
      qualification: "MD, FACC",
      experience: 12,
      availability: "Mon-Fri 9AM-5PM",
      bio: "Board-certified cardiologist with over 12 years of experience in interventional cardiology.",
    }).returning();

    const [d2] = await db.insert(doctorsTable).values({
      firstName: "Michael",
      lastName: "Johnson",
      email: "dr.johnson@medicare.com",
      phone: "+1-555-0102",
      specialization: "Internal Medicine",
      licenseNumber: "MD-2024-002",
      qualification: "MD, FACP",
      experience: 8,
      availability: "Mon-Sat 8AM-4PM",
      bio: "Specializes in complex internal medicine cases and chronic disease management.",
    }).returning();

    const [d3] = await db.insert(doctorsTable).values({
      firstName: "Emily",
      lastName: "Chen",
      email: "dr.chen@medicare.com",
      phone: "+1-555-0103",
      specialization: "Pediatrics",
      licenseNumber: "MD-2024-003",
      qualification: "MD, FAAP",
      experience: 6,
      availability: "Mon-Fri 10AM-6PM",
      bio: "Dedicated pediatrician specializing in child development and preventive care.",
    }).returning();

    doc1 = d1;
    doc2 = d2;
    doc3 = d3;
    console.log("✅ Created 3 doctors");
  } else {
    doc1 = existingDocs[0];
    doc2 = existingDocs[1] ?? existingDocs[0];
    doc3 = existingDocs[2] ?? existingDocs[0];
    console.log("⏭️  Doctors already exist");
  }

  // Patients
  const existingPatients = await db.select().from(patientsTable);
  let pat1: { id: number }, pat2: { id: number }, pat3: { id: number }, pat4: { id: number };

  if (existingPatients.length === 0) {
    const [p1] = await db.insert(patientsTable).values({
      firstName: "John",
      lastName: "Williams",
      email: "john.williams@email.com",
      phone: "+1-555-1001",
      dateOfBirth: "1985-03-15",
      gender: "male",
      bloodGroup: "O+",
      address: "123 Main Street, Springfield, IL 62701",
      emergencyContact: "Mary Williams",
      emergencyPhone: "+1-555-1002",
      allergies: "Penicillin",
      notes: "Patient has history of hypertension",
    }).returning();

    const [p2] = await db.insert(patientsTable).values({
      firstName: "Maria",
      lastName: "Garcia",
      email: "maria.garcia@email.com",
      phone: "+1-555-1003",
      dateOfBirth: "1992-07-22",
      gender: "female",
      bloodGroup: "A+",
      address: "456 Oak Avenue, Chicago, IL 60601",
      emergencyContact: "Carlos Garcia",
      emergencyPhone: "+1-555-1004",
      allergies: "Aspirin, Sulfa drugs",
    }).returning();

    const [p3] = await db.insert(patientsTable).values({
      firstName: "Robert",
      lastName: "Chen",
      email: "robert.chen@email.com",
      phone: "+1-555-1005",
      dateOfBirth: "1975-11-08",
      gender: "male",
      bloodGroup: "B+",
      address: "789 Elm Road, Evanston, IL 60201",
      emergencyContact: "Linda Chen",
      emergencyPhone: "+1-555-1006",
    }).returning();

    const [p4] = await db.insert(patientsTable).values({
      firstName: "Sophie",
      lastName: "Anderson",
      email: "sophie.anderson@email.com",
      phone: "+1-555-1007",
      dateOfBirth: "2010-04-18",
      gender: "female",
      bloodGroup: "AB+",
      address: "321 Pine Lane, Naperville, IL 60540",
      emergencyContact: "Tom Anderson",
      emergencyPhone: "+1-555-1008",
      notes: "Pediatric patient",
    }).returning();

    pat1 = p1;
    pat2 = p2;
    pat3 = p3;
    pat4 = p4;
    console.log("✅ Created 4 patients");
  } else {
    pat1 = existingPatients[0];
    pat2 = existingPatients[1] ?? existingPatients[0];
    pat3 = existingPatients[2] ?? existingPatients[0];
    pat4 = existingPatients[3] ?? existingPatients[0];
    console.log("⏭️  Patients already exist");
  }

  // Appointments
  const existingAppts = await db.select().from(appointmentsTable);
  if (existingAppts.length === 0) {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(now);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const lastWeek = new Date(now);
    lastWeek.setDate(lastWeek.getDate() - 7);

    await db.insert(appointmentsTable).values([
      {
        patientId: pat1.id,
        doctorId: doc1.id,
        scheduledAt: new Date(tomorrow.setHours(9, 0, 0, 0)).toISOString(),
        duration: 30,
        type: "consultation",
        status: "confirmed",
        reason: "Regular cardiac checkup",
      },
      {
        patientId: pat2.id,
        doctorId: doc2.id,
        scheduledAt: new Date(tomorrow.setHours(10, 30, 0, 0)).toISOString(),
        duration: 45,
        type: "follow_up",
        status: "scheduled",
        reason: "Follow up on blood test results",
      },
      {
        patientId: pat3.id,
        doctorId: doc1.id,
        scheduledAt: new Date(lastWeek.setHours(14, 0, 0, 0)).toISOString(),
        duration: 60,
        type: "consultation",
        status: "completed",
        reason: "Initial consultation for chest pain",
        notes: "Patient was referred for ECG",
      },
      {
        patientId: pat4.id,
        doctorId: doc3.id,
        scheduledAt: new Date(lastWeek.setHours(11, 0, 0, 0)).toISOString(),
        duration: 30,
        type: "routine_checkup",
        status: "completed",
        reason: "Annual wellness exam",
      },
      {
        patientId: pat1.id,
        doctorId: doc2.id,
        scheduledAt: new Date(nextWeek.setHours(15, 0, 0, 0)).toISOString(),
        duration: 30,
        type: "follow_up",
        status: "scheduled",
        reason: "Blood pressure monitoring",
      },
      {
        patientId: pat2.id,
        doctorId: doc1.id,
        scheduledAt: new Date(lastWeek.setHours(9, 0, 0, 0)).toISOString(),
        duration: 30,
        type: "consultation",
        status: "cancelled",
        reason: "Palpitation evaluation",
        notes: "Patient called to cancel",
      },
    ]);
    console.log("✅ Created 6 appointments");
  } else {
    console.log("⏭️  Appointments already exist");
  }

  // Medical records
  const existingRecords = await db.select().from(medicalRecordsTable);
  if (existingRecords.length === 0) {
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    await db.insert(medicalRecordsTable).values([
      {
        patientId: pat1.id,
        doctorId: doc1.id,
        visitDate: lastWeek.toISOString(),
        diagnosis: "Hypertension Stage 1",
        symptoms: "Elevated blood pressure readings (145/92 mmHg), occasional headaches",
        prescription: "Lisinopril 10mg once daily, Amlodipine 5mg once daily",
        treatmentPlan: "Lifestyle modification, low-sodium diet, 30 min daily exercise. Follow-up in 4 weeks.",
        notes: "Patient counseled on medication adherence and dietary changes",
      },
      {
        patientId: pat3.id,
        doctorId: doc1.id,
        visitDate: lastWeek.toISOString(),
        diagnosis: "Stable Angina Pectoris",
        symptoms: "Chest tightness on exertion, shortness of breath, pain radiating to left arm",
        prescription: "Nitroglycerin 0.4mg sublingual PRN, Aspirin 81mg daily, Metoprolol 25mg twice daily",
        labResults: "ECG shows ST-segment depression during stress. Troponin within normal limits.",
        treatmentPlan: "Cardiac catheterization scheduled. Avoid strenuous activity.",
        notes: "Referred to interventional cardiology for further evaluation",
      },
      {
        patientId: pat4.id,
        doctorId: doc3.id,
        visitDate: twoWeeksAgo.toISOString(),
        diagnosis: "Well Child Visit - Age 13",
        symptoms: "No complaints. Routine wellness exam.",
        prescription: "Influenza vaccine administered",
        labResults: "CBC normal, metabolic panel normal, vision 20/20 bilateral",
        treatmentPlan: "Continue routine care. HPV vaccine series to begin next visit.",
        notes: "Normal growth and development for age. Height: 158cm, Weight: 52kg",
      },
      {
        patientId: pat2.id,
        doctorId: doc2.id,
        visitDate: twoWeeksAgo.toISOString(),
        diagnosis: "Type 2 Diabetes Mellitus - Initial Diagnosis",
        symptoms: "Increased thirst, frequent urination, fatigue, blurred vision",
        prescription: "Metformin 500mg twice daily with meals",
        labResults: "HbA1c: 7.8%, Fasting glucose: 196 mg/dL, Lipid panel: LDL 145 mg/dL",
        treatmentPlan: "Diabetes education referral, nutritionist consultation, glucose monitoring 2x daily",
        notes: "Patient educated on diabetes management. Follow-up labs in 3 months.",
      },
    ]);
    console.log("✅ Created 4 medical records");
  } else {
    console.log("⏭️  Medical records already exist");
  }

  // Activity log
  const existingActivity = await db.select().from(activityLogTable);
  if (existingActivity.length === 0) {
    const now = new Date().toISOString();
    await db.insert(activityLogTable).values([
      {
        type: "patient_created",
        description: "New patient John Williams registered",
        userId: adminUser.id,
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        type: "patient_created",
        description: "New patient Maria Garcia registered",
        userId: adminUser.id,
        createdAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        type: "appointment_scheduled",
        description: "Appointment booked for Robert Chen with Dr. Sarah Smith",
        userId: adminUser.id,
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        type: "appointment_completed",
        description: "Appointment completed for Sophie Anderson with Dr. Emily Chen",
        userId: adminUser.id,
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        type: "medical_record_added",
        description: "Medical record created for John Williams — Hypertension Stage 1",
        userId: adminUser.id,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        type: "appointment_cancelled",
        description: "Appointment cancelled for Maria Garcia with Dr. Sarah Smith",
        userId: adminUser.id,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        type: "medical_record_added",
        description: "Medical record created for Maria Garcia — Type 2 Diabetes Mellitus",
        userId: adminUser.id,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ]);
    console.log("✅ Created activity log entries");
  } else {
    console.log("⏭️  Activity log already has entries");
  }

  console.log("\n✅ Seed complete!");
  console.log("\n📋 Login credentials:");
  console.log("  Admin:         admin@medicare.com / admin123");
  console.log("  Doctor:        dr.smith@medicare.com / doctor123");
  console.log("  Receptionist:  reception@medicare.com / recept123");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
