import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion, useScroll, useTransform, useInView, AnimatePresence } from "framer-motion";
import {
  Users, Stethoscope, Calendar, FileText, BarChart3,
  Shield, ArrowRight, Hospital, CheckCircle,
  Activity, Clock, Star, ChevronDown, Zap, Globe, Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";

const SERVICES = [
  {
    icon: Users,
    title: "Patient Management",
    desc: "Comprehensive patient profiles with medical history, allergies, emergency contacts, and demographic data — all in one place.",
    color: "from-blue-500 to-cyan-400",
    bg: "bg-blue-50",
    iconColor: "text-blue-600",
    features: ["Digital patient records", "Search & filter", "Emergency contacts"],
  },
  {
    icon: Stethoscope,
    title: "Doctor Directory",
    desc: "Manage your entire medical staff — specializations, qualifications, availability schedules, and licensing information.",
    color: "from-violet-500 to-purple-400",
    bg: "bg-violet-50",
    iconColor: "text-violet-600",
    features: ["Staff profiles", "Specialization tracking", "Availability management"],
  },
  {
    icon: Calendar,
    title: "Appointment Scheduling",
    desc: "Streamline booking with real-time scheduling, automated status tracking, and multi-doctor appointment management.",
    color: "from-emerald-500 to-green-400",
    bg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    features: ["Real-time booking", "Status tracking", "Conflict prevention"],
  },
  {
    icon: FileText,
    title: "Medical Records",
    desc: "Secure digital health records — diagnoses, prescriptions, lab results, treatment plans, and clinical notes.",
    color: "from-orange-500 to-amber-400",
    bg: "bg-orange-50",
    iconColor: "text-orange-600",
    features: ["Diagnosis history", "Prescription tracking", "Lab results"],
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    desc: "Real-time insights with interactive charts — appointment trends, patient demographics, doctor performance metrics.",
    color: "from-pink-500 to-rose-400",
    bg: "bg-pink-50",
    iconColor: "text-pink-600",
    features: ["Live statistics", "Trend analysis", "Performance metrics"],
  },
  {
    icon: Shield,
    title: "Role-Based Access",
    desc: "Granular security with three roles — Admin, Doctor, and Receptionist — each with tailored permissions and views.",
    color: "from-teal-500 to-cyan-400",
    bg: "bg-teal-50",
    iconColor: "text-teal-600",
    features: ["Admin controls", "Doctor portal", "Receptionist access"],
  },
];

const STATS = [
  { value: "99.9%", label: "Uptime SLA", icon: Activity },
  { value: "< 1s", label: "Response Time", icon: Zap },
  { value: "256-bit", label: "Encryption", icon: Lock },
  { value: "24/7", label: "Availability", icon: Clock },
];

const TESTIMONIALS = [
  {
    name: "Dr. Sarah Mitchell",
    role: "Chief of Cardiology",
    text: "MediCare PMS transformed how we manage patient data. The dashboard gives instant visibility across our entire department.",
    rating: 5,
  },
  {
    name: "James Rodriguez",
    role: "Hospital Administrator",
    text: "Appointment scheduling alone saved us 3 hours daily. The analytics dashboard helps us make data-driven staffing decisions.",
    rating: 5,
  },
  {
    name: "Dr. Priya Sharma",
    role: "Pediatrician",
    text: "Having complete patient history at my fingertips during consultations has dramatically improved the quality of care I provide.",
    rating: 5,
  },
];

function StatItem({ stat, index }: { stat: typeof STATS[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="text-center"
    >
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 mb-3">
        <stat.icon className="w-5 h-5 text-white" />
      </div>
      <div className="text-3xl font-extrabold text-white">{stat.value}</div>
      <div className="text-blue-200 text-sm mt-1">{stat.label}</div>
    </motion.div>
  );
}

function FloatingCard({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function ServiceCard({ service, index }: { service: typeof SERVICES[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="relative group cursor-default"
      style={{ perspective: 800 }}
    >
      <motion.div
        animate={hovered ? { rotateY: -3, rotateX: 3, scale: 1.02 } : { rotateY: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-xl transition-shadow duration-300 h-full"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Gradient orb */}
        <div className={`absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-br ${service.color} opacity-5 -mr-8 -mt-8 group-hover:opacity-10 transition-opacity`} />

        <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${service.bg} mb-4`}>
          <service.icon className={`w-6 h-6 ${service.iconColor}`} />
        </div>

        <h3 className="text-lg font-bold text-gray-900 mb-2">{service.title}</h3>
        <p className="text-sm text-gray-500 leading-relaxed mb-4">{service.desc}</p>

        <ul className="space-y-1.5">
          {service.features.map(f => (
            <li key={f} className="flex items-center gap-2 text-xs text-gray-600">
              <CheckCircle className={`w-3.5 h-3.5 ${service.iconColor} flex-shrink-0`} />
              {f}
            </li>
          ))}
        </ul>
      </motion.div>
    </motion.div>
  );
}

function Particle({ style }: { style: React.CSSProperties }) {
  return (
    <motion.div
      className="absolute rounded-full bg-blue-400/20"
      style={style}
      animate={{ y: [0, -20, 0], opacity: [0.3, 0.7, 0.3] }}
      transition={{ duration: Math.random() * 3 + 3, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  style: {
    width: Math.random() * 12 + 4,
    height: Math.random() * 12 + 4,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
  } as React.CSSProperties,
}));

export default function LandingPage() {
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 600], [0, -120]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setActiveTestimonial(p => (p + 1) % TESTIMONIALS.length), 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Navbar */}
      <motion.nav
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100"
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-200">
              <Hospital className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-gray-900 text-sm">MediCare</span>
              <span className="text-blue-600 font-bold text-sm"> PMS</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm text-gray-600">
            <a href="#services" className="hover:text-blue-600 transition-colors">Services</a>
            <a href="#stats" className="hover:text-blue-600 transition-colors">Why Us</a>
            <a href="#testimonials" className="hover:text-blue-600 transition-colors">Testimonials</a>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-gray-700 hover:text-blue-600">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950" />

        {/* Animated grid */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "linear-gradient(rgba(59,130,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.5) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Animated glow orbs */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl"
        />
        <motion.div
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-indigo-400/20 blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyan-500/10 blur-3xl"
        />

        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {PARTICLES.map(p => <Particle key={p.id} style={p.style} />)}
        </div>

        {/* 3D floating UI cards */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <FloatingCard delay={0.8} className="absolute top-32 right-[8%]">
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3 shadow-2xl"
              style={{ transform: "perspective(600px) rotateY(-12deg) rotateX(4deg)" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-white/80 text-xs font-medium">Today's Appointments</span>
              </div>
              <div className="text-2xl font-bold text-white">12</div>
              <div className="text-green-400 text-xs mt-1">↑ 3 from yesterday</div>
            </motion.div>
          </FloatingCard>

          <FloatingCard delay={1.0} className="absolute top-48 left-[7%]">
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3 shadow-2xl"
              style={{ transform: "perspective(600px) rotateY(12deg) rotateX(-3deg)" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-3.5 h-3.5 text-blue-300" />
                <span className="text-white/80 text-xs font-medium">Active Patients</span>
              </div>
              <div className="text-2xl font-bold text-white">284</div>
              <div className="flex gap-1 mt-1">
                {[4, 6, 5, 8, 7, 9, 8].map((h, i) => (
                  <div key={i} className="w-3 bg-blue-400/60 rounded-sm" style={{ height: h * 3 }} />
                ))}
              </div>
            </motion.div>
          </FloatingCard>

          <FloatingCard delay={1.2} className="absolute bottom-36 right-[12%]">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3 shadow-2xl"
              style={{ transform: "perspective(600px) rotateY(-8deg) rotateX(6deg)" }}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-white/80 text-xs font-medium">Record Created</span>
              </div>
              <p className="text-white/70 text-xs">John Williams — Hypertension</p>
              <p className="text-white/40 text-xs mt-0.5">Just now</p>
            </motion.div>
          </FloatingCard>

          <FloatingCard delay={1.4} className="absolute bottom-44 left-[10%]">
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3 shadow-2xl"
              style={{ transform: "perspective(600px) rotateY(10deg) rotateX(-4deg)" }}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-violet-300" />
                <span className="text-white/80 text-xs font-medium">Dr. Sarah Smith</span>
              </div>
              <p className="text-violet-300 text-xs font-medium">Cardiology</p>
              <div className="flex items-center gap-1 mt-1">
                {[1,2,3,4,5].map(s => <Star key={s} className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" />)}
              </div>
            </motion.div>
          </FloatingCard>
        </div>

        {/* Main hero content */}
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 text-center max-w-5xl mx-auto px-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 rounded-full px-4 py-1.5 mb-8"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            <span className="text-blue-300 text-sm font-medium">Healthcare Management Platform</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6"
          >
            Modern Healthcare
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
              Management System
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="text-lg md:text-xl text-blue-100/70 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Streamline patient records, appointments, and medical data with a unified platform built for modern healthcare teams.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/register">
              <Button size="lg" className="bg-blue-500 hover:bg-blue-400 text-white shadow-2xl shadow-blue-500/30 border border-blue-400/50 px-8 text-base font-semibold gap-2">
                Start for Free
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-white/20 text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm px-8 text-base font-semibold">
                Sign In
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.5 }}
            className="mt-16 flex items-center justify-center gap-2 text-blue-300/50"
          >
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <ChevronDown className="w-5 h-5" />
            </motion.div>
            <span className="text-xs">Scroll to explore</span>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section id="stats" className="bg-gradient-to-r from-blue-600 to-indigo-700 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <StatItem key={stat.label} stat={stat} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block bg-blue-50 text-blue-600 text-xs font-semibold uppercase tracking-widest px-3 py-1.5 rounded-full border border-blue-100 mb-4">
                Our Services
              </span>
              <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
                Everything you need to
                <br />
                <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
                  run your practice
                </span>
              </h2>
              <p className="text-gray-500 max-w-xl mx-auto text-base">
                A complete suite of tools designed to modernize every aspect of healthcare administration.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service, i) => (
              <ServiceCard key={service.title} service={service} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Feature highlight */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <span className="inline-block bg-emerald-50 text-emerald-600 text-xs font-semibold uppercase tracking-widest px-3 py-1.5 rounded-full border border-emerald-100 mb-6">
                Built for Teams
              </span>
              <h2 className="text-4xl font-extrabold text-gray-900 mb-6 leading-tight">
                Role-based access for your
                <span className="text-blue-600"> entire team</span>
              </h2>
              <p className="text-gray-500 mb-8 leading-relaxed">
                MediCare PMS adapts to every member of your healthcare team with purpose-built views and permissions for each role.
              </p>

              <div className="space-y-4">
                {[
                  { role: "Admin", desc: "Full system access — manage staff, view analytics, configure everything", color: "bg-purple-100 text-purple-700 border-purple-200" },
                  { role: "Doctor", desc: "Patient records, appointment schedules, and medical record management", color: "bg-blue-100 text-blue-700 border-blue-200" },
                  { role: "Receptionist", desc: "Appointment booking, patient registration, and front-desk operations", color: "bg-green-100 text-green-700 border-green-200" },
                ].map(({ role, desc, color }) => (
                  <div key={role} className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors bg-gray-50/50">
                    <span className={`text-xs font-bold px-2 py-1 rounded-md border flex-shrink-0 ${color}`}>{role}</span>
                    <p className="text-sm text-gray-600">{desc}</p>
                  </div>
                ))}
              </div>

              <Link href="/register" className="inline-block mt-8">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 gap-2">
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative"
            >
              {/* 3D dashboard mockup */}
              <div
                className="relative rounded-2xl overflow-hidden shadow-2xl border border-gray-200"
                style={{ transform: "perspective(1200px) rotateY(-8deg) rotateX(4deg)", transformStyle: "preserve-3d" }}
              >
                {/* Fake dashboard header */}
                <div className="bg-slate-800 px-4 py-3 flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                  <div className="ml-4 bg-slate-700 rounded-md px-4 py-1 text-gray-400 text-xs flex-1 max-w-xs">medicare-pms.app/dashboard</div>
                </div>

                {/* Fake dashboard content */}
                <div className="bg-gray-50 p-4">
                  <div className="flex gap-3 mb-4">
                    {[
                      { label: "Patients", val: "284", color: "bg-blue-50 border-blue-100" },
                      { label: "Doctors", val: "12", color: "bg-violet-50 border-violet-100" },
                      { label: "Today", val: "18", color: "bg-emerald-50 border-emerald-100" },
                      { label: "Records", val: "1.2k", color: "bg-orange-50 border-orange-100" },
                    ].map(s => (
                      <div key={s.label} className={`flex-1 rounded-xl border ${s.color} p-3`}>
                        <div className="text-xs text-gray-500 mb-1">{s.label}</div>
                        <div className="text-lg font-bold text-gray-800">{s.val}</div>
                      </div>
                    ))}
                  </div>

                  {/* Fake chart bars */}
                  <div className="bg-white rounded-xl border border-gray-100 p-3 mb-3">
                    <div className="text-xs font-medium text-gray-700 mb-3">Appointments by Month</div>
                    <div className="flex items-end gap-1.5 h-20">
                      {[40, 65, 45, 80, 60, 75, 90, 70, 85, 95, 78, 88].map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t bg-gradient-to-t from-blue-500 to-blue-400 opacity-80"
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between mt-1">
                      {["J","F","M","A","M","J","J","A","S","O","N","D"].map((m, i) => (
                        <span key={i} className="text-[9px] text-gray-400">{m}</span>
                      ))}
                    </div>
                  </div>

                  {/* Fake patient rows */}
                  <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <div className="px-3 py-2 border-b border-gray-50">
                      <div className="text-xs font-medium text-gray-700">Recent Patients</div>
                    </div>
                    {[
                      { name: "John Williams", status: "Confirmed", color: "text-green-600 bg-green-50" },
                      { name: "Maria Garcia", status: "Scheduled", color: "text-blue-600 bg-blue-50" },
                      { name: "Robert Chen", status: "Completed", color: "text-emerald-600 bg-emerald-50" },
                    ].map(p => (
                      <div key={p.name} className="flex items-center justify-between px-3 py-2 border-b border-gray-50 last:border-0">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-blue-600 text-[10px] font-bold">{p.name.charAt(0)}</span>
                          </div>
                          <span className="text-xs text-gray-700">{p.name}</span>
                        </div>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${p.color}`}>{p.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Shadow */}
              <div className="absolute -bottom-8 left-4 right-4 h-12 bg-blue-900/20 blur-xl rounded-full" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-gradient-to-br from-slate-900 to-blue-950">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-block bg-blue-500/20 text-blue-300 text-xs font-semibold uppercase tracking-widest px-3 py-1.5 rounded-full border border-blue-500/30 mb-6">
              Testimonials
            </span>
            <h2 className="text-4xl font-extrabold text-white mb-12">Trusted by healthcare professionals</h2>
          </motion.div>

          <div className="relative h-56">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTestimonial}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 flex flex-col items-center justify-center"
              >
                <div className="flex gap-1 mb-4">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-blue-100 text-lg md:text-xl italic max-w-2xl leading-relaxed mb-6">
                  "{TESTIMONIALS[activeTestimonial].text}"
                </p>
                <div>
                  <p className="text-white font-semibold">{TESTIMONIALS[activeTestimonial].name}</p>
                  <p className="text-blue-400 text-sm">{TESTIMONIALS[activeTestimonial].role}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex justify-center gap-2 mt-4">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTestimonial(i)}
                className={`transition-all duration-300 rounded-full ${i === activeTestimonial ? "w-8 h-2 bg-blue-400" : "w-2 h-2 bg-blue-700"}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-2xl shadow-blue-200 mb-8">
              <Hospital className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
              Ready to modernize
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
                your practice?
              </span>
            </h2>
            <p className="text-gray-500 mb-10 max-w-xl mx-auto">
              Join healthcare professionals who use MediCare PMS to deliver better patient care.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-200 px-10 text-base font-semibold gap-2">
                  Create Free Account <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="px-10 text-base border-gray-200 text-gray-700">
                  Sign In
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 text-gray-400 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
              <Hospital className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-semibold">MediCare PMS</span>
          </div>
          <p className="text-xs">© 2026 MediCare PMS. All rights reserved.</p>
          <div className="flex items-center gap-4 text-xs">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
