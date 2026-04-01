import { useParams, useLocation } from "wouter";
import Layout from "@/components/Layout";
import {
  useGetMedicalRecord,
  getGetMedicalRecordQueryKey,
  useUpdateMedicalRecord,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit, FileText, User, Stethoscope } from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import { useState } from "react";

export default function MedicalRecordDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const recId = parseInt(id ?? "0");
  const [editOpen, setEditOpen] = useState(false);

  const { data: record, isLoading } = useGetMedicalRecord(recId, {
    query: { enabled: !!recId, queryKey: getGetMedicalRecordQueryKey(recId) },
  });

  if (isLoading) return <Layout><Skeleton className="h-64 w-full" /></Layout>;

  if (!record) return (
    <Layout>
      <div className="text-center py-20">
        <p className="text-muted-foreground">Record not found</p>
        <Button variant="ghost" className="mt-4" onClick={() => setLocation("/medical-records")}>
          <ArrowLeft className="w-4 h-4 mr-2" />Back
        </Button>
      </div>
    </Layout>
  );

  const fields = [
    { label: "Diagnosis", value: record.diagnosis, important: true },
    { label: "Symptoms", value: record.symptoms },
    { label: "Prescription", value: record.prescription },
    { label: "Lab Results", value: record.labResults },
    { label: "Treatment Plan", value: record.treatmentPlan },
    { label: "Notes", value: record.notes },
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
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm"><Edit className="w-4 h-4 mr-2" />Edit</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Edit Medical Record</DialogTitle></DialogHeader>
              <RecordEditForm record={record} onSuccess={() => {
                setEditOpen(false);
                qc.invalidateQueries({ queryKey: getGetMedicalRecordQueryKey(recId) });
              }} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* People */}
          <div className="space-y-4">
            <Card className="border-card-border shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-semibold">Patient</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <p className="font-medium">{record.patient.firstName} {record.patient.lastName}</p>
                <p className="text-muted-foreground">{record.patient.phone}</p>
                {record.patient.email && <p className="text-muted-foreground">{record.patient.email}</p>}
                <Button variant="link" className="p-0 h-auto text-xs" onClick={() => setLocation(`/patients/${record.patientId}`)}>
                  View patient profile
                </Button>
              </CardContent>
            </Card>

            <Card className="border-card-border shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-semibold">Doctor</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <p className="font-medium">Dr. {record.doctor.firstName} {record.doctor.lastName}</p>
                <p className="text-muted-foreground text-xs">{record.doctor.specialization}</p>
                <p className="text-muted-foreground">{record.doctor.phone}</p>
                <Button variant="link" className="p-0 h-auto text-xs" onClick={() => setLocation(`/doctors/${record.doctorId}`)}>
                  View doctor profile
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Record details */}
          <Card className="lg:col-span-2 border-card-border shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <CardTitle className="text-base">Clinical Notes</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.map(({ label, value, important }) => (
                value ? (
                  <div key={label} className="border border-border rounded-lg p-3">
                    <p className={`text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide`}>{label}</p>
                    <p className={`text-sm ${important ? "font-semibold text-foreground" : "text-foreground"}`}>{value}</p>
                  </div>
                ) : null
              ))}
              {fields.every(f => !f.value) && (
                <p className="text-sm text-muted-foreground py-4 text-center">No clinical details recorded</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

function RecordEditForm({ record, onSuccess }: { record: { id: number; diagnosis: string; symptoms?: string | null; prescription?: string | null; labResults?: string | null; treatmentPlan?: string | null; notes?: string | null; visitDate: Date | string }; onSuccess: () => void }) {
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
    }, { onSuccess });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5"><Label>Visit Date</Label><Input type="datetime-local" value={form.visitDate} onChange={e => set("visitDate", e.target.value)} required /></div>
      <div className="space-y-1.5"><Label>Diagnosis *</Label><Input value={form.diagnosis} onChange={e => set("diagnosis", e.target.value)} required /></div>
      <div className="space-y-1.5"><Label>Symptoms</Label><Input value={form.symptoms} onChange={e => set("symptoms", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Prescription</Label><Input value={form.prescription} onChange={e => set("prescription", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Lab Results</Label><Input value={form.labResults} onChange={e => set("labResults", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Treatment Plan</Label><Input value={form.treatmentPlan} onChange={e => set("treatmentPlan", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Notes</Label><Input value={form.notes} onChange={e => set("notes", e.target.value)} /></div>
      <Button type="submit" className="w-full" disabled={updateMutation.isPending}>
        {updateMutation.isPending ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
