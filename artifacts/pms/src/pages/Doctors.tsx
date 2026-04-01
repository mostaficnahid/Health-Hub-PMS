import { useState } from "react";
import { useLocation } from "wouter";
import Layout from "@/components/Layout";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  useListDoctors,
  useCreateDoctor,
  useDeleteDoctor,
  getListDoctorsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Trash2, Eye, Stethoscope, Phone, Mail, Award } from "lucide-react";

const SPECIALIZATIONS = [
  "Cardiology", "Dermatology", "Emergency Medicine", "Endocrinology",
  "Gastroenterology", "General Practice", "Gynecology", "Hematology",
  "Internal Medicine", "Neurology", "Oncology", "Ophthalmology",
  "Orthopedics", "Pediatrics", "Psychiatry", "Pulmonology",
  "Radiology", "Rheumatology", "Surgery", "Urology",
];

const SPEC_COLORS: Record<string, string> = {
  Cardiology: "bg-red-50 text-red-700",
  Pediatrics: "bg-pink-50 text-pink-700",
  Neurology: "bg-purple-50 text-purple-700",
  Oncology: "bg-orange-50 text-orange-700",
  Surgery: "bg-amber-50 text-amber-700",
  "Internal Medicine": "bg-blue-50 text-blue-700",
  Orthopedics: "bg-green-50 text-green-700",
  Psychiatry: "bg-violet-50 text-violet-700",
};

export default function DoctorsPage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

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

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate({ id: deleteTarget }, {
      onSuccess() {
        qc.invalidateQueries({ queryKey: getListDoctorsQueryKey() });
        toast.success("Doctor removed from staff");
        setDeleteTarget(null);
      },
      onError() {
        toast.error("Failed to delete doctor");
        setDeleteTarget(null);
      },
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
                toast.success("Doctor added to staff");
              }} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search by name, specialization..." value={search} onChange={e => handleSearch(e.target.value)} className="pl-9" />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-xl" />)}
          </div>
        ) : data?.data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
              <Stethoscope className="w-8 h-8 text-muted-foreground/40" />
            </div>
            <p className="font-medium text-muted-foreground">No doctors found</p>
            {search && <p className="text-sm text-muted-foreground">Try a different search term</p>}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {data?.data.map(doctor => (
              <Card
                key={doctor.id}
                className="border-card-border shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group"
                onClick={() => setLocation(`/doctors/${doctor.id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-lg font-bold text-primary">
                        {doctor.firstName.charAt(0)}{doctor.lastName.charAt(0)}
                      </span>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={e => { e.stopPropagation(); setLocation(`/doctors/${doctor.id}`); }}
                        title="View profile"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:bg-destructive/10"
                        onClick={e => { e.stopPropagation(); setDeleteTarget(doctor.id); }}
                        title="Remove doctor"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  <h3 className="font-semibold text-sm">Dr. {doctor.firstName} {doctor.lastName}</h3>
                  <Badge
                    variant="secondary"
                    className={`text-xs mt-1 ${SPEC_COLORS[doctor.specialization] ?? "bg-blue-50 text-blue-700"}`}
                  >
                    {doctor.specialization}
                  </Badge>
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Phone className="w-3 h-3" />
                      <span>{doctor.phone}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground truncate">
                      <Mail className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{doctor.email}</span>
                    </div>
                    {doctor.experience && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Award className="w-3 h-3" />
                        <span>{doctor.experience} yrs experience</span>
                      </div>
                    )}
                    {doctor.qualification && (
                      <p className="text-xs text-muted-foreground truncate font-medium">{doctor.qualification}</p>
                    )}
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

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={open => { if (!open) setDeleteTarget(null); }}
        title="Remove Doctor"
        description="This will permanently remove this doctor from the system. This action cannot be undone."
        confirmLabel="Remove Doctor"
        onConfirm={handleDelete}
      />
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
    }, {
      onSuccess,
      onError: () => toast.error("Failed to add doctor"),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>First Name *</Label><Input value={form.firstName} onChange={e => set("firstName", e.target.value)} required placeholder="Sarah" /></div>
        <div className="space-y-1.5"><Label>Last Name *</Label><Input value={form.lastName} onChange={e => set("lastName", e.target.value)} required placeholder="Smith" /></div>
      </div>
      <div className="space-y-1.5"><Label>Email *</Label><Input type="email" value={form.email} onChange={e => set("email", e.target.value)} required placeholder="dr.smith@hospital.com" /></div>
      <div className="space-y-1.5"><Label>Phone *</Label><Input value={form.phone} onChange={e => set("phone", e.target.value)} required placeholder="+1 (555) 000-0000" /></div>
      <div className="space-y-1.5">
        <Label>Specialization *</Label>
        <Input list="specs" value={form.specialization} onChange={e => set("specialization", e.target.value)} required placeholder="e.g. Cardiology" />
        <datalist id="specs">{SPECIALIZATIONS.map(s => <option key={s} value={s} />)}</datalist>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>License Number *</Label><Input value={form.licenseNumber} onChange={e => set("licenseNumber", e.target.value)} required placeholder="LIC-12345" /></div>
        <div className="space-y-1.5"><Label>Experience (yrs)</Label><Input type="number" min={0} max={60} value={form.experience} onChange={e => set("experience", e.target.value)} placeholder="10" /></div>
      </div>
      <div className="space-y-1.5"><Label>Qualification</Label><Input value={form.qualification} onChange={e => set("qualification", e.target.value)} placeholder="MD, MBBS, FRCS..." /></div>
      <div className="space-y-1.5"><Label>Availability Schedule</Label><Input value={form.availability} onChange={e => set("availability", e.target.value)} placeholder="Mon-Fri 9AM-5PM" /></div>
      <div className="space-y-1.5">
        <Label>Professional Bio</Label>
        <Textarea value={form.bio} onChange={e => set("bio", e.target.value)} placeholder="Brief professional biography..." rows={3} />
      </div>
      <Button type="submit" className="w-full" disabled={createMutation.isPending}>
        {createMutation.isPending ? "Adding..." : "Add Doctor"}
      </Button>
    </form>
  );
}
