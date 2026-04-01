import { useState } from "react";
import { useLocation } from "wouter";
import Layout from "@/components/Layout";
import {
  useListMedicalRecords,
  useCreateMedicalRecord,
  useDeleteMedicalRecord,
  getListMedicalRecordsQueryKey,
  useListPatients,
  useListDoctors,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, Eye, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";

export default function MedicalRecordsPage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);

  const params = { page, limit: 20 };
  const { data, isLoading } = useListMedicalRecords(params, {
    query: { queryKey: getListMedicalRecordsQueryKey(params) },
  });
  const deleteM = useDeleteMedicalRecord();

  function handleDelete(id: number) {
    if (!confirm("Delete this medical record?")) return;
    deleteM.mutate({ id }, { onSuccess() { qc.invalidateQueries({ queryKey: getListMedicalRecordsQueryKey() }); } });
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
              }} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)
          ) : data?.data.length === 0 ? (
            <div className="col-span-full text-center py-20 text-muted-foreground">No medical records yet</div>
          ) : data?.data.map(rec => (
            <Card
              key={rec.id}
              className="border-card-border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setLocation(`/medical-records/${rec.id}`)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={e => { e.stopPropagation(); setLocation(`/medical-records/${rec.id}`); }}
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:bg-destructive/10"
                      onClick={e => { e.stopPropagation(); handleDelete(rec.id); }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
                <h3 className="font-semibold text-sm mt-2 line-clamp-1">{rec.diagnosis}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {rec.patient.firstName} {rec.patient.lastName}
                </p>
                <p className="text-xs text-primary mt-0.5">
                  Dr. {rec.doctor.firstName} {rec.doctor.lastName}
                </p>
                <p className="text-xs text-muted-foreground mt-2">{formatDate(rec.visitDate)}</p>
                {rec.prescription && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2 border-t border-border pt-2">
                    Rx: {rec.prescription}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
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
    }, { onSuccess });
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
            {doctors?.data.map(d => <SelectItem key={d.id} value={d.id.toString()}>Dr. {d.firstName} {d.lastName}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5"><Label>Visit Date *</Label><Input type="datetime-local" value={form.visitDate} onChange={e => set("visitDate", e.target.value)} required /></div>
      <div className="space-y-1.5"><Label>Diagnosis *</Label><Input value={form.diagnosis} onChange={e => set("diagnosis", e.target.value)} required placeholder="Primary diagnosis" /></div>
      <div className="space-y-1.5"><Label>Symptoms</Label><Input value={form.symptoms} onChange={e => set("symptoms", e.target.value)} placeholder="Presenting symptoms" /></div>
      <div className="space-y-1.5"><Label>Prescription</Label><Input value={form.prescription} onChange={e => set("prescription", e.target.value)} placeholder="Prescribed medications" /></div>
      <div className="space-y-1.5"><Label>Lab Results</Label><Input value={form.labResults} onChange={e => set("labResults", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Treatment Plan</Label><Input value={form.treatmentPlan} onChange={e => set("treatmentPlan", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Notes</Label><Input value={form.notes} onChange={e => set("notes", e.target.value)} /></div>
      <Button type="submit" className="w-full" disabled={createMutation.isPending || !form.patientId || !form.doctorId}>
        {createMutation.isPending ? "Saving..." : "Create Record"}
      </Button>
    </form>
  );
}
