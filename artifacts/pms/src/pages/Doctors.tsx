import { useState } from "react";
import { useLocation } from "wouter";
import Layout from "@/components/Layout";
import {
  useListDoctors,
  useCreateDoctor,
  useDeleteDoctor,
  getListDoctorsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Trash2, Eye, Stethoscope } from "lucide-react";
import { formatDate } from "@/lib/utils";

const SPECIALIZATIONS = [
  "Cardiology", "Dermatology", "Emergency Medicine", "Endocrinology",
  "Gastroenterology", "General Practice", "Gynecology", "Hematology",
  "Internal Medicine", "Neurology", "Oncology", "Ophthalmology",
  "Orthopedics", "Pediatrics", "Psychiatry", "Pulmonology",
  "Radiology", "Rheumatology", "Surgery", "Urology",
];

export default function DoctorsPage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [specFilter, setSpecFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const params = { search: debouncedSearch || undefined, page, limit: 20 };
  const { data, isLoading } = useListDoctors(params, {
    query: { queryKey: getListDoctorsQueryKey(params) },
  });
  const deleteMutation = useDeleteDoctor();

  function handleSearch(val: string) {
    setSearch(val);
    clearTimeout((window as unknown as { _dst?: ReturnType<typeof setTimeout> })._dst);
    (window as unknown as { _dst?: ReturnType<typeof setTimeout> })._dst = setTimeout(() => {
      setDebouncedSearch(val);
      setPage(1);
    }, 300);
  }

  function handleDelete(id: number, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Delete this doctor?")) return;
    deleteMutation.mutate({ id }, {
      onSuccess() { qc.invalidateQueries({ queryKey: getListDoctorsQueryKey() }); },
    });
  }

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Doctors</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{data ? `${data.total} doctors on staff` : "Loading..."}</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" />Add Doctor</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Add New Doctor</DialogTitle></DialogHeader>
              <DoctorForm onSuccess={() => {
                setOpen(false);
                qc.invalidateQueries({ queryKey: getListDoctorsQueryKey() });
              }} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search doctors..." value={search} onChange={e => handleSearch(e.target.value)} className="pl-9" />
          </div>
        </div>

        {/* Grid of doctor cards */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
          </div>
        ) : data?.data.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">No doctors found</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {data?.data.map(doctor => (
              <Card
                key={doctor.id}
                className="border-card-border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setLocation(`/doctors/${doctor.id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Stethoscope className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={e => { e.stopPropagation(); setLocation(`/doctors/${doctor.id}`); }}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:bg-destructive/10"
                        onClick={e => handleDelete(doctor.id, e)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  <h3 className="font-semibold text-sm">Dr. {doctor.firstName} {doctor.lastName}</h3>
                  <p className="text-xs text-primary font-medium mt-0.5">{doctor.specialization}</p>
                  <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                    <p>{doctor.phone}</p>
                    <p>{doctor.email}</p>
                    {doctor.experience && <p>{doctor.experience} yrs experience</p>}
                    {doctor.qualification && <p className="truncate">{doctor.qualification}</p>}
                  </div>
                  {doctor.availability && (
                    <p className="mt-2 text-xs text-muted-foreground truncate border-t border-border pt-2">
                      {doctor.availability}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function DoctorForm({ onSuccess }: { onSuccess: () => void }) {
  const createMutation = useCreateDoctor();
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "",
    specialization: "", licenseNumber: "", qualification: "",
    experience: "", availability: "", bio: "",
  });

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })); }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    createMutation.mutate({
      data: {
        ...form,
        experience: form.experience ? parseInt(form.experience) : undefined,
        qualification: form.qualification || undefined,
        availability: form.availability || undefined,
        bio: form.bio || undefined,
      },
    }, { onSuccess });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>First Name *</Label><Input value={form.firstName} onChange={e => set("firstName", e.target.value)} required /></div>
        <div className="space-y-1.5"><Label>Last Name *</Label><Input value={form.lastName} onChange={e => set("lastName", e.target.value)} required /></div>
      </div>
      <div className="space-y-1.5"><Label>Email *</Label><Input type="email" value={form.email} onChange={e => set("email", e.target.value)} required /></div>
      <div className="space-y-1.5"><Label>Phone *</Label><Input value={form.phone} onChange={e => set("phone", e.target.value)} required /></div>
      <div className="space-y-1.5">
        <Label>Specialization *</Label>
        <Input list="specs" value={form.specialization} onChange={e => set("specialization", e.target.value)} required placeholder="e.g. Cardiology" />
        <datalist id="specs">{SPECIALIZATIONS.map(s => <option key={s} value={s} />)}</datalist>
      </div>
      <div className="space-y-1.5"><Label>License Number *</Label><Input value={form.licenseNumber} onChange={e => set("licenseNumber", e.target.value)} required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>Qualification</Label><Input value={form.qualification} onChange={e => set("qualification", e.target.value)} placeholder="MD, MBBS..." /></div>
        <div className="space-y-1.5"><Label>Experience (yrs)</Label><Input type="number" min={0} value={form.experience} onChange={e => set("experience", e.target.value)} /></div>
      </div>
      <div className="space-y-1.5"><Label>Availability</Label><Input value={form.availability} onChange={e => set("availability", e.target.value)} placeholder="Mon-Fri 9AM-5PM" /></div>
      <div className="space-y-1.5"><Label>Bio</Label><Input value={form.bio} onChange={e => set("bio", e.target.value)} /></div>
      <Button type="submit" className="w-full" disabled={createMutation.isPending}>
        {createMutation.isPending ? "Saving..." : "Add Doctor"}
      </Button>
    </form>
  );
}
