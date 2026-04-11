import { useEffect, useRef, useState, useMemo, Suspense } from "react";
import { Link } from "wouter";
import { motion, useScroll, useTransform, useInView, AnimatePresence } from "framer-motion";
import {
  Users, Stethoscope, Calendar, FileText, BarChart3,
  Shield, ArrowRight, Hospital, CheckCircle,
  Activity, Clock, Star, Zap, Lock, Brain, ChevronRight, Play, Sparkles, Menu, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, MeshDistortMaterial, MeshWobbleMaterial, Sphere, Torus, RoundedBox, Environment } from "@react-three/drei";
import * as THREE from "three";

function DNAHelix() {
  const groupRef = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.3;
      groupRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.2) * 0.1;
    }
  });
  const helixPoints = useMemo(() => {
    const pts: { pos1: [number, number, number]; pos2: [number, number, number]; y: number }[] = [];
    for (let i = 0; i < 20; i++) {
      const y = (i - 10) * 0.3;
      const angle = i * 0.6;
      const r = 0.6;
      pts.push({
        pos1: [Math.cos(angle) * r, y, Math.sin(angle) * r],
        pos2: [Math.cos(angle + Math.PI) * r, y, Math.sin(angle + Math.PI) * r],
        y,
      });
    }
    return pts;
  }, []);
  return (
    <group ref={groupRef} position={[3.5, 0.5, -2]}>
      {helixPoints.map((p, i) => (
        <group key={i}>
          <mesh position={p.pos1}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#60a5fa" emissive="#3b82f6" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={p.pos2}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#a78bfa" emissive="#8b5cf6" emissiveIntensity={0.5} />
          </mesh>
          {i % 2 === 0 && (
            <mesh position={[(p.pos1[0] + p.pos2[0]) / 2, p.y, (p.pos1[2] + p.pos2[2]) / 2]}>
              <cylinderGeometry args={[0.015, 0.015, 1.2, 8]} />
              <meshStandardMaterial color="#94a3b8" transparent opacity={0.3} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function MedicalCross() {
  const meshRef = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.5) * 0.15;
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.2;
      meshRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.7) * 0.15 + 1.5;
    }
  });
  return (
    <group ref={meshRef} position={[-3, 1.5, -1]}>
      <RoundedBox args={[0.8, 0.25, 0.15]} radius={0.06}>
        <meshStandardMaterial color="#3b82f6" emissive="#2563eb" emissiveIntensity={0.4} metalness={0.3} roughness={0.2} />
      </RoundedBox>
      <RoundedBox args={[0.25, 0.8, 0.15]} radius={0.06}>
        <meshStandardMaterial color="#3b82f6" emissive="#2563eb" emissiveIntensity={0.4} metalness={0.3} roughness={0.2} />
      </RoundedBox>
    </group>
  );
}

function PillCapsule() {
  const meshRef = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = clock.getElapsedTime() * 0.4 + Math.PI / 4;
      meshRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.3) * 0.2;
      meshRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.6 + 1) * 0.2 - 1;
    }
  });
  return (
    <group ref={meshRef} position={[-2.5, -1, 1]}>
      <mesh position={[0, 0.2, 0]}>
        <capsuleGeometry args={[0.15, 0.3, 16, 16]} />
        <meshStandardMaterial color="#f43f5e" emissive="#e11d48" emissiveIntensity={0.3} metalness={0.2} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.2, 0]}>
        <capsuleGeometry args={[0.15, 0.3, 16, 16]} />
        <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.3} metalness={0.2} roughness={0.3} />
      </mesh>
    </group>
  );
}

function HeartbeatOrb() {
  const meshRef = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    if (meshRef.current) {
      const t = clock.getElapsedTime();
      const beat = 1 + Math.pow(Math.sin(t * 3), 2) * 0.12;
      meshRef.current.scale.setScalar(beat);
      meshRef.current.position.y = Math.sin(t * 0.5) * 0.3 + 0.5;
    }
  });
  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={0.5}>
      <mesh ref={meshRef} position={[2.8, 0.5, 1.5]}>
        <Sphere args={[0.4, 64, 64]}>
          <MeshDistortMaterial color="#ec4899" emissive="#db2777" emissiveIntensity={0.4} distort={0.3} speed={3} roughness={0.2} metalness={0.5} />
        </Sphere>
      </mesh>
    </Float>
  );
}

function ShieldObject() {
  const meshRef = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.4) * 0.3;
      meshRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.5 + 2) * 0.2 - 1.5;
    }
  });
  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.3}>
      <mesh ref={meshRef} position={[3, -1.5, 0]}>
        <Torus args={[0.35, 0.12, 16, 32]}>
          <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.4} metalness={0.6} roughness={0.15} />
        </Torus>
      </mesh>
    </Float>
  );
}

function FloatingParticles() {
  const points = useMemo(() => {
    const p = new Float32Array(200 * 3);
    for (let i = 0; i < 200; i++) {
      p[i * 3] = (Math.random() - 0.5) * 16;
      p[i * 3 + 1] = (Math.random() - 0.5) * 10;
      p[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return p;
  }, []);
  const ref = useRef<THREE.Points>(null!);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.02;
      ref.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.01) * 0.05;
    }
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#60a5fa" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

function MouseTracker() {
  const { camera } = useThree();
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 0.5;
      const y = -(e.clientY / window.innerHeight - 0.5) * 0.3;
      camera.position.x += (x - camera.position.x) * 0.02;
      camera.position.y += (y - camera.position.y) * 0.02;
      camera.lookAt(0, 0, 0);
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, [camera]);
  return null;
}

function HeroScene() {
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }
  }, []);

  if (!webglSupported) {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 24 }, (_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: Math.random() * 8 + 4,
              height: Math.random() * 8 + 4,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: i % 3 === 0 ? "#60a5fa" : i % 3 === 1 ? "#a78bfa" : "#ec4899",
              opacity: 0.3,
            }}
            animate={{ y: [0, -20, 0], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: Math.random() * 3 + 4, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>
    );
  }

  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 50 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", inset: 0 }}
      onCreated={({ gl }) => { gl.setClearColor(0x000000, 0); }}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} color="#e0e7ff" />
      <pointLight position={[-5, 3, 3]} intensity={0.5} color="#60a5fa" />
      <pointLight position={[3, -2, 4]} intensity={0.3} color="#a78bfa" />
      <Suspense fallback={null}>
        <DNAHelix />
        <MedicalCross />
        <PillCapsule />
        <HeartbeatOrb />
        <ShieldObject />
        <FloatingParticles />
        <MouseTracker />
      </Suspense>
    </Canvas>
  );
}

const SERVICES = [
  { icon: Users, title: "Patient Management", desc: "Comprehensive patient profiles with medical history, allergies, emergency contacts, and demographic data.", accent: "from-blue-500 to-blue-600", iconBg: "bg-blue-50", iconColor: "text-blue-600", features: ["Digital patient records", "Search & filter", "Emergency contacts"] },
  { icon: Stethoscope, title: "Doctor Directory", desc: "Manage your entire medical staff — specializations, qualifications, and scheduling in one place.", accent: "from-violet-500 to-violet-600", iconBg: "bg-violet-50", iconColor: "text-violet-600", features: ["Staff profiles", "Specialization tracking", "Availability management"] },
  { icon: Calendar, title: "Appointment Scheduling", desc: "Real-time booking with automated status tracking and multi-doctor appointment management.", accent: "from-emerald-500 to-emerald-600", iconBg: "bg-emerald-50", iconColor: "text-emerald-600", features: ["Real-time booking", "Status tracking", "Conflict prevention"] },
  { icon: FileText, title: "Medical Records", desc: "Secure digital health records — diagnoses, prescriptions, lab results, and clinical notes.", accent: "from-amber-500 to-amber-600", iconBg: "bg-amber-50", iconColor: "text-amber-600", features: ["Diagnosis history", "Prescription tracking", "Lab results"] },
  { icon: Brain, title: "AI Medical Assistant", desc: "GPT-5 powered AI — symptom analysis, SOAP notes generation, smart scheduling, and clinical chat.", accent: "from-rose-500 to-rose-600", iconBg: "bg-rose-50", iconColor: "text-rose-600", features: ["Symptom diagnosis", "Auto SOAP notes", "Smart scheduling"] },
  { icon: Shield, title: "Role-Based Access", desc: "Granular security with three roles — Admin, Doctor, and Receptionist — each with tailored permissions.", accent: "from-teal-500 to-teal-600", iconBg: "bg-teal-50", iconColor: "text-teal-600", features: ["Admin controls", "Doctor portal", "Receptionist access"] },
];

const STATS = [
  { value: "99.9%", label: "Uptime SLA", icon: Activity },
  { value: "< 1s", label: "Response Time", icon: Zap },
  { value: "256-bit", label: "AES Encryption", icon: Lock },
  { value: "24 / 7", label: "AI Availability", icon: Clock },
];

const TESTIMONIALS = [
  { name: "Dr. Sarah Mitchell", role: "Chief of Cardiology", initials: "SM", text: "MediCare PMS transformed how we manage patient data. The AI assistant alone saves hours of documentation work every day." },
  { name: "James Rodriguez", role: "Hospital Administrator", initials: "JR", text: "Appointment scheduling saved us 3 hours daily. The analytics dashboard helps us make data-driven staffing decisions." },
  { name: "Dr. Priya Sharma", role: "Pediatrician", initials: "PS", text: "Having complete patient history at my fingertips during consultations has dramatically improved the quality of care I provide." },
];

function AnimatedCounter({ value, suffix = "" }: { value: string; suffix?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <span ref={ref}>
      {inView ? (
        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          {value}{suffix}
        </motion.span>
      ) : "0"}
    </span>
  );
}

function SectionHeading({ badge, title, subtitle, light = false }: { badge: string; title: string; subtitle: string; light?: boolean }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6 }}
      className="text-center mb-16"
    >
      <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-4 ${light ? "bg-white/10 text-blue-200 border border-white/10" : "bg-blue-50 text-blue-600 border border-blue-100"}`}>
        <Sparkles className="w-3 h-3" />{badge}
      </div>
      <h2 className={`text-3xl md:text-4xl font-bold mb-4 ${light ? "text-white" : "text-slate-900"}`}>{title}</h2>
      <p className={`text-base max-w-2xl mx-auto ${light ? "text-blue-200/70" : "text-slate-500"}`}>{subtitle}</p>
    </motion.div>
  );
}

function ServiceCard({ service, index }: { service: typeof SERVICES[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group relative"
    >
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-xl transition-all duration-500 h-full flex flex-col relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${service.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
        <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${service.iconBg} mb-4 flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
          <service.icon className={`w-6 h-6 ${service.iconColor}`} />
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
      </div>
    </motion.div>
  );
}

const AI_FEATURES = [
  { icon: Brain, title: "AI Chat", desc: "Ask anything — clinical guidelines, drug interactions, treatment protocols, or general questions.", color: "blue" },
  { icon: Stethoscope, title: "Symptom Analysis", desc: "Enter symptoms and get a ranked differential diagnosis with red flags and recommended workup.", color: "rose" },
  { icon: FileText, title: "SOAP Notes", desc: "Paste raw clinical notes and AI generates structured SOAP documentation with ICD-10 codes.", color: "emerald" },
  { icon: Calendar, title: "Smart Scheduling", desc: "AI-optimized appointment suggestions based on doctor availability and visit urgency.", color: "violet" },
];

const AI_COLORS: Record<string, { bg: string; text: string; border: string; glow: string }> = {
  blue: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20", glow: "shadow-blue-500/10" },
  rose: { bg: "bg-rose-500/10", text: "text-rose-400", border: "border-rose-500/20", glow: "shadow-rose-500/10" },
  emerald: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20", glow: "shadow-emerald-500/10" },
  violet: { bg: "bg-violet-500/10", text: "text-violet-400", border: "border-violet-500/20", glow: "shadow-violet-500/10" },
};

function AIFeatureCard({ feat, index }: { feat: typeof AI_FEATURES[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const c = AI_COLORS[feat.color];
  const Icon = feat.icon;
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={`rounded-2xl border ${c.border} bg-white/[0.03] backdrop-blur-sm p-6 hover:bg-white/[0.06] transition-all duration-300 shadow-xl ${c.glow}`}
    >
      <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center mb-4`}>
        <Icon className={`w-5 h-5 ${c.text}`} />
      </div>
      <h3 className="text-white font-semibold text-sm mb-2">{feat.title}</h3>
      <p className="text-slate-400 text-xs leading-relaxed">{feat.desc}</p>
    </motion.div>
  );
}

function StatCard({ stat, index }: { stat: typeof STATS[0]; index: number }) {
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
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/10 border border-white/15 mb-4">
        <stat.icon className="w-5 h-5 text-white" />
      </div>
      <div className="text-3xl font-bold text-white tracking-tight">{stat.value}</div>
      <div className="text-blue-200/70 text-sm mt-1">{stat.label}</div>
    </motion.div>
  );
}

export default function LandingPage() {
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 500], [1, 0]);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(p => (p + 1) % TESTIMONIALS.length), 4500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handler = () => setNavScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden font-sans">

      {/* Navbar */}
      <motion.nav
        initial={{ y: -64, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          navScrolled
            ? "bg-white/95 backdrop-blur-xl border-b border-slate-100 shadow-sm"
            : "bg-transparent border-b border-white/5"
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Hospital className="w-4.5 h-4.5 text-white" />
            </div>
            <span className={`font-bold text-sm tracking-tight transition-colors ${navScrolled ? "text-slate-900" : "text-white"}`}>
              MediCare <span className="text-blue-500">PMS</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            {[["#services", "Services"], ["#ai", "AI Assistant"], ["#stats", "Why Us"], ["#testimonials", "Testimonials"]].map(([href, label]) => (
              <a key={href} href={href} className={`transition-colors duration-150 ${navScrolled ? "text-slate-500 hover:text-slate-900" : "text-white/60 hover:text-white"}`}>{label}</a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm" className={`font-medium text-sm h-9 ${navScrolled ? "text-slate-600 hover:text-slate-900" : "text-white/80 hover:text-white hover:bg-white/10"}`}>
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-lg shadow-blue-600/25 h-9 px-5 text-sm rounded-xl">
                Get Started
              </Button>
            </Link>
            <button className="md:hidden ml-1" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className={navScrolled ? "text-slate-900" : "text-white"} /> : <Menu className={navScrolled ? "text-slate-900" : "text-white"} />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white/95 backdrop-blur-xl border-t border-slate-100 overflow-hidden"
            >
              <div className="p-4 space-y-2">
                {[["#services", "Services"], ["#ai", "AI Assistant"], ["#stats", "Why Us"], ["#testimonials", "Testimonials"]].map(([href, label]) => (
                  <a key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-slate-600 hover:text-blue-600 rounded-lg hover:bg-blue-50">{label}</a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* 3D Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#050d1a] via-[#0a1628] to-[#0f1d32]" />
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "radial-gradient(circle, rgba(96,165,250,0.5) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/3 w-[500px] h-[500px] rounded-full bg-blue-600/15 blur-[100px] pointer-events-none"
        />
        <motion.div
          animate={{ scale: [1.1, 1, 1.1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-violet-500/15 blur-[100px] pointer-events-none"
        />

        <HeroScene />

        <motion.div style={{ opacity: heroOpacity }} className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.12] backdrop-blur-sm text-xs font-semibold text-blue-300 mb-8"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Powered by GPT-5 AI &middot; HIPAA Ready
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.08] mb-6 tracking-tight"
          >
            The Future of
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
              Patient Care
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-base md:text-lg text-slate-400 max-w-xl mx-auto mb-10 leading-relaxed"
          >
            AI-powered patient management with intelligent diagnostics, automated documentation, and smart scheduling — built for modern healthcare teams.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.65 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link href="/register">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-xl shadow-blue-600/30 h-12 px-8 rounded-xl text-sm gap-2 transition-all hover:scale-[1.02]">
                Start Free Trial <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <a href="#services">
              <Button variant="outline" size="lg" className="border-white/15 text-white/80 hover:text-white hover:bg-white/10 hover:border-white/25 h-12 px-8 rounded-xl text-sm gap-2 bg-white/[0.04] backdrop-blur-sm">
                <Play className="w-4 h-4" /> Explore Features
              </Button>
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 1 }}
            className="flex items-center justify-center gap-8 mt-14 flex-wrap"
          >
            {[
              { icon: Users, label: "Patient Records" },
              { icon: Brain, label: "AI Diagnostics" },
              { icon: Calendar, label: "Smart Scheduling" },
              { icon: Shield, label: "Secure & Private" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-white/40 text-xs">
                <item.icon className="w-3.5 h-3.5 text-blue-400/60" />
                <span>{item.label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-1.5">
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="w-1.5 h-1.5 rounded-full bg-white/50"
            />
          </div>
        </motion.div>
      </section>

      {/* Services */}
      <section id="services" className="py-24 bg-slate-50/50">
        <div className="max-w-6xl mx-auto px-6">
          <SectionHeading badge="Core Features" title="Everything Your Clinic Needs" subtitle="A comprehensive suite of tools designed to streamline every aspect of healthcare management." />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((service, i) => <ServiceCard key={service.title} service={service} index={i} />)}
          </div>
        </div>
      </section>

      {/* AI Section */}
      <section id="ai" className="py-24 bg-gradient-to-br from-[#050d1a] via-[#0a1628] to-[#111827] relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle, rgba(96,165,250,0.5) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <SectionHeading badge="AI-Powered" title="Intelligence Built In" subtitle="GPT-5 powered clinical AI that assists with diagnosis, documentation, and scheduling." light />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {AI_FEATURES.map((feat, idx) => <AIFeatureCard key={feat.title} feat={feat} index={idx} />)}
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="text-center mt-12"
          >
            <Link href="/register">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-xl shadow-blue-600/20 h-11 px-8 rounded-xl text-sm gap-2">
                Try AI Assistant <Sparkles className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-20 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
        <div className="max-w-5xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((stat, i) => <StatCard key={stat.label} stat={stat} index={i} />)}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <SectionHeading badge="Testimonials" title="Trusted by Healthcare Professionals" subtitle="Hear from doctors and administrators who use MediCare PMS every day." />
          <div className="max-w-3xl mx-auto">
            <div className="relative min-h-[220px]">
              <AnimatePresence mode="wait">
                {TESTIMONIALS.map((t, idx) =>
                  idx === activeTestimonial ? (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -16 }}
                      transition={{ duration: 0.4 }}
                      className="absolute inset-0"
                    >
                      <div className="bg-slate-50 rounded-3xl p-8 md:p-10 border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-1 mb-5">
                          {[1,2,3,4,5].map(s => <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                        </div>
                        <p className="text-slate-600 text-base md:text-lg leading-relaxed mb-6 italic">"{t.text}"</p>
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-semibold text-sm shadow-md">
                            {t.initials}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                            <p className="text-xs text-slate-500">{t.role}</p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ) : null
                )}
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-center gap-2 mt-8">
              {TESTIMONIALS.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTestimonial(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${idx === activeTestimonial ? "bg-blue-600 w-8" : "bg-slate-200 hover:bg-slate-300"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gradient-to-br from-[#050d1a] via-[#0a1628] to-[#111827] relative overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none"
        />
        <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-300 mb-6">
              <Sparkles className="w-3 h-3" />Get Started Today
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-5 tracking-tight leading-tight">
              Ready to Transform
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                Your Practice?
              </span>
            </h2>
            <p className="text-slate-400 text-base md:text-lg mb-10 max-w-xl mx-auto leading-relaxed">
              Join healthcare teams already using MediCare PMS to deliver better patient outcomes with AI-powered workflows.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/register">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-xl shadow-blue-600/25 h-13 px-10 rounded-xl text-base gap-2 transition-all hover:scale-[1.02]">
                  Create Free Account <ChevronRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="border-white/15 text-white/80 hover:text-white hover:bg-white/10 h-13 px-8 rounded-xl text-base bg-white/[0.04]">
                  Sign In
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#050d1a] border-t border-white/5 py-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <Hospital className="w-4 h-4 text-white" />
              </div>
              <span className="text-white/80 font-semibold text-sm">MediCare <span className="text-blue-400">PMS</span></span>
            </div>
            <p className="text-slate-500 text-xs">
              &copy; {new Date().getFullYear()} MediCare PMS. Built with AI-powered intelligence.
            </p>
            <div className="flex items-center gap-6 text-xs text-slate-500">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>HIPAA Compliance</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
