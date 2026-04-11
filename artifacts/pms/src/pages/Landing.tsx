import { useEffect, useRef, useState, useMemo, Suspense } from "react";
import { Link } from "wouter";
import { motion, useScroll, useTransform, useInView, AnimatePresence } from "framer-motion";
import {
  Users, Stethoscope, Calendar, FileText,
  Shield, ArrowRight, CheckCircle,
  Activity, Clock, Star, Zap, Lock, Brain, ChevronRight, Play, Sparkles, Menu, X,
  HeartPulse, Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sphere, Torus, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

function HeartShape() {
  const meshRef = useRef<THREE.Group>(null!);
  const heartShape = useMemo(() => {
    const s = new THREE.Shape();
    const x = 0, y = 0;
    s.moveTo(x, y + 0.35);
    s.bezierCurveTo(x, y + 0.55, x - 0.15, y + 0.7, x - 0.35, y + 0.7);
    s.bezierCurveTo(x - 0.7, y + 0.7, x - 0.7, y + 0.35, x - 0.7, y + 0.35);
    s.bezierCurveTo(x - 0.7, y + 0.1, x - 0.55, y - 0.2, x, y - 0.5);
    s.bezierCurveTo(x + 0.55, y - 0.2, x + 0.7, y + 0.1, x + 0.7, y + 0.35);
    s.bezierCurveTo(x + 0.7, y + 0.35, x + 0.7, y + 0.7, x + 0.35, y + 0.7);
    s.bezierCurveTo(x + 0.15, y + 0.7, x, y + 0.55, x, y + 0.35);
    return s;
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const beat = 1 + Math.pow(Math.sin(t * 2.5), 2) * 0.1;
    meshRef.current.scale.setScalar(beat * 1.8);
    meshRef.current.rotation.y = Math.sin(t * 0.3) * 0.25;
    meshRef.current.rotation.z = Math.PI;
    meshRef.current.position.y = Math.sin(t * 0.5) * 0.15 + 1.2;
  });

  return (
    <group ref={meshRef} position={[3.5, 1.2, -1]}>
      <mesh>
        <extrudeGeometry args={[heartShape, { depth: 0.3, bevelEnabled: true, bevelSegments: 12, bevelSize: 0.06, bevelThickness: 0.06, curveSegments: 32 }]} />
        <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={0.3} metalness={0.3} roughness={0.25} />
      </mesh>
    </group>
  );
}

function MedicalCross3D() {
  const meshRef = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    meshRef.current.rotation.y = t * 0.2;
    meshRef.current.rotation.z = Math.sin(t * 0.4) * 0.1;
    meshRef.current.position.y = Math.sin(t * 0.6) * 0.2 - 0.3;
  });
  return (
    <group ref={meshRef} position={[-3.8, -0.3, -1.5]}>
      <RoundedBox args={[1.4, 0.4, 0.22]} radius={0.1}>
        <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={0.25} metalness={0.2} roughness={0.2} />
      </RoundedBox>
      <RoundedBox args={[0.4, 1.4, 0.22]} radius={0.1}>
        <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={0.25} metalness={0.2} roughness={0.2} />
      </RoundedBox>
    </group>
  );
}

function DNAHelix() {
  const groupRef = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = clock.getElapsedTime() * 0.3;
    groupRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.15) * 0.08;
  });
  const helixPoints = useMemo(() => {
    const pts: { pos1: [number, number, number]; pos2: [number, number, number]; y: number }[] = [];
    for (let i = 0; i < 28; i++) {
      const y = (i - 14) * 0.25;
      const angle = i * 0.5;
      const r = 0.5;
      pts.push({
        pos1: [Math.cos(angle) * r, y, Math.sin(angle) * r],
        pos2: [Math.cos(angle + Math.PI) * r, y, Math.sin(angle + Math.PI) * r],
        y,
      });
    }
    return pts;
  }, []);
  return (
    <group ref={groupRef} position={[4.2, -1.5, -2]} scale={0.85}>
      {helixPoints.map((p, i) => (
        <group key={i}>
          <mesh position={p.pos1}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={0.2} />
          </mesh>
          <mesh position={p.pos2}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshStandardMaterial color="#ffffff" emissive="#fecaca" emissiveIntensity={0.15} />
          </mesh>
          {i % 3 === 0 && (
            <mesh
              position={[(p.pos1[0] + p.pos2[0]) / 2, p.y, (p.pos1[2] + p.pos2[2]) / 2]}
              rotation={[0, 0, Math.atan2(p.pos2[2] - p.pos1[2], p.pos2[0] - p.pos1[0])]}
            >
              <cylinderGeometry args={[0.012, 0.012, 1.0, 6]} />
              <meshStandardMaterial color="#fca5a5" transparent opacity={0.4} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function PillCapsule() {
  const meshRef = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    meshRef.current.rotation.z = t * 0.3 + Math.PI / 5;
    meshRef.current.rotation.x = Math.sin(t * 0.25) * 0.15;
    meshRef.current.position.y = Math.sin(t * 0.55 + 1) * 0.2 + 0.8;
  });
  return (
    <group ref={meshRef} position={[-2.5, 0.8, 0.8]}>
      <mesh position={[0, 0.22, 0]}>
        <capsuleGeometry args={[0.2, 0.38, 16, 16]} />
        <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={0.15} metalness={0.2} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.22, 0]}>
        <capsuleGeometry args={[0.2, 0.38, 16, 16]} />
        <meshStandardMaterial color="#ffffff" emissive="#fff" emissiveIntensity={0.05} metalness={0.1} roughness={0.3} />
      </mesh>
    </group>
  );
}

function PulseOrb() {
  const meshRef = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const beat = 1 + Math.pow(Math.sin(t * 3), 2) * 0.12;
    meshRef.current.scale.setScalar(beat);
    meshRef.current.position.y = Math.sin(t * 0.45) * 0.25 - 1.8;
  });
  return (
    <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.4}>
      <mesh ref={meshRef} position={[-1.2, -1.8, 1.5]}>
        <Sphere args={[0.38, 48, 48]}>
          <MeshDistortMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.3} distort={0.2} speed={2} roughness={0.2} metalness={0.3} />
        </Sphere>
      </mesh>
    </Float>
  );
}

function StethoscopeRing() {
  const meshRef = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    meshRef.current.rotation.x = Math.sin(t * 0.3) * 0.4 + Math.PI / 3;
    meshRef.current.rotation.y = t * 0.15;
    meshRef.current.position.y = Math.sin(t * 0.4 + 2) * 0.2 + 2;
  });
  return (
    <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.3}>
      <mesh ref={meshRef} position={[-4, 2, -1.5]}>
        <Torus args={[0.42, 0.1, 16, 48]}>
          <meshStandardMaterial color="#b91c1c" emissive="#ef4444" emissiveIntensity={0.2} metalness={0.6} roughness={0.15} />
        </Torus>
      </mesh>
    </Float>
  );
}

function FloatingParticles() {
  const points = useMemo(() => {
    const p = new Float32Array(250 * 3);
    for (let i = 0; i < 250; i++) {
      p[i * 3] = (Math.random() - 0.5) * 18;
      p[i * 3 + 1] = (Math.random() - 0.5) * 12;
      p[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    return p;
  }, []);
  const ref = useRef<THREE.Points>(null!);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.getElapsedTime() * 0.012;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.028} color="#ef4444" transparent opacity={0.35} sizeAttenuation />
    </points>
  );
}

function MouseTracker() {
  const { camera } = useThree();
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 0.4;
      const y = -(e.clientY / window.innerHeight - 0.5) * 0.25;
      camera.position.x += (x - camera.position.x) * 0.015;
      camera.position.y += (y - camera.position.y) * 0.015;
      camera.lookAt(0, 0, 0);
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, [camera]);
  return null;
}

function HeroScene() {
  const [webglOK, setWebglOK] = useState(true);
  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      if (!(c.getContext("webgl2") || c.getContext("webgl"))) setWebglOK(false);
    } catch { setWebglOK(false); }
  }, []);

  if (!webglOK) {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 30 }, (_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: Math.random() * 8 + 3,
              height: Math.random() * 8 + 3,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: i % 2 === 0 ? "#ef4444" : "#fca5a5",
              opacity: 0.2,
            }}
            animate={{ y: [0, -18, 0], opacity: [0.1, 0.35, 0.1] }}
            transition={{ duration: Math.random() * 3 + 4, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>
    );
  }

  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 50 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", inset: 0 }}
      onCreated={({ gl }) => { gl.setClearColor(0x000000, 0); }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} color="#ffffff" />
      <pointLight position={[-4, 3, 3]} intensity={0.8} color="#ef4444" />
      <pointLight position={[3, -2, 4]} intensity={0.5} color="#fca5a5" />
      <pointLight position={[0, 5, 2]} intensity={0.4} color="#ffffff" />
      <Suspense fallback={null}>
        <HeartShape />
        <MedicalCross3D />
        <DNAHelix />
        <PillCapsule />
        <PulseOrb />
        <StethoscopeRing />
        <FloatingParticles />
        <MouseTracker />
      </Suspense>
    </Canvas>
  );
}

const SERVICES = [
  { icon: Users, title: "Patient Management", desc: "Comprehensive patient profiles with medical history, allergies, emergency contacts, and demographic data.", features: ["Digital patient records", "Search & filter", "Emergency contacts"] },
  { icon: Stethoscope, title: "Doctor Directory", desc: "Manage your entire medical staff — specializations, qualifications, and scheduling in one place.", features: ["Staff profiles", "Specialization tracking", "Availability management"] },
  { icon: Calendar, title: "Appointment Scheduling", desc: "Real-time booking with automated status tracking and multi-doctor appointment management.", features: ["Real-time booking", "Status tracking", "Conflict prevention"] },
  { icon: FileText, title: "Medical Records", desc: "Secure digital health records — diagnoses, prescriptions, lab results, and clinical notes.", features: ["Diagnosis history", "Prescription tracking", "Lab results"] },
  { icon: Brain, title: "AI Medical Assistant", desc: "GPT-5 powered AI — symptom analysis, SOAP notes generation, smart scheduling, and clinical chat.", features: ["Symptom diagnosis", "Auto SOAP notes", "Smart scheduling"] },
  { icon: Shield, title: "Role-Based Access", desc: "Granular security with Admin, Doctor, and Receptionist roles — each with tailored permissions.", features: ["Admin controls", "Doctor portal", "Receptionist access"] },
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

function SectionHeading({ badge, title, subtitle, dark = false }: { badge: string; title: string; subtitle: string; dark?: boolean }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="text-center mb-16">
      <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-4 ${dark ? "bg-white/10 text-white/80 border border-white/10" : "bg-red-50 text-red-600 border border-red-100"}`}>
        <Plus className="w-3 h-3" />{badge}
      </div>
      <h2 className={`text-3xl md:text-4xl font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>{title}</h2>
      <p className={`text-base max-w-2xl mx-auto ${dark ? "text-white/60" : "text-gray-500"}`}>{subtitle}</p>
    </motion.div>
  );
}

function ServiceCard({ service, index }: { service: typeof SERVICES[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const Icon = service.icon;
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group relative">
      <div className="bg-white rounded-2xl border border-gray-100 p-7 shadow-sm hover:shadow-xl hover:shadow-red-100/50 transition-all duration-500 h-full flex flex-col relative overflow-hidden hover:border-red-100">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-red-600 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-red-50 mb-5 flex-shrink-0 group-hover:bg-red-100 group-hover:scale-110 transition-all duration-300">
          <Icon className="w-6 h-6 text-red-600" />
        </div>
        <h3 className="text-base font-bold text-gray-900 mb-2">{service.title}</h3>
        <p className="text-sm text-gray-500 leading-relaxed mb-5 flex-1">{service.desc}</p>
        <ul className="space-y-2 pt-4 border-t border-gray-50">
          {service.features.map(f => (
            <li key={f} className="flex items-center gap-2 text-xs text-gray-600">
              <CheckCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />{f}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

const AI_FEATURES = [
  { icon: Brain, title: "AI Chat", desc: "Ask anything — clinical guidelines, drug interactions, treatment protocols, or general questions." },
  { icon: Stethoscope, title: "Symptom Analysis", desc: "Enter symptoms and get a ranked differential diagnosis with red flags and recommended workup." },
  { icon: FileText, title: "SOAP Notes", desc: "Paste raw clinical notes and AI generates structured SOAP documentation with ICD-10 codes." },
  { icon: Calendar, title: "Smart Scheduling", desc: "AI-optimized appointment suggestions based on doctor availability and visit urgency." },
];

function AIFeatureCard({ feat, index }: { feat: typeof AI_FEATURES[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const Icon = feat.icon;
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: index * 0.1 }}
      className="rounded-2xl border border-red-200/60 bg-white p-6 hover:shadow-lg hover:shadow-red-100/40 transition-all duration-300 group">
      <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center mb-4 group-hover:bg-red-100 transition-colors">
        <Icon className="w-5 h-5 text-red-600" />
      </div>
      <h3 className="text-gray-900 font-bold text-sm mb-2">{feat.title}</h3>
      <p className="text-gray-500 text-xs leading-relaxed">{feat.desc}</p>
    </motion.div>
  );
}

function StatCard({ stat, index }: { stat: typeof STATS[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: index * 0.1, duration: 0.5 }} className="text-center">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/25 mb-4">
        <stat.icon className="w-5 h-5 text-white" />
      </div>
      <div className="text-3xl font-bold text-white tracking-tight">{stat.value}</div>
      <div className="text-white/70 text-sm mt-1">{stat.label}</div>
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

      {/* Navbar - white with red accents */}
      <motion.nav
        initial={{ y: -64, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          navScrolled
            ? "bg-white/95 backdrop-blur-xl border-b border-red-100 shadow-sm shadow-red-50"
            : "bg-white/80 backdrop-blur-md border-b border-gray-100/50"
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center shadow-lg shadow-red-600/25">
              <Plus className="w-5 h-5 text-white" strokeWidth={3} />
            </div>
            <span className="font-bold text-sm tracking-tight text-gray-900">
              Medi<span className="text-red-600">Care</span> <span className="text-gray-400 font-normal text-xs">PMS</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            {[["#services", "Services"], ["#ai", "AI Assistant"], ["#stats", "Why Us"], ["#testimonials", "Testimonials"]].map(([href, label]) => (
              <a key={href} href={href} className="text-gray-500 hover:text-red-600 transition-colors duration-150">{label}</a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="font-medium text-sm h-9 text-gray-600 hover:text-red-600 hover:bg-red-50">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white font-medium shadow-md shadow-red-600/20 h-9 px-5 text-sm rounded-xl">
                Get Started
              </Button>
            </Link>
            <button className="md:hidden ml-1" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="text-gray-900" /> : <Menu className="text-gray-900" />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="md:hidden bg-white border-t border-gray-100 overflow-hidden">
              <div className="p-4 space-y-1">
                {[["#services", "Services"], ["#ai", "AI Assistant"], ["#stats", "Why Us"], ["#testimonials", "Testimonials"]].map(([href, label]) => (
                  <a key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm text-gray-600 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors">{label}</a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Hero - White background with red accents and 3D */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white">
        {/* Subtle red gradient blobs on white */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-red-50 rounded-full blur-[120px] opacity-60" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-red-100/50 rounded-full blur-[100px] opacity-40" />
          <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-rose-50 rounded-full blur-[100px] opacity-50" />
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle, #dc2626 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

        <HeroScene />

        <motion.div style={{ opacity: heroOpacity }} className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 border border-red-100 text-xs font-semibold text-red-600 mb-8">
            <HeartPulse className="w-3.5 h-3.5 text-red-500 animate-pulse" />
            AI-Powered Healthcare &middot; HIPAA Compliant
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35 }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-gray-900 leading-[1.05] mb-6 tracking-tight">
            Healthcare
            <br />
            <span className="text-red-600">Reimagined</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5 }}
            className="text-base md:text-lg text-gray-500 max-w-xl mx-auto mb-10 leading-relaxed">
            AI-powered patient management with intelligent diagnostics, automated documentation, and smart scheduling — built for modern healthcare teams.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.65 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/register">
              <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white font-semibold shadow-xl shadow-red-600/25 h-12 px-8 rounded-xl text-sm gap-2 transition-all hover:scale-[1.02]">
                Start Free Trial <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <a href="#services">
              <Button variant="outline" size="lg" className="border-gray-200 text-gray-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 h-12 px-8 rounded-xl text-sm gap-2 bg-white">
                <Play className="w-4 h-4" /> Explore Features
              </Button>
            </a>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 1 }}
            className="flex items-center justify-center gap-8 mt-14 flex-wrap">
            {[
              { icon: HeartPulse, label: "Patient Records" },
              { icon: Brain, label: "AI Diagnostics" },
              { icon: Calendar, label: "Smart Scheduling" },
              { icon: Shield, label: "Secure & Private" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-gray-400 text-xs">
                <item.icon className="w-3.5 h-3.5 text-red-400" />
                <span>{item.label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
          <div className="w-6 h-10 rounded-full border-2 border-red-300 flex items-start justify-center p-1.5">
            <motion.div animate={{ y: [0, 12, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="w-1.5 h-1.5 rounded-full bg-red-400" />
          </div>
        </motion.div>
      </section>

      {/* Services - clean white cards with red accents */}
      <section id="services" className="py-24 bg-gray-50/50">
        <div className="max-w-6xl mx-auto px-6">
          <SectionHeading badge="Core Features" title="Everything Your Clinic Needs" subtitle="A comprehensive suite of tools designed to streamline every aspect of healthcare management." />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((service, i) => <ServiceCard key={service.title} service={service} index={i} />)}
          </div>
        </div>
      </section>

      {/* AI Section - white background with red cards */}
      <section id="ai" className="py-24 bg-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-20" />
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <SectionHeading badge="AI-Powered" title="Intelligence Built In" subtitle="GPT-5 powered clinical AI that assists with diagnosis, documentation, and scheduling." />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {AI_FEATURES.map((feat, idx) => <AIFeatureCard key={feat.title} feat={feat} index={idx} />)}
          </div>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.5 }}
            className="text-center mt-12">
            <Link href="/register">
              <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg shadow-red-600/20 h-11 px-8 rounded-xl text-sm gap-2">
                Try AI Assistant <Sparkles className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Stats - red gradient band */}
      <section id="stats" className="py-20 bg-red-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-red-700 via-red-600 to-red-700" />
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="max-w-5xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((stat, i) => <StatCard key={stat.label} stat={stat} index={i} />)}
          </div>
        </div>
      </section>

      {/* Testimonials - white with red accents */}
      <section id="testimonials" className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <SectionHeading badge="Testimonials" title="Trusted by Healthcare Professionals" subtitle="Hear from doctors and administrators who use MediCare PMS every day." />
          <div className="max-w-3xl mx-auto">
            <div className="relative min-h-[220px]">
              <AnimatePresence mode="wait">
                {TESTIMONIALS.map((t, idx) =>
                  idx === activeTestimonial ? (
                    <motion.div key={idx} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.4 }} className="absolute inset-0">
                      <div className="bg-red-50/50 rounded-3xl p-8 md:p-10 border border-red-100 shadow-sm">
                        <div className="flex items-center gap-1 mb-5">
                          {[1,2,3,4,5].map(s => <Star key={s} className="w-4 h-4 fill-red-500 text-red-500" />)}
                        </div>
                        <p className="text-gray-600 text-base md:text-lg leading-relaxed mb-6 italic">"{t.text}"</p>
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-full bg-red-600 flex items-center justify-center text-white font-semibold text-sm shadow-md shadow-red-600/20">
                            {t.initials}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                            <p className="text-xs text-gray-500">{t.role}</p>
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
                <button key={idx} onClick={() => setActiveTestimonial(idx)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${idx === activeTestimonial ? "bg-red-600 w-8" : "bg-red-200 w-2.5 hover:bg-red-300"}`} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA - clean white with red buttons */}
      <section className="py-24 bg-gray-50 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-50 rounded-full blur-[120px] opacity-50" />
        </div>
        <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 border border-red-100 text-xs font-semibold text-red-600 mb-6">
              <HeartPulse className="w-3 h-3" /> Get Started Today
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-5 tracking-tight leading-tight">
              Ready to Transform
              <br />
              <span className="text-red-600">Your Practice?</span>
            </h2>
            <p className="text-gray-500 text-base md:text-lg mb-10 max-w-xl mx-auto leading-relaxed">
              Join healthcare teams already using MediCare to deliver better patient outcomes with AI-powered workflows.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/register">
                <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white font-semibold shadow-xl shadow-red-600/20 h-13 px-10 rounded-xl text-base gap-2 transition-all hover:scale-[1.02]">
                  Create Free Account <ChevronRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="border-gray-200 text-gray-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 h-13 px-8 rounded-xl text-base bg-white">
                  Sign In
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer - white with red accents */}
      <footer className="bg-white border-t border-red-100 py-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center">
                <Plus className="w-4 h-4 text-white" strokeWidth={3} />
              </div>
              <span className="text-gray-900 font-semibold text-sm">Medi<span className="text-red-600">Care</span></span>
            </div>
            <p className="text-gray-400 text-xs">
              &copy; {new Date().getFullYear()} MediCare PMS. Developed by <span className="text-gray-600 font-medium">Mostafic Yellahy Nahid</span>
            </p>
            <div className="flex items-center gap-6 text-xs text-gray-400">
              <span className="hover:text-red-600 cursor-pointer transition-colors">Privacy Policy</span>
              <span className="hover:text-red-600 cursor-pointer transition-colors">Terms of Service</span>
              <span className="hover:text-red-600 cursor-pointer transition-colors">HIPAA Compliance</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
