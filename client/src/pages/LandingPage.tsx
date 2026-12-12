import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView, useAnimation, AnimatePresence } from 'framer-motion';
import {
  MapPin, Bell, Shield, Zap, Users, Eye, CheckCircle, AlertTriangle,
  ChevronRight, ArrowRight, Navigation, Radio, Clock, Star,
  Flame, Car, Music, Hammer, CloudRain, AlertCircle, PhoneCall,
  Twitter, Github, Mail, TrendingUp, Globe, Smartphone, X
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────
interface FloatingCard {
  id: number;
  emoji: string;
  title: string;
  location: string;
  time: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

interface Category {
  emoji: string;
  name: string;
  color: string;
  bg: string;
  count: number;
}

// ─── Data ────────────────────────────────────────────────────────────────────
const FLOATING_CARDS: FloatingCard[] = [
  { id: 1, emoji: '🚨', title: 'Road Accident', location: 'MG Road, Bengaluru', time: '2 min ago', severity: 'critical' },
  { id: 2, emoji: '🚧', title: 'Heavy Traffic', location: 'NH-48, Delhi', time: '5 min ago', severity: 'high' },
  { id: 3, emoji: '🎉', title: 'Festival Crowd', location: 'Lal Chowk, Srinagar', time: '8 min ago', severity: 'medium' },
  { id: 4, emoji: '💧', title: 'Waterlogging', location: 'Andheri East, Mumbai', time: '12 min ago', severity: 'high' },
  { id: 5, emoji: '🔥', title: 'Fire Alert', location: 'Sector 18, Noida', time: '3 min ago', severity: 'critical' },
];

const CATEGORIES: Category[] = [
  { emoji: '🚨', name: 'Emergency', color: 'text-red-600', bg: 'bg-red-50 border-red-200', count: 234 },
  { emoji: '🚗', name: 'Accident', color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200', count: 1832 },
  { emoji: '🚦', name: 'Traffic', color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200', count: 3421 },
  { emoji: '🎉', name: 'Event', color: 'text-purple-600', bg: 'bg-purple-50 border-purple-200', count: 567 },
  { emoji: '🔨', name: 'Construction', color: 'text-gray-600', bg: 'bg-gray-50 border-gray-200', count: 892 },
  { emoji: '💧', name: 'Flooding', color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200', count: 341 },
  { emoji: '⚡', name: 'Power Cut', color: 'text-indigo-600', bg: 'bg-indigo-50 border-indigo-200', count: 728 },
  { emoji: '🔥', name: 'Fire', color: 'text-red-700', bg: 'bg-red-50 border-red-300', count: 112 },
  { emoji: '🎵', name: 'Concert', color: 'text-pink-600', bg: 'bg-pink-50 border-pink-200', count: 89 },
  { emoji: '🛣️', name: 'Road Closure', color: 'text-teal-600', bg: 'bg-teal-50 border-teal-200', count: 445 },
  { emoji: '🏥', name: 'Medical', color: 'text-green-600', bg: 'bg-green-50 border-green-200', count: 312 },
  { emoji: '🌧️', name: 'Weather', color: 'text-sky-600', bg: 'bg-sky-50 border-sky-200', count: 604 },
];

const STEPS = [
  { icon: Eye, title: 'Observe', desc: 'See something happening around you? Your eyes are the most powerful sensor on the ground.', color: 'bg-blue-500' },
  { icon: CheckCircle, title: 'Verify', desc: 'Community members confirm or dispute reports, ensuring accuracy before it reaches you.', color: 'bg-green-500' },
  { icon: Zap, title: 'Understand', desc: 'AI summarises patterns, severity levels, and impact across your neighbourhood.', color: 'bg-purple-500' },
  { icon: Navigation, title: 'Act', desc: 'Make smarter decisions — reroute, evacuate, or stay informed before venturing out.', color: 'bg-orange-500' },
];

// ─── Animated Counter ─────────────────────────────────────────────────────────
const AnimatedCounter: React.FC<{ target: number; suffix?: string; prefix?: string }> = ({ target, suffix = '', prefix = '' }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const step = target / 60;
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(current));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}{count.toLocaleString()}{suffix}
    </span>
  );
};

// ─── Section Wrapper ──────────────────────────────────────────────────────────
const RevealSection: React.FC<{ children: React.ReactNode; className?: string; delay?: number }> = ({ children, className = '', delay = 0 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// ─── Severity Badge ───────────────────────────────────────────────────────────
const severityStyles: Record<string, string> = {
  critical: 'bg-red-500/20 text-red-300 border-red-500/40',
  high: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  medium: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
  low: 'bg-green-500/20 text-green-300 border-green-500/40',
};

// ─── Navbar ───────────────────────────────────────────────────────────────────
const Navbar: React.FC<{ navigate: ReturnType<typeof useNavigate> }> = ({ navigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-slate-900/95 backdrop-blur-md shadow-lg shadow-black/20' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-white font-bold text-xl hover:opacity-80 transition-opacity">
          <span className="text-2xl">👁️</span>
          <span>LocalVision</span>
        </button>

        <div className="hidden md:flex items-center gap-6 text-sm text-slate-300">
          {[['Features', '#features'], ['How It Works', '#how-it-works'], ['Categories', '#categories']].map(([label, href]) => (
            <a key={label} href={href} className="hover:text-white transition-colors">{label}</a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <button onClick={() => navigate('/login')} className="text-slate-300 hover:text-white text-sm font-medium transition-colors px-3 py-1.5">
            Login
          </button>
          <button
            onClick={() => navigate('/register')}
            className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            Sign Up
          </button>
        </div>

        <button className="md:hidden text-white p-2" onClick={() => setMenuOpen(v => !v)}>
          {menuOpen ? <X size={20} /> : <span className="text-lg">☰</span>}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-slate-900/98 border-t border-slate-800 overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-3">
              {['Map', 'Alerts', 'Events'].map(item => (
                <button key={item} onClick={() => { navigate(`/${item.toLowerCase()}`); setMenuOpen(false); }}
                  className="text-slate-300 hover:text-white text-left py-1 transition-colors"
                >{item}</button>
              ))}
              <div className="flex gap-3 pt-2 border-t border-slate-800">
                <button onClick={() => navigate('/login')} className="flex-1 text-slate-300 border border-slate-700 py-2 rounded-lg text-sm hover:bg-slate-800 transition-colors">Login</button>
                <button onClick={() => navigate('/register')} className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-500 transition-colors">Sign Up</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [visibleCard, setVisibleCard] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleCard(v => (v + 1) % FLOATING_CARDS.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      <Navbar navigate={navigate} />

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950" />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 opacity-20"
          style={{
            background: 'conic-gradient(from 0deg, transparent 70%, rgba(99,102,241,0.4) 80%, transparent 90%)',
          }}
        />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(99,102,241,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.3) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
        {/* Radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.15)_0%,transparent_60%)]" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: Text */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 rounded-full px-4 py-1.5 text-blue-300 text-sm font-medium mb-6"
            >
              <Radio size={14} className="animate-pulse" />
              Live · Hyperlocal · Verified
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6"
            >
              Know What's{' '}
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Happening
              </span>
              <br />Around You.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-slate-400 text-lg leading-relaxed mb-8 max-w-xl"
            >
              Real-time hyperlocal intelligence powered by your community. Report incidents, verify information, and stay safe with AI-driven insights for your neighbourhood.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <button
                onClick={() => navigate('/map')}
                className="group flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-blue-600/25 hover:shadow-blue-500/40 hover:scale-105"
              >
                <MapPin size={18} />
                Explore Live Map
                <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/map?report=true')}
                className="group flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 text-white font-semibold px-6 py-3.5 rounded-xl transition-all duration-200 backdrop-blur-sm"
              >
                <AlertTriangle size={18} />
                Report Something
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-8 flex items-center gap-4 text-sm text-slate-500"
            >
              <div className="flex -space-x-2">
                {['🧑', '👩', '👨', '🧑‍💻', '👩‍💼'].map((e, i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-900 flex items-center justify-center text-sm">{e}</div>
                ))}
              </div>
              <span>45,000+ active community members</span>
            </motion.div>
          </div>

          {/* Right: Floating Cards */}
          <div className="hidden lg:block relative h-96">
            <AnimatePresence mode="popLayout">
              {FLOATING_CARDS.map((card, idx) => {
                const isVisible = idx === visibleCard;
                const isPrev = idx === (visibleCard - 1 + FLOATING_CARDS.length) % FLOATING_CARDS.length;
                if (!isVisible && !isPrev) return null;
                return (
                  <motion.div
                    key={card.id}
                    initial={{ opacity: 0, y: -40, scale: 0.9 }}
                    animate={{ opacity: isVisible ? 1 : 0.4, y: isVisible ? 0 : 60, scale: isVisible ? 1 : 0.92 }}
                    exit={{ opacity: 0, y: 80, scale: 0.85 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className={`absolute ${isVisible ? 'z-10' : 'z-0'}`}
                    style={{ top: isVisible ? '30%' : '50%', left: '50%', transform: 'translateX(-50%)' }}
                  >
                    <div className={`bg-slate-800/80 backdrop-blur-md border rounded-2xl p-4 w-72 shadow-2xl ${
                      card.severity === 'critical' ? 'border-red-500/50' :
                      card.severity === 'high' ? 'border-orange-500/50' :
                      card.severity === 'medium' ? 'border-yellow-500/50' : 'border-green-500/50'
                    }`}>
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{card.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold text-white text-sm">{card.title}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${severityStyles[card.severity]}`}>
                              {card.severity}
                            </span>
                          </div>
                          <p className="text-slate-400 text-xs mt-1 flex items-center gap-1">
                            <MapPin size={10} /> {card.location}
                          </p>
                          <p className="text-slate-500 text-xs mt-1 flex items-center gap-1">
                            <Clock size={10} /> {card.time}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Decorative blobs */}
            <motion.div
              animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute top-8 right-8 w-48 h-48 bg-blue-600/20 rounded-full blur-3xl"
            />
            <motion.div
              animate={{ scale: [1.1, 1, 1.1], opacity: [0.2, 0.4, 0.2] }}
              transition={{ duration: 5, repeat: Infinity }}
              className="absolute bottom-8 left-8 w-40 h-40 bg-purple-600/20 rounded-full blur-3xl"
            />
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-500"
        >
          <span className="text-xs">Scroll to explore</span>
          <div className="w-5 h-8 border-2 border-slate-700 rounded-full flex justify-center pt-1">
            <div className="w-1 h-2 bg-slate-500 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* ── Live Stats Bar ── */}
      <section className="bg-slate-900 border-y border-slate-800 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: 12847, label: 'Reports Today', icon: AlertCircle, color: 'text-blue-400' },
              { value: 4231, label: 'Active Alerts', icon: Bell, color: 'text-red-400' },
              { value: 98, label: 'Cities Covered', icon: Globe, color: 'text-green-400' },
              { value: 45000, label: 'Users', icon: Users, color: 'text-purple-400', suffix: '+' },
            ].map(({ value, label, icon: Icon, color, suffix }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <Icon size={20} className={color} />
                <p className={`text-2xl font-bold ${color}`}>
                  <AnimatedCounter target={value} suffix={suffix} />
                </p>
                <p className="text-slate-400 text-sm">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-24 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              A simple 4-step system that turns community observations into actionable intelligence.
            </p>
          </RevealSection>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((step, idx) => (
              <RevealSection key={step.title} delay={idx * 0.1}>
                <motion.div
                  whileHover={{ y: -6, scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-full relative group hover:border-slate-600 transition-colors"
                >
                  <div className={`${step.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4 shadow-lg`}>
                    <step.icon size={22} className="text-white" />
                  </div>
                  <div className="absolute top-4 right-4 text-5xl font-black text-slate-800 group-hover:text-slate-700 transition-colors select-none">
                    {idx + 1}
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
                </motion.div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── Category Grid ── */}
      <section id="categories" className="py-24 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Every Situation, Covered</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              From daily traffic updates to emergency alerts — LocalVision covers all incident types.
            </p>
          </RevealSection>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {CATEGORIES.map((cat, idx) => (
              <RevealSection key={cat.name} delay={idx * 0.05}>
                <motion.button
                  whileHover={{ scale: 1.04, y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate(`/map?category=${cat.name.toLowerCase()}`)}
                  className="w-full bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-slate-600 rounded-xl p-4 text-left transition-all group"
                >
                  <span className="text-2xl block mb-2">{cat.emoji}</span>
                  <p className="font-semibold text-white text-sm">{cat.name}</p>
                  <p className="text-slate-500 text-xs mt-1">{cat.count.toLocaleString()} reports</p>
                </motion.button>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── Feature Highlights ── */}
      <section id="features" className="py-24 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Built for Real Situations</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Powerful features designed around the way communities actually experience their neighbourhoods.
            </p>
          </RevealSection>

          <div className="grid lg:grid-cols-3 gap-8">
            {[
              {
                icon: MapPin,
                title: 'Real-time Live Map',
                desc: 'Visualize every reported incident on an interactive map. Updated as events unfold, with severity color-coding and clustering for dense areas.',
                color: 'from-blue-600 to-blue-800',
                features: ['Auto-refresh every 30s', 'Cluster view', 'Severity layers', 'My location pin'],
              },
              {
                icon: Shield,
                title: 'Community Verification',
                desc: 'Every report goes through community validation. Users confirm or dispute reports, building a reliability score that filters out misinformation.',
                color: 'from-green-600 to-emerald-800',
                features: ['Confirm/Dispute votes', 'Reliability scoring', 'Fake report detection', 'Source credibility'],
              },
              {
                icon: Zap,
                title: 'AI-Powered Summaries',
                desc: 'Our AI engine analyses patterns across reports to provide instant neighbourhood summaries, trend detection, and impact predictions.',
                color: 'from-purple-600 to-indigo-800',
                features: ['Pattern recognition', 'Impact prediction', 'Daily summaries', 'Smart alerts'],
              },
            ].map((feature, idx) => (
              <RevealSection key={feature.title} delay={idx * 0.15}>
                <motion.div
                  whileHover={{ y: -6 }}
                  className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-600 transition-all group"
                >
                  <div className={`bg-gradient-to-br ${feature.color} p-6`}>
                    <feature.icon size={32} className="text-white mb-3" />
                    <h3 className="text-xl font-bold text-white">{feature.title}</h3>
                  </div>
                  <div className="p-6">
                    <p className="text-slate-400 text-sm leading-relaxed mb-4">{feature.desc}</p>
                    <ul className="space-y-2">
                      {feature.features.map(f => (
                        <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                          <CheckCircle size={14} className="text-green-400 flex-shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── Traditional News vs LocalVision ── */}
      <section className="py-24 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">From News to Street-Level</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Traditional news tells you what happened. LocalVision tells you what's happening — right outside your door.
            </p>
          </RevealSection>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Traditional */}
            <RevealSection delay={0.1}>
              <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-slate-600 w-10 h-10 rounded-lg flex items-center justify-center">
                    <TrendingUp size={20} className="text-slate-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">Traditional News</h3>
                    <p className="text-slate-500 text-xs">What it gives you</p>
                  </div>
                </div>
                <ul className="space-y-3">
                  {[
                    ['⏱️', 'Hours-old information', 'text-red-400'],
                    ['📍', 'City-level coverage only', 'text-red-400'],
                    ['🗣️', 'One-way broadcast', 'text-red-400'],
                    ['📰', 'Text articles, no live data', 'text-red-400'],
                    ['🔇', 'No personal alerts', 'text-red-400'],
                  ].map(([emoji, label, cls]) => (
                    <li key={label} className={`flex items-center gap-3 text-sm ${cls}`}>
                      <span>{emoji}</span> <span className="text-slate-400">{label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealSection>

            {/* LocalVision */}
            <RevealSection delay={0.2}>
              <div className="bg-gradient-to-br from-blue-950 to-indigo-950 border border-blue-700/50 rounded-2xl p-6 shadow-lg shadow-blue-900/20">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-blue-600 w-10 h-10 rounded-lg flex items-center justify-center">
                    <span className="text-lg">👁️</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-white">LocalVision</h3>
                    <p className="text-blue-400 text-xs">What we give you</p>
                  </div>
                </div>
                <ul className="space-y-3">
                  {[
                    ['⚡', 'Real-time, seconds-old reports'],
                    ['📍', 'Street-level hyperlocal data'],
                    ['🤝', 'Community-verified information'],
                    ['🗺️', 'Live interactive map + AI insights'],
                    ['🔔', 'Personal radius-based alerts'],
                  ].map(([emoji, label]) => (
                    <li key={label} className="flex items-center gap-3 text-sm text-green-300">
                      <span>{emoji}</span> <span className="text-slate-300">{label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900" />
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 30% 50%, rgba(99,102,241,0.3) 0%, transparent 50%), radial-gradient(circle at 70% 50%, rgba(139,92,246,0.2) 0%, transparent 50%)`,
        }} />
        <RevealSection className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-5xl font-bold mb-6">
            Start Discovering Your<br />
            <span className="bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent">
              Neighbourhood Now
            </span>
          </h2>
          <p className="text-slate-300 text-lg mb-10 max-w-2xl mx-auto">
            Join thousands of citizens making their communities safer and more informed. It's free, real-time, and community-powered.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/register')}
              className="flex items-center justify-center gap-2 bg-white text-indigo-900 font-bold px-8 py-4 rounded-xl shadow-2xl hover:bg-blue-50 transition-colors"
            >
              Get Started Free <ArrowRight size={18} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/map')}
              className="flex items-center justify-center gap-2 bg-white/10 border border-white/30 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/20 transition-colors backdrop-blur-sm"
            >
              <MapPin size={18} /> Explore Map
            </motion.button>
          </div>
        </RevealSection>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-950 border-t border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
            <div>
              <div className="flex items-center gap-2 text-white font-bold text-xl mb-4">
                <span className="text-2xl">👁️</span> LocalVision
              </div>
              <p className="text-slate-500 text-sm leading-relaxed">
                Hyperlocal community intelligence for safer, better-informed neighbourhoods across India.
              </p>
              <div className="flex gap-3 mt-4">
                {[Twitter, Github, Mail].map((Icon, i) => (
                  <button key={i} className="text-slate-600 hover:text-white transition-colors p-2 rounded-lg hover:bg-slate-800">
                    <Icon size={18} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-slate-500 text-sm">
                {['Live Map', 'Alerts', 'Events', 'History', 'Profile'].map(item => (
                  <li key={item}>
                    <button onClick={() => navigate(`/${item.toLowerCase().replace(' ', '')}`)}
                      className="hover:text-white transition-colors">{item}</button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Account</h4>
              <ul className="space-y-2 text-slate-500 text-sm">
                {['Login', 'Register', 'Settings', 'Help'].map(item => (
                  <li key={item}>
                    <button onClick={() => navigate(`/${item.toLowerCase()}`)}
                      className="hover:text-white transition-colors">{item}</button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4 flex items-center gap-2">
                <PhoneCall size={16} className="text-red-400" /> Emergency Numbers
              </h4>
              <ul className="space-y-3">
                {[
                  { num: '112', label: 'National Emergency', color: 'text-red-400' },
                  { num: '101', label: 'Fire Brigade', color: 'text-orange-400' },
                  { num: '108', label: 'Ambulance', color: 'text-green-400' },
                  { num: '100', label: 'Police', color: 'text-blue-400' },
                ].map(({ num, label, color }) => (
                  <li key={num} className="flex items-center gap-2">
                    <span className={`font-bold ${color} text-lg`}>{num}</span>
                    <span className="text-slate-500 text-sm">{label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-slate-600 text-sm">© 2026 LocalVision. All rights reserved.</p>
            <p className="text-slate-600 text-xs max-w-md bg-slate-900 border border-slate-800 rounded-lg px-4 py-2">
              ⚠️ <strong>Disclaimer:</strong> This platform provides community-sourced information and does not replace official emergency services. Always call 112 in life-threatening situations.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
