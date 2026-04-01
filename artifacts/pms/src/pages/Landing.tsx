import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion, useScroll, useTransform, useInView, AnimatePresence } from "framer-motion";
import {
  Users, Stethoscope, Calendar, FileText, BarChart3,
  Shield, ArrowRight, Hospital, CheckCircle,
  Activity, Clock, Star, ChevronDown, Zap, Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";

const SERVICES = [
  {
    icon: Users,
    title: "Patient Management",
    desc: "Comprehensive patient profiles with medical history, allergies, emergency contacts, and demographic data.",
    accent: "bg-blue-600",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    features: ["Digital patient records", "Search & filter", "Emergency contacts"],
  },
  {
    icon: Stethoscope,
    title: "Doctor Directory",
    desc: "Manage your entire medical staff — specializations, qualifications, and scheduling in one place.",
    accent: "bg-violet-600",
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
    features: ["Staff profiles", "Specialization tracking", "Availability management"],
  },
  {
    icon: Calendar,
    title: "Appointment Scheduling",
    desc: "Real-time booking with automated status tracking and multi-doctor appointment management.",
    accent: "bg-emerald-600",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    features: ["Real-time booking", "Status tracking", "Conflict prevention"],
  },
  {
    icon: FileText,
    title: "Medical Records",
    desc: "Secure digital health records — diagnoses, prescriptions, lab results, and clinical notes.",
    accent: "bg-amber-500",
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    features: ["Diagnosis history", "Prescription tracking", "Lab results"],
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    desc: "Real-time insights with interactive charts — trends, demographics, and performance metrics.",
    accent: "bg-rose-600",
    iconBg: "bg-rose-50",
    iconColor: "text-rose-600",
    features: ["Live statistics", "Trend analysis", "Performance metrics"],
  },
  {
    icon: Shield,
    title: "Role-Based Access",
    desc: "Granular security with three roles — Admin, Doctor, and Receptionist — each with tailored permissions.",
    accent: "bg-teal-600",
    iconBg: "bg-teal-50",
    iconColor: "text-teal-600",
    features: ["Admin controls", "Doctor portal", "Receptionist access"],
  },
];

const STATS = [
  { value: "99.9%", label: "Uptime SLA", icon: Activity },
  { value: "< 1s", label: "Response Time", icon: Zap },
  { value: "256-bit", label: "AES Encryption", icon: Lock },
  { value: "24 / 7", label: "Availability", icon: Clock },
];

const TESTIMONIALS = [
  {
    name: "Dr. Sarah Mitchell",
    role: "Chief of Cardiology",
    initials: "SM",
    text: "MediCare PMS transformed how we manage patient data. The dashboard gives instant visibility across our entire department.",
  },
  {
    name: "James Rodriguez",
    role: "Hospital Administrator",
    initials: "JR",
    text: "Appointment scheduling alone saved us 3 hours daily. The analytics dashboard helps us make data-driven staffing decisions.",
  },
  {
    name: "Dr. Priya Sharma",
    role: "Pediatrician",
    initials: "PS",
    text: "Having complete patient history at my fingertips during consultations has dramatically improved the quality of care I provide.",
  },
];

const ROLES = [
  {
    role: "Admin",
    desc: "Full system access — manage staff, view all analytics, and configure system-wide settings.",
    badge: "bg-purple-100 text-purple-700 border border-purple-200",
    dot: "bg-purple-500",
  },
  {
    role: "Doctor",
    desc: "Patient records, appointment schedules, and medical record management in a focused view.",
    badge: "bg-blue-100 text-blue-700 border border-blue-200",
    dot: "bg-blue-500",
  },
  {
    role: "Receptionist",
    desc: "Appointment booking, patient registration, and front-desk operations in one workflow.",
    badge: "bg-emerald-100 text-emerald-700 border border-emerald-200",
    dot: "bg-emerald-500",
  },
];

function StatItem({ stat, index }: { stat: typeof STATS[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="flex flex-col items-center gap-3 py-2"
    >
      <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-white/15 border border-white/20">
        <stat.icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <div className="text-3xl font-bold text-white tracking-tight text-center">{stat.value}</div>
        <div className="text-blue-200/80 text-sm mt-0.5 text-center">{stat.label}</div>
      </div>
    </motion.div>
  );
}

function ServiceCard({ service, index }: { service: typeof SERVICES[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.07 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="relative group cursor-default"
      style={{ perspective: 900 }}
    >
      <motion.div
        animate={hovered ? { rotateY: -2, rotateX: 2, scale: 1.015 } : { rotateY: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm group-hover:shadow-lg transition-all duration-300 h-full flex flex-col"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div className={`w-1 h-8 rounded-full ${service.accent} mb-5 opacity-80`} />

        <div className={`inline-flex items-center justify-center w-11 h-11 rounded-xl ${service.iconBg} mb-4 flex-shrink-0`}>
          <service.icon className={`w-5 h-5 ${service.iconColor}`} />
        </div>

        <h3 className="text-base font-semibold text-slate-900 mb-2">{service.title}</h3>
        <p className="text-sm text-slate-500 leading-relaxed mb-5 flex-1">{service.desc}</p>

        <ul className="space-y-2 pt-4 border-t border-slate-50">
          {service.features.map(f => (
            <li key={f} className="flex items-center gap-2 text-xs text-slate-600">
              <CheckCircle className={`w-3.5 h-3.5 ${service.iconColor} flex-shrink-0`} />
              {f}
            </li>
          ))}
        </ul>
      </motion.div>
    </motion.div>
  );
}

function FloatingCard({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  w: Math.random() * 6 + 3,
  h: Math.random() * 6 + 3,
  left: `${Math.random() * 100}%`,
  top: `${Math.random() * 100}%`,
  dur: Math.random() * 3 + 4,
}));

export default function LandingPage() {
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 600], [0, -100]);
  const heroOpacity = useTransform(scrollY, [0, 380], [1, 0]);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(p => (p + 1) % TESTIMONIALS.length), 4500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden font-sans">

      {/* ── Navbar ─────────────────────────────────────────── */}
      <motion.nav
        initial={{ y: -64, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="fixed top-0 inset-x-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-100/80"
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-md shadow-blue-200/60">
              <Hospital className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-slate-900 text-sm tracking-tight">
              MediCare <span className="text-blue-600">PMS</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm text-slate-500 font-medium">
            {[["#services", "Services"], ["#stats", "Why Us"], ["#testimonials", "Testimonials"]].map(([href, label]) => (
              <a key={href} href={href} className="hover:text-slate-900 transition-colors duration-150">{label}</a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium text-sm h-9">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm h-9 px-4 text-sm rounded-lg">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[#0c1525]" />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "linear-gradient(rgba(148,163,184,1) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,1) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        {/* Glow orbs */}
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.18, 0.28, 0.18] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/3 w-[480px] h-[480px] rounded-full bg-blue-600/20 blur-3xl pointer-events-none"
        />
        <motion.div
          animate={{ scale: [1.1, 1, 1.1], opacity: [0.08, 0.16, 0.08] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-1/3 right-1/4 w-[360px] h-[360px] rounded-full bg-indigo-500/20 blur-3xl pointer-events-none"
        />

        {/* Particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {PARTICLES.map(p => (
            <motion.div
              key={p.id}
              className="absolute rounded-full bg-blue-400/25"
              style={{ width: p.w, height: p.h, left: p.left, top: p.top }}
              animate={{ y: [0, -18, 0], opacity: [0.25, 0.55, 0.25] }}
              transition={{ duration: p.dur, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </div>

        {/* Floating UI cards */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden hidden lg:block">
          <FloatingCard delay={0.9} className="absolute top-[22%] right-[7%]">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="bg-white/[0.08] backdrop-blur-md border border-white/[0.12] rounded-2xl p-4 w-52 shadow-2xl"
              style={{ transform: "perspective(700px) rotateY(-10deg) rotateX(3deg)" }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-white/70 text-xs font-medium">Today's Appointments</span>
              </div>
              <div className="text-3xl font-bold text-white mb-1">12</div>
              <div className="flex items-center gap-1 text-emerald-400 text-xs">
                <span>↑</span>
                <span>3 more than yesterday</span>
              </div>
            </motion.div>
          </FloatingCard>

          <FloatingCard delay={1.1} className="absolute top-[30%] left-[6%]">
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
              className="bg-white/[0.08] backdrop-blur-md border border-white/[0.12] rounded-2xl p-4 w-48 shadow-2xl"
              style={{ transform: "perspective(700px) rotateY(10deg) rotateX(-2deg)" }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-3.5 h-3.5 text-blue-300" />
                <span className="text-white/70 text-xs font-medium">Active Patients</span>
              </div>
              <div className="text-3xl font-bold text-white mb-2">284</div>
              <div className="flex items-end gap-1 h-6">
                {[4, 6, 5, 8, 7, 9, 8].map((h, i) => (
                  <div key={i} className="flex-1 bg-blue-400/50 rounded-sm" style={{ height: `${h * 10}%` }} />
                ))}
              </div>
            </motion.div>
          </FloatingCard>

          <FloatingCard delay={1.3} className="absolute bottom-[28%] right-[10%]">
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
              className="bg-white/[0.08] backdrop-blur-md border border-white/[0.12] rounded-2xl p-4 w-52 shadow-2xl"
              style={{ transform: "perspective(700px) rotateY(-6deg) rotateX(5deg)" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-lg bg-blue-500/30 flex items-center justify-center">
                  <FileText className="w-3 h-3 text-blue-300" />
                </div>
                <span className="text-white/70 text-xs font-medium">Record Created</span>
              </div>
              <p className="text-white/80 text-xs font-medium">John Williams</p>
              <p className="text-white/40 text-xs">Hypertension · just now</p>
            </motion.div>
          </FloatingCard>

          <FloatingCard delay={1.5} className="absolute bottom-[35%] left-[8%]">
            <motion.div
              animate={{ y: [0, 9, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
              className="bg-white/[0.08] backdrop-blur-md border border-white/[0.12] rounded-2xl p-4 w-48 shadow-2xl"
              style={{ transform: "perspective(700px) rotateY(9deg) rotateX(-3deg)" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-violet-500/30 flex items-center justify-center">
                  <Stethoscope className="w-3 h-3 text-violet-300" />
                </div>
                <div>
                  <p className="text-white/80 text-xs font-medium leading-none">Dr. Sarah Smith</p>
                  <p className="text-violet-300/80 text-[10px] mt-0.5">Cardiology</p>
                </div>
              </div>
              <div className="flex items-center gap-0.5 mt-1">
                {[1,2,3,4,5].map(s => <Star key={s} className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />)}
              </div>
            </motion.div>
          </FloatingCard>
        </div>

        {/* Hero copy */}
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 text-center max-w-4xl mx-auto px-6 pt-20"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-blue-500/15 border border-blue-400/25 rounded-full px-4 py-1.5 mb-8"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            <span className="text-blue-300/90 text-xs font-medium tracking-wide">Healthcare Management Platform</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18 }}
            className="text-[clamp(2.5rem,7vw,4.75rem)] font-extrabold text-white leading-[1.1] tracking-tight mb-6"
          >
            Modern Healthcare
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-blue-500 bg-clip-text text-transparent">
              Management System
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.36 }}
            className="text-base md:text-lg text-slate-400 max-w-xl mx-auto mb-10 leading-relaxed"
          >
            Streamline patient records, appointments, and medical data with a unified platform built for modern healthcare teams.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.52 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link href="/register">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 h-11 text-sm rounded-xl shadow-lg shadow-blue-900/40 gap-2 transition-all duration-200">
                Start for Free
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-white/15 text-white/90 bg-white/[0.07] hover:bg-white/[0.12] backdrop-blur-sm px-8 h-11 text-sm font-medium rounded-xl transition-all duration-200">
                Sign In
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.8 }}
            className="mt-20 flex flex-col items-center gap-1 text-slate-600"
          >
            <motion.div animate={{ y: [0, 5, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
              <ChevronDown className="w-4 h-4" />
            </motion.div>
            <span className="text-[11px] tracking-widest uppercase">Scroll</span>
          </motion.div>
        </motion.div>
      </section>

      {/* ── Stats ──────────────────────────────────────────── */}
      <section id="stats" className="bg-gradient-to-r from-blue-600 to-blue-700 py-14">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-white/15">
            {STATS.map((stat, i) => (
              <StatItem key={stat.label} stat={stat} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Services ───────────────────────────────────────── */}
      <section id="services" className="py-28 bg-slate-50">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-xl mb-16"
          >
            <span className="inline-block text-blue-600 text-xs font-semibold uppercase tracking-widest mb-4">
              Our Services
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-4">
              Everything you need to run your practice
            </h2>
            <p className="text-slate-500 text-base leading-relaxed">
              A complete suite of tools designed to modernize every aspect of healthcare administration.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((service, i) => (
              <ServiceCard key={service.title} service={service} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Role-based access ──────────────────────────────── */}
      <section className="py-28 bg-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">

            <motion.div
              initial={{ opacity: 0, x: -32 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65 }}
            >
              <span className="inline-block text-emerald-600 text-xs font-semibold uppercase tracking-widest mb-5">
                Built for Teams
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-5 leading-tight">
                Role-based access for
                <br />your entire team
              </h2>
              <p className="text-slate-500 mb-8 leading-relaxed text-[15px]">
                MediCare PMS adapts to every member of your healthcare team with purpose-built views and permissions for each role.
              </p>

              <div className="space-y-3">
                {ROLES.map(({ role, desc, badge, dot }) => (
                  <div key={role} className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2 flex-shrink-0 pt-0.5">
                      <div className={`w-2 h-2 rounded-full ${dot}`} />
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${badge}`}>{role}</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              <Link href="/register" className="inline-block mt-8">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl gap-2 h-11 px-6 text-sm shadow-sm">
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 32 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="relative"
            >
              {/* Soft glow behind mockup */}
              <div className="absolute -inset-6 bg-blue-50 rounded-3xl -z-10" />

              <div
                className="rounded-2xl overflow-hidden border border-slate-200 shadow-2xl shadow-slate-200/60"
                style={{ transform: "perspective(1100px) rotateY(-7deg) rotateX(3deg)", transformStyle: "preserve-3d" }}
              >
                {/* Browser chrome */}
                <div className="bg-slate-800 px-4 py-2.5 flex items-center gap-1.5">
                  {["bg-red-400", "bg-yellow-400", "bg-green-400"].map(c => (
                    <div key={c} className={`w-2.5 h-2.5 rounded-full ${c}`} />
                  ))}
                  <div className="ml-3 bg-slate-700/80 rounded-md px-3 py-1 text-slate-400 text-[11px] flex-1 max-w-[220px] truncate">
                    medicare-pms.app/dashboard
                  </div>
                </div>

                {/* Dashboard body */}
                <div className="bg-slate-50 p-4 space-y-3">
                  {/* Stat cards */}
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: "Patients", val: "284", color: "border-l-blue-500" },
                      { label: "Doctors", val: "12", color: "border-l-violet-500" },
                      { label: "Today", val: "18", color: "border-l-emerald-500" },
                      { label: "Records", val: "1.2k", color: "border-l-amber-500" },
                    ].map(s => (
                      <div key={s.label} className={`bg-white rounded-xl border-l-2 ${s.color} border border-slate-100 p-2.5`}>
                        <div className="text-[10px] text-slate-400 mb-1">{s.label}</div>
                        <div className="text-sm font-bold text-slate-800">{s.val}</div>
                      </div>
                    ))}
                  </div>

                  {/* Chart */}
                  <div className="bg-white rounded-xl border border-slate-100 p-3">
                    <div className="text-[11px] font-semibold text-slate-700 mb-3">Monthly Appointments</div>
                    <div className="flex items-end gap-1 h-16">
                      {[40, 62, 48, 78, 60, 72, 88, 68, 82, 94, 76, 86].map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t-sm bg-blue-500/70"
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between mt-1.5">
                      {["J","F","M","A","M","J","J","A","S","O","N","D"].map((m, i) => (
                        <span key={i} className="text-[9px] text-slate-400">{m}</span>
                      ))}
                    </div>
                  </div>

                  {/* Patient list */}
                  <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                    <div className="px-3 py-2 border-b border-slate-50">
                      <span className="text-[11px] font-semibold text-slate-700">Recent Patients</span>
                    </div>
                    {[
                      { name: "John Williams", status: "Confirmed", c: "text-emerald-700 bg-emerald-50" },
                      { name: "Maria Garcia", status: "Scheduled", c: "text-blue-700 bg-blue-50" },
                      { name: "Robert Chen", status: "Completed", c: "text-slate-600 bg-slate-100" },
                    ].map(p => (
                      <div key={p.name} className="flex items-center justify-between px-3 py-2 border-b border-slate-50 last:border-0">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-blue-600 text-[9px] font-bold">{p.name.charAt(0)}</span>
                          </div>
                          <span className="text-[11px] text-slate-700">{p.name}</span>
                        </div>
                        <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded-md ${p.c}`}>{p.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Testimonials ───────────────────────────────────── */}
      <section id="testimonials" className="py-28 bg-[#0c1525]">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block text-blue-400 text-xs font-semibold uppercase tracking-widest mb-6">
              Testimonials
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-16">
              Trusted by healthcare professionals
            </h2>
          </motion.div>

          <div className="relative h-64">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTestimonial}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.45 }}
                className="absolute inset-0 flex flex-col items-center justify-center"
              >
                <div className="flex gap-0.5 mb-6">
                  {[1,2,3,4,5].map(s => <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                </div>
                <blockquote className="text-slate-300 text-lg leading-relaxed mb-7 italic max-w-2xl">
                  "{TESTIMONIALS[activeTestimonial].text}"
                </blockquote>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-semibold">{TESTIMONIALS[activeTestimonial].initials}</span>
                  </div>
                  <div className="text-left">
                    <p className="text-white text-sm font-semibold">{TESTIMONIALS[activeTestimonial].name}</p>
                    <p className="text-blue-400 text-xs">{TESTIMONIALS[activeTestimonial].role}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex justify-center gap-1.5 mt-2">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTestimonial(i)}
                className={`rounded-full transition-all duration-300 ${
                  i === activeTestimonial ? "w-6 h-1.5 bg-blue-500" : "w-1.5 h-1.5 bg-slate-700 hover:bg-slate-500"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────── */}
      <section className="py-28 bg-white">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 shadow-xl shadow-blue-200 mb-8">
              <Hospital className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 tracking-tight">
              Ready to modernize your practice?
            </h2>
            <p className="text-slate-500 mb-10 text-[15px] leading-relaxed max-w-lg mx-auto">
              Join healthcare professionals who use MediCare PMS to deliver better patient care every day.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/register">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 h-11 text-sm rounded-xl gap-2 shadow-sm">
                  Create Free Account <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="border-slate-200 text-slate-700 hover:bg-slate-50 px-8 h-11 text-sm font-medium rounded-xl">
                  Sign In
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer className="bg-slate-950 border-t border-slate-800/60">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
              <Hospital className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-slate-300 font-medium text-sm">MediCare PMS</span>
          </div>
          <p className="text-slate-600 text-xs">© 2026 MediCare PMS. All rights reserved.</p>
          <div className="flex items-center gap-5 text-xs text-slate-500">
            {["Privacy", "Terms", "Support"].map(l => (
              <a key={l} href="#" className="hover:text-slate-300 transition-colors">{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
