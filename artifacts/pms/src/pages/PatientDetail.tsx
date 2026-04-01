import { useParams, useLocation } from "wouter";
import Layout from "@/components/Layout";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  useGetPatient,
  getGetPatientQueryKey,
  useUpdatePatient,
  useDeletePatient,
  useListAppointments,
  getListAppointmentsQueryKey,
  useListMedicalRecords,
  getListMedicalRecordsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit, Calendar, FileText, Phone, Mail, MapPin, AlertTriangle, Trash2, User } from "lucide-react";
import { formatDate, formatDateTime, getAge, statusColor, typeLabel } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useState } from "react";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

type Patient = {
  id: number;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup?: string | null;
  address?: string | null;
  emergencyContact?: string | null;
  emergencyPhone?: string | null;
  allergies?: string | null;
  notes?: string | null;
};

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const patientId = parseInt(id ?? "0");
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: patient, isLoading } = useGetPatient(patientId, {
    query: { enabled: !!patientId, queryKey: getGetPatientQueryKey(patientId) },
  });
  const { data: appointments } = useListAppointments({ patientId }, {
    query: { queryKey: getListAppointmentsQueryKey({ patientId }) },
  });
  const { data: records } = useListMedicalRecords({ patientId }, {
    query: { queryKey: getListMedicalRecordsQueryKey({ patientId }) },
  });

  const deleteM = useDeletePatient();

  function handleDelete() {
    deleteM.mutate({ id: patientId }, {
      onSuccess() {
        toast.success("Patient deleted");
        setLocation("/patients");
      },
      onError() { toast.error("Failed to delete patient"); },
    });
  }

  if (isLoading) return (
    <Layout>
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Skeleton className="h-64 w-full" />
          <div className="lg:col-span-2"><Skeleton className="h-64 w-full" /></div>
        </div>
      </div>
    </Layout>
  );

  if (!patient) return (
    <Layout>
      <div className="text-center py-20">
        <User className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
        <p className="text-muted-foreground font-medium">Patient not found</p>
        <Button variant="ghost" className="mt-4" onClick={() => setLocation("/patients")}>
          <ArrowLeft className="w-4 h-4 mr-2" />Back to patients
        </Button>
      </div>
    </Layout>
  );

  const genderColor: Record<string, string> = {
    male: "bg-blue-100 text-blue-700",
    female: "bg-pink-100 text-pink-700",
    other: "bg-purple-100 text-purple-700",
  };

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
              <p className="text-sm text-muted-foreground">Patient #{patient.id} · Registered {formatDate(patient.createdAt)}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Edit className="w-4 h-4 mr-2" />Edit
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle>Edit Patient</DialogTitle></DialogHeader>
                <PatientEditForm patient={patient as unknown as Patient} onSuccess={() => {
                  setEditOpen(false);
                  qc.invalidateQueries({ queryKey: getGetPatientQueryKey(patientId) });
                  toast.success("Patient updated successfully");
                }} />
              </DialogContent>
            </Dialog>
            <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30"
              onClick={() => setDeleteOpen(true)}>
              <Trash2 className="w-4 h-4 mr-2" />Delete
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Info card */}
          <div className="space-y-4">
            <Card className="border-card-border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xl font-bold text-primary">
                      {patient.firstName.charAt(0)}{patient.lastName.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <CardTitle className="text-base">{patient.firstName} {patient.lastName}</CardTitle>
                    <p className="text-sm text-muted-foreground">{getAge(patient.dateOfBirth)}</p>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block", genderColor[patient.gender] ?? "bg-gray-100 text-gray-700")}>
                      {patient.gender}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm divide-y divide-border">
                <div className="space-y-2.5 pb-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-xs">DOB: {formatDate(patient.dateOfBirth)}</span>
                  </div>
                  {patient.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="text-xs">{patient.phone}</span>
                    </div>
                  )}
                  {patient.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="text-xs truncate">{patient.email}</span>
                    </div>
                  )}
                  {patient.address && (
                    <div className="flex items-start gap-2 text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                      <span className="text-xs">{patient.address}</span>
                    </div>
                  )}
                </div>

                {patient.bloodGroup && (
                  <div className="py-3 flex items-center justify-between">
                    <span className="text-muted-foreground text-xs">Blood Group</span>
                    <span className="font-mono font-bold text-sm bg-red-50 text-red-700 px-2 py-0.5 rounded">{patient.bloodGroup}</span>
                  </div>
                )}

                {patient.allergies && (
                  <div className="py-3">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                      <span className="text-xs font-semibold text-amber-700">Allergies</span>
                    </div>
                    <p className="text-xs text-amber-800 bg-amber-50 rounded-lg p-2 border border-amber-100">{patient.allergies}</p>
                  </div>
                )}

                {(patient.emergencyContact || patient.emergencyPhone) && (
                  <div className="pt-3">
                    <p className="text-xs font-semibold text-muted-foreground mb-1.5">Emergency Contact</p>
                    {patient.emergencyContact && <p className="text-xs font-medium">{patient.emergencyContact}</p>}
                    {patient.emergencyPhone && <p className="text-xs text-muted-foreground">{patient.emergencyPhone}</p>}
                  </div>
                )}

                {patient.notes && (
                  <div className="pt-3">
                    <p className="text-xs font-semibold text-muted-foreground mb-1.5">Notes</p>
                    <p className="text-xs text-foreground leading-relaxed">{patient.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-5">
            {/* Appointments */}
            <Card className="border-card-border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <CardTitle className="text-base">Appointments</CardTitle>
                    <Badge variant="secondary" className="text-xs">{appointments?.total ?? 0}</Badge>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setLocation("/appointments")}>
                    View all
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {!appointments || appointments.data.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No appointments yet</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {appointments.data.slice(0, 6).map(appt => (
                      <div key={appt.id} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors cursor-pointer"
                        onClick={() => setLocation("/appointments")}>
                        <div>
                          <p className="text-sm font-medium">{formatDateTime(appt.scheduledAt)}</p>
                          <p className="text-xs text-muted-foreground">
                            Dr. {appt.doctor.firstName} {appt.doctor.lastName} · {typeLabel(appt.type)} · {appt.duration} min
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
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <CardTitle className="text-base">Medical Records</CardTitle>
                    <Badge variant="secondary" className="text-xs">{records?.total ?? 0}</Badge>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setLocation("/medical-records")}>
                    View all
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {!records || records.data.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No medical records yet</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {records.data.slice(0, 6).map(rec => (
                      <div key={rec.id} className="p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors cursor-pointer"
                        onClick={() => setLocation(`/medical-records/${rec.id}`)}>
                        <div className="flex items-start justify-between mb-1">
                          <p className="text-sm font-semibold">{rec.diagnosis}</p>
                          <p className="text-xs text-muted-foreground flex-shrink-0 ml-2">{formatDate(rec.visitDate)}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Dr. {rec.doctor.firstName} {rec.doctor.lastName}
                          {rec.prescription && ` · Rx: ${rec.prescription.length > 50 ? rec.prescription.substring(0, 50) + "…" : rec.prescription}`}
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

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Patient"
        description={`This will permanently delete ${patient.firstName} ${patient.lastName} and all their associated appointments and medical records. This action cannot be undone.`}
        confirmLabel="Delete Patient"
        onConfirm={handleDelete}
      />
    </Layout>
  );
}

function PatientEditForm({ patient, onSuccess }: { patient: Patient; onSuccess: () => void }) {
  const updateMutation = useUpdatePatient();
  const [form, setForm] = useState({
    firstName: patient.firstName,
    lastName: patient.lastName,
    email: patient.email ?? "",
    phone: patient.phone,
    dateOfBirth: patient.dateOfBirth,
    gender: patient.gender,
    bloodGroup: patient.bloodGroup ?? "",
    address: patient.address ?? "",
    emergencyContact: patient.emergencyContact ?? "",
    emergencyPhone: patient.emergencyPhone ?? "",
    allergies: patient.allergies ?? "",
    notes: patient.notes ?? "",
  });

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })); }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateMutation.mutate({
      id: patient.id,
      data: {
        ...form,
        gender: form.gender as "male" | "female" | "other",
        email: form.email || undefined,
        bloodGroup: form.bloodGroup || undefined,
        address: form.address || undefined,
        emergencyContact: form.emergencyContact || undefined,
        emergencyPhone: form.emergencyPhone || undefined,
        allergies: form.allergies || undefined,
        notes: form.notes || undefined,
      },
    }, {
      onSuccess,
      onError: () => toast.error("Failed to update patient"),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>First Name *</Label><Input value={form.firstName} onChange={e => set("firstName", e.target.value)} required /></div>
        <div className="space-y-1.5"><Label>Last Name *</Label><Input value={form.lastName} onChange={e => set("lastName", e.target.value)} required /></div>
      </div>
      <div className="space-y-1.5"><Label>Email</Label><Input type="email" value={form.email} onChange={e => set("email", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Phone *</Label><Input value={form.phone} onChange={e => set("phone", e.target.value)} required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Date of Birth *</Label>
          <Input type="date" value={form.dateOfBirth} onChange={e => set("dateOfBirth", e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label>Gender *</Label>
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
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>Emergency Contact</Label><Input value={form.emergencyContact} onChange={e => set("emergencyContact", e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Emergency Phone</Label><Input value={form.emergencyPhone} onChange={e => set("emergencyPhone", e.target.value)} /></div>
      </div>
      <div className="space-y-1.5"><Label>Allergies</Label><Input value={form.allergies} onChange={e => set("allergies", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Notes</Label><Textarea value={form.notes} onChange={e => set("notes", e.target.value)} rows={3} /></div>
      <Button type="submit" className="w-full" disabled={updateMutation.isPending}>
        {updateMutation.isPending ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
