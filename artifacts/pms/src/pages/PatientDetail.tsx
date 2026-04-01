import { useParams, useLocation } from "wouter";
import Layout from "@/components/Layout";
import {
  useGetPatient,
  getGetPatientQueryKey,
  useUpdatePatient,
  useListAppointments,
  getListAppointmentsQueryKey,
  useListMedicalRecords,
  getListMedicalRecordsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit, Calendar, FileText } from "lucide-react";
import { formatDate, formatDateTime, getAge, statusColor, typeLabel } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useState } from "react";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const patientId = parseInt(id ?? "0");
  const [editOpen, setEditOpen] = useState(false);

  const { data: patient, isLoading } = useGetPatient(patientId, {
    query: { enabled: !!patientId, queryKey: getGetPatientQueryKey(patientId) },
  });
  const { data: appointments } = useListAppointments({ patientId }, {
    query: { queryKey: getListAppointmentsQueryKey({ patientId }) },
  });
  const { data: records } = useListMedicalRecords({ patientId }, {
    query: { queryKey: getListMedicalRecordsQueryKey({ patientId }) },
  });

  const updateMutation = useUpdatePatient();

  if (isLoading) return (
    <Layout>
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-1"><Skeleton className="h-64 w-full" /></div>
          <div className="lg:col-span-2"><Skeleton className="h-64 w-full" /></div>
        </div>
      </div>
    </Layout>
  );

  if (!patient) return (
    <Layout>
      <div className="text-center py-20">
        <p className="text-muted-foreground">Patient not found</p>
        <Button variant="ghost" className="mt-4" onClick={() => setLocation("/patients")}>
          <ArrowLeft className="w-4 h-4 mr-2" />Back to patients
        </Button>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/patients")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">{patient.firstName} {patient.lastName}</h1>
              <p className="text-sm text-muted-foreground">Patient #{patient.id}</p>
            </div>
          </div>
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-2" />Edit
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Edit Patient</DialogTitle></DialogHeader>
              <PatientEditForm patient={patient} onSuccess={() => {
                setEditOpen(false);
                qc.invalidateQueries({ queryKey: getGetPatientQueryKey(patientId) });
              }} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Info card */}
          <Card className="border-card-border shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
                  <span className="text-xl font-bold text-primary">
                    {patient.firstName.charAt(0)}{patient.lastName.charAt(0)}
                  </span>
                </div>
                <div>
                  <CardTitle className="text-base">{patient.firstName} {patient.lastName}</CardTitle>
                  <p className="text-sm text-muted-foreground">{getAge(patient.dateOfBirth)} · {patient.gender}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {[
                { label: "Date of Birth", value: formatDate(patient.dateOfBirth) },
                { label: "Blood Group", value: patient.bloodGroup ?? "—" },
                { label: "Phone", value: patient.phone },
                { label: "Email", value: patient.email ?? "—" },
                { label: "Address", value: patient.address ?? "—" },
                { label: "Allergies", value: patient.allergies ?? "None reported" },
                { label: "Emergency Contact", value: patient.emergencyContact ?? "—" },
                { label: "Emergency Phone", value: patient.emergencyPhone ?? "—" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-medium text-right max-w-[60%]">{value}</span>
                </div>
              ))}
              {patient.notes && (
                <div className="pt-2 border-t border-border">
                  <p className="text-muted-foreground mb-1">Notes</p>
                  <p className="text-foreground">{patient.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-5">
            {/* Appointments */}
            <Card className="border-card-border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <CardTitle className="text-base">Appointments ({appointments?.total ?? 0})</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {appointments?.data.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">No appointments yet</p>
                ) : (
                  <div className="space-y-2">
                    {appointments?.data.slice(0, 5).map(appt => (
                      <div key={appt.id} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors cursor-pointer"
                        onClick={() => setLocation(`/appointments`)}>
                        <div>
                          <p className="text-sm font-medium">{formatDateTime(appt.scheduledAt)}</p>
                          <p className="text-xs text-muted-foreground">
                            Dr. {appt.doctor.firstName} {appt.doctor.lastName} · {typeLabel(appt.type)}
                          </p>
                        </div>
                        <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", statusColor(appt.status))}>
                          {appt.status.replace("_", " ")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Medical records */}
            <Card className="border-card-border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <CardTitle className="text-base">Medical Records ({records?.total ?? 0})</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {records?.data.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">No medical records yet</p>
                ) : (
                  <div className="space-y-2">
                    {records?.data.slice(0, 5).map(rec => (
                      <div key={rec.id} className="p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors cursor-pointer"
                        onClick={() => setLocation(`/medical-records/${rec.id}`)}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium">{rec.diagnosis}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(rec.visitDate)}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Dr. {rec.doctor.firstName} {rec.doctor.lastName}
                          {rec.prescription && ` · ${rec.prescription.substring(0, 40)}...`}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function PatientEditForm({ patient, onSuccess }: { patient: Parameters<typeof useGetPatient>[0] extends number ? Awaited<ReturnType<typeof useGetPatient>> extends { data?: infer D } ? D : never : never; onSuccess: () => void }) {
  const updateMutation = useUpdatePatient();
  const [form, setForm] = useState({
    firstName: (patient as { firstName: string }).firstName ?? "",
    lastName: (patient as { lastName: string }).lastName ?? "",
    email: (patient as { email?: string | null }).email ?? "",
    phone: (patient as { phone: string }).phone ?? "",
    dateOfBirth: (patient as { dateOfBirth: string }).dateOfBirth ?? "",
    gender: (patient as { gender: string }).gender ?? "male",
    bloodGroup: (patient as { bloodGroup?: string | null }).bloodGroup ?? "",
    address: (patient as { address?: string | null }).address ?? "",
    emergencyContact: (patient as { emergencyContact?: string | null }).emergencyContact ?? "",
    emergencyPhone: (patient as { emergencyPhone?: string | null }).emergencyPhone ?? "",
    allergies: (patient as { allergies?: string | null }).allergies ?? "",
    notes: (patient as { notes?: string | null }).notes ?? "",
  });

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })); }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateMutation.mutate({ id: (patient as { id: number }).id, data: form }, { onSuccess });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>First Name</Label><Input value={form.firstName} onChange={e => set("firstName", e.target.value)} required /></div>
        <div className="space-y-1.5"><Label>Last Name</Label><Input value={form.lastName} onChange={e => set("lastName", e.target.value)} required /></div>
      </div>
      <div className="space-y-1.5"><Label>Email</Label><Input type="email" value={form.email} onChange={e => set("email", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Phone</Label><Input value={form.phone} onChange={e => set("phone", e.target.value)} required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Date of Birth</Label>
          <Input type="date" value={form.dateOfBirth} onChange={e => set("dateOfBirth", e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label>Gender</Label>
          <Select value={form.gender} onValueChange={v => set("gender", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Blood Group</Label>
        <Select value={form.bloodGroup} onValueChange={v => set("bloodGroup", v)}>
          <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
          <SelectContent>
            {BLOOD_GROUPS.map(bg => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5"><Label>Address</Label><Input value={form.address} onChange={e => set("address", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Allergies</Label><Input value={form.allergies} onChange={e => set("allergies", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Notes</Label><Input value={form.notes} onChange={e => set("notes", e.target.value)} /></div>
      <Button type="submit" className="w-full" disabled={updateMutation.isPending}>
        {updateMutation.isPending ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
