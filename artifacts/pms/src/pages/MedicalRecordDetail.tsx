import { useParams, useLocation } from "wouter";
import Layout from "@/components/Layout";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  useGetMedicalRecord,
  getGetMedicalRecordQueryKey,
  useUpdateMedicalRecord,
  useDeleteMedicalRecord,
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
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit, FileText, User, Stethoscope, Trash2, ClipboardList, FlaskConical, Pill, HeartPulse, StickyNote } from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import { useState } from "react";

export default function MedicalRecordDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const recId = parseInt(id ?? "0");
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: record, isLoading } = useGetMedicalRecord(recId, {
    query: { enabled: !!recId, queryKey: getGetMedicalRecordQueryKey(recId) },
  });

  const deleteM = useDeleteMedicalRecord();

  function handleDelete() {
    deleteM.mutate({ id: recId }, {
      onSuccess() {
        toast.success("Medical record deleted");
        setLocation("/medical-records");
      },
      onError() { toast.error("Failed to delete record"); },
    });
  }

  if (isLoading) return (
    <Layout>
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Skeleton className="h-64 w-full" />
          <div className="lg:col-span-2"><Skeleton className="h-64 w-full" /></div>
        </div>
      </div>
    </Layout>
  );

  if (!record) return (
    <Layout>
      <div className="text-center py-20">
        <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
        <p className="text-muted-foreground font-medium">Record not found</p>
        <Button variant="ghost" className="mt-4" onClick={() => setLocation("/medical-records")}>
          <ArrowLeft className="w-4 h-4 mr-2" />Back to records
        </Button>
      </div>
    </Layout>
  );

  const sections = [
    { label: "Diagnosis", value: record.diagnosis, icon: HeartPulse, important: true },
    { label: "Presenting Symptoms", value: record.symptoms, icon: ClipboardList, important: false },
    { label: "Prescription / Medications", value: record.prescription, icon: Pill, important: false },
    { label: "Lab Results", value: record.labResults, icon: FlaskConical, important: false },
    { label: "Treatment Plan", value: record.treatmentPlan, icon: FileText, important: false },
    { label: "Clinical Notes", value: record.notes, icon: StickyNote, important: false },
  ];

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/medical-records")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Medical Record #{record.id}</h1>
              <p className="text-sm text-muted-foreground">Visit: {formatDateTime(record.visitDate)}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm"><Edit className="w-4 h-4 mr-2" />Edit</Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle>Edit Medical Record</DialogTitle></DialogHeader>
                <RecordEditForm record={record} onSuccess={() => {
                  setEditOpen(false);
                  qc.invalidateQueries({ queryKey: getGetMedicalRecordQueryKey(recId) });
                  toast.success("Record updated successfully");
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
          {/* People sidebar */}
          <div className="space-y-4">
            <Card className="border-card-border shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-semibold">Patient</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-sm space-y-1.5">
                <p className="font-semibold">{record.patient.firstName} {record.patient.lastName}</p>
                <p className="text-muted-foreground text-xs">{record.patient.phone}</p>
                {record.patient.email && <p className="text-muted-foreground text-xs">{record.patient.email}</p>}
                <Button variant="link" className="p-0 h-auto text-xs mt-1" onClick={() => setLocation(`/patients/${record.patientId}`)}>
                  View patient profile →
                </Button>
              </CardContent>
            </Card>

            <Card className="border-card-border shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-semibold">Attending Doctor</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-sm space-y-1.5">
                <p className="font-semibold">Dr. {record.doctor.firstName} {record.doctor.lastName}</p>
                <Badge variant="secondary" className="text-xs">{record.doctor.specialization}</Badge>
                <p className="text-muted-foreground text-xs">{record.doctor.phone}</p>
                <Button variant="link" className="p-0 h-auto text-xs mt-1" onClick={() => setLocation(`/doctors/${record.doctorId}`)}>
                  View doctor profile →
                </Button>
              </CardContent>
            </Card>

            <Card className="border-card-border shadow-sm">
              <CardContent className="p-4 text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-xs">Visit Date</span>
                  <span className="text-xs font-medium">{formatDate(record.visitDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-xs">Record ID</span>
                  <span className="text-xs font-mono font-medium">#{record.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-xs">Created</span>
                  <span className="text-xs font-medium">{formatDate(record.createdAt)}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Record details */}
          <div className="lg:col-span-2">
            <Card className="border-card-border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <CardTitle className="text-base">Clinical Details</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {sections.map(({ label, value, icon: Icon, important }) => (
                  value ? (
                    <div key={label} className={`border rounded-xl p-4 ${important ? "border-blue-200 bg-blue-50/50" : "border-border"}`}>
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className={`w-3.5 h-3.5 ${important ? "text-blue-600" : "text-muted-foreground"}`} />
                        <p className={`text-xs font-semibold uppercase tracking-wide ${important ? "text-blue-700" : "text-muted-foreground"}`}>
                          {label}
                        </p>
                      </div>
                      <p className={`text-sm leading-relaxed ${important ? "font-semibold text-slate-900" : "text-foreground"}`}>
                        {value}
                      </p>
                    </div>
                  ) : null
                ))}
                {sections.every(s => !s.value) && (
                  <div className="text-center py-8">
                    <FileText className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No clinical details recorded</p>
                    <Button variant="outline" size="sm" className="mt-3" onClick={() => setEditOpen(true)}>Add details</Button>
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
        title="Delete Medical Record"
        description="This will permanently delete this medical record. This action cannot be undone."
        confirmLabel="Delete Record"
        onConfirm={handleDelete}
      />
    </Layout>
  );
}

function RecordEditForm({
  record,
  onSuccess,
}: {
  record: {
    id: number;
    diagnosis: string;
    symptoms?: string | null;
    prescription?: string | null;
    labResults?: string | null;
    treatmentPlan?: string | null;
    notes?: string | null;
    visitDate: Date | string;
  };
  onSuccess: () => void;
}) {
  const updateMutation = useUpdateMedicalRecord();
  const [form, setForm] = useState({
    diagnosis: record.diagnosis,
    symptoms: record.symptoms ?? "",
    prescription: record.prescription ?? "",
    labResults: record.labResults ?? "",
    treatmentPlan: record.treatmentPlan ?? "",
    notes: record.notes ?? "",
    visitDate: new Date(record.visitDate).toISOString().slice(0, 16),
  });

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })); }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateMutation.mutate({
      id: record.id,
      data: {
        ...form,
        visitDate: new Date(form.visitDate).toISOString(),
        symptoms: form.symptoms || undefined,
        prescription: form.prescription || undefined,
        labResults: form.labResults || undefined,
        treatmentPlan: form.treatmentPlan || undefined,
        notes: form.notes || undefined,
      },
    }, {
      onSuccess,
      onError: () => toast.error("Failed to update record"),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Visit Date *</Label>
        <Input type="datetime-local" value={form.visitDate} onChange={e => set("visitDate", e.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <Label>Primary Diagnosis *</Label>
        <Input value={form.diagnosis} onChange={e => set("diagnosis", e.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <Label>Presenting Symptoms</Label>
        <Textarea value={form.symptoms} onChange={e => set("symptoms", e.target.value)} rows={2} />
      </div>
      <div className="space-y-1.5">
        <Label>Prescription / Medications</Label>
        <Textarea value={form.prescription} onChange={e => set("prescription", e.target.value)} rows={3} />
      </div>
      <div className="space-y-1.5">
        <Label>Lab Results</Label>
        <Textarea value={form.labResults} onChange={e => set("labResults", e.target.value)} rows={2} />
      </div>
      <div className="space-y-1.5">
        <Label>Treatment Plan</Label>
        <Textarea value={form.treatmentPlan} onChange={e => set("treatmentPlan", e.target.value)} rows={2} />
      </div>
      <div className="space-y-1.5">
        <Label>Clinical Notes</Label>
        <Textarea value={form.notes} onChange={e => set("notes", e.target.value)} rows={2} />
      </div>
      <Button type="submit" className="w-full" disabled={updateMutation.isPending}>
        {updateMutation.isPending ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
