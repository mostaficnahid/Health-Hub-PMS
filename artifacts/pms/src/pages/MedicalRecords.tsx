import { useState } from "react";
import { useLocation } from "wouter";
import Layout from "@/components/Layout";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  useListMedicalRecords,
  useCreateMedicalRecord,
  useDeleteMedicalRecord,
  getListMedicalRecordsQueryKey,
  useListPatients,
  useListDoctors,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, Eye, ChevronLeft, ChevronRight, FileText, Search } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function MedicalRecordsPage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  const params = { page, limit: 20 };
  const { data, isLoading } = useListMedicalRecords(params, {
    query: { queryKey: getListMedicalRecordsQueryKey(params) },
  });
  const deleteM = useDeleteMedicalRecord();

  function handleDelete() {
    if (!deleteTarget) return;
    deleteM.mutate({ id: deleteTarget }, {
      onSuccess() {
        qc.invalidateQueries({ queryKey: getListMedicalRecordsQueryKey() });
        toast.success("Medical record deleted");
        setDeleteTarget(null);
      },
      onError() {
        toast.error("Failed to delete medical record");
        setDeleteTarget(null);
      },
    });
  }

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Medical Records</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{data ? `${data.total} records` : "Loading..."}</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" />New Record</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Create Medical Record</DialogTitle></DialogHeader>
              <MedicalRecordForm onSuccess={() => {
                setOpen(false);
                qc.invalidateQueries({ queryKey: getListMedicalRecordsQueryKey() });
                toast.success("Medical record created successfully");
              }} />
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
          </div>
        ) : data?.data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
              <FileText className="w-8 h-8 text-muted-foreground/40" />
            </div>
            <p className="font-medium text-muted-foreground">No medical records yet</p>
            <p className="text-sm text-muted-foreground">Create the first record using the button above</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data?.data.map(rec => (
              <Card
                key={rec.id}
                className="border-card-border shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group"
                onClick={() => setLocation(`/medical-records/${rec.id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={e => { e.stopPropagation(); setLocation(`/medical-records/${rec.id}`); }}
                        title="View record"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:bg-destructive/10"
                        onClick={e => { e.stopPropagation(); setDeleteTarget(rec.id); }}
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  <h3 className="font-semibold text-sm line-clamp-2 leading-tight">{rec.diagnosis}</h3>
                  <div className="mt-2 space-y-0.5">
                    <p className="text-xs text-muted-foreground">
                      {rec.patient.firstName} {rec.patient.lastName}
                    </p>
                    <p className="text-xs text-primary font-medium">
                      Dr. {rec.doctor.firstName} {rec.doctor.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(rec.visitDate)}</p>
                  </div>
                  {rec.prescription && (
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2 border-t border-border pt-2">
                      Rx: {rec.prescription}
                    </p>
                  )}
                  {rec.symptoms && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1 italic">
                      {rec.symptoms}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3">
            <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 1}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm text-muted-foreground">Page {page} of {data.totalPages}</span>
            <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page === data.totalPages}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={open => { if (!open) setDeleteTarget(null); }}
        title="Delete Medical Record"
        description="This will permanently delete this medical record. This action cannot be undone."
        confirmLabel="Delete Record"
        onConfirm={handleDelete}
      />
    </Layout>
  );
}

function MedicalRecordForm({ onSuccess }: { onSuccess: () => void }) {
  const createMutation = useCreateMedicalRecord();
  const { data: patients } = useListPatients({ limit: 100 });
  const { data: doctors } = useListDoctors({ limit: 100 });

  const [form, setForm] = useState({
    patientId: "",
    doctorId: "",
    diagnosis: "",
    symptoms: "",
    prescription: "",
    labResults: "",
    treatmentPlan: "",
    notes: "",
    visitDate: new Date().toISOString().slice(0, 16),
  });

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })); }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    createMutation.mutate({
      data: {
        patientId: parseInt(form.patientId),
        doctorId: parseInt(form.doctorId),
        diagnosis: form.diagnosis,
        symptoms: form.symptoms || undefined,
        prescription: form.prescription || undefined,
        labResults: form.labResults || undefined,
        treatmentPlan: form.treatmentPlan || undefined,
        notes: form.notes || undefined,
        visitDate: new Date(form.visitDate).toISOString(),
      },
    }, {
      onSuccess,
      onError: () => toast.error("Failed to create medical record"),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Patient *</Label>
        <Select value={form.patientId} onValueChange={v => set("patientId", v)}>
          <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
          <SelectContent>
            {patients?.data.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.firstName} {p.lastName}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>Doctor *</Label>
        <Select value={form.doctorId} onValueChange={v => set("doctorId", v)}>
          <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
          <SelectContent>
            {doctors?.data.map(d => <SelectItem key={d.id} value={d.id.toString()}>Dr. {d.firstName} {d.lastName} — {d.specialization}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>Visit Date *</Label>
        <Input type="datetime-local" value={form.visitDate} onChange={e => set("visitDate", e.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <Label>Primary Diagnosis *</Label>
        <Input value={form.diagnosis} onChange={e => set("diagnosis", e.target.value)} required placeholder="e.g. Type 2 Diabetes Mellitus" />
      </div>
      <div className="space-y-1.5">
        <Label>Presenting Symptoms</Label>
        <Textarea value={form.symptoms} onChange={e => set("symptoms", e.target.value)} placeholder="Chief complaints and symptoms..." rows={2} />
      </div>
      <div className="space-y-1.5">
        <Label>Prescription / Medications</Label>
        <Textarea value={form.prescription} onChange={e => set("prescription", e.target.value)} placeholder="Prescribed medications, dosage, frequency..." rows={3} />
      </div>
      <div className="space-y-1.5">
        <Label>Lab Results</Label>
        <Textarea value={form.labResults} onChange={e => set("labResults", e.target.value)} placeholder="Laboratory test results..." rows={2} />
      </div>
      <div className="space-y-1.5">
        <Label>Treatment Plan</Label>
        <Textarea value={form.treatmentPlan} onChange={e => set("treatmentPlan", e.target.value)} placeholder="Recommended treatment and follow-up plan..." rows={2} />
      </div>
      <div className="space-y-1.5">
        <Label>Clinical Notes</Label>
        <Textarea value={form.notes} onChange={e => set("notes", e.target.value)} placeholder="Additional clinical observations..." rows={2} />
      </div>
      <Button type="submit" className="w-full" disabled={createMutation.isPending || !form.patientId || !form.doctorId}>
        {createMutation.isPending ? "Creating..." : "Create Record"}
      </Button>
    </form>
  );
}
