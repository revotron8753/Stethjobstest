import React, { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'
import doctorImg from './assets/FaqbW.jpg'

/* ── Animated Counter Hook ─────────────── */
function useCountUp(target, duration = 2000, start = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!start) return
    let startTime = null
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // ease-out cubic
      setCount(Math.floor(eased * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, duration, start])
  return count
}

/* ── Intersection Observer Hook ────────── */
function useInView(options = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true)
        observer.unobserve(el)
      }
    }, { threshold: 0.15, ...options })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, inView]
}

/* ── Scroll Reveal Component ───────────── */
function Reveal({ children, className = '', delay = 0, direction = 'up' }) {
  const [ref, inView] = useInView()
  const dirClass = `reveal-${direction}`
  return (
    <div
      ref={ref}
      className={`reveal ${dirClass} ${inView ? 'revealed' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

/* ── Floating Particles ────────────────── */
const PARTICLES = Array.from({ length: 20 }).map((_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  top: `${Math.random() * 100}%`,
  width: `${2 + Math.random() * 4}px`,
  height: `${2 + Math.random() * 4}px`,
  animationDuration: `${8 + Math.random() * 12}s`,
  animationDelay: `${Math.random() * 5}s`,
  opacity: 0.15 + Math.random() * 0.25,
}))

function HeroParticles() {
  return (
    <div className="hero-particles">
      {PARTICLES.map((p) => (
        <div key={p.id} className="particle" style={{
          left: p.left, top: p.top,
          width: p.width, height: p.height,
          animationDuration: p.animationDuration,
          animationDelay: p.animationDelay,
          opacity: p.opacity,
        }} />
      ))}
    </div>
  )
}

/* ── Typing Effect ─────────────────────── */
function TypingText({ words, interval = 3000 }) {
  const [index, setIndex] = useState(0)
  const [displayed, setDisplayed] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const word = words[index]
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setDisplayed(word.substring(0, displayed.length + 1))
        if (displayed.length + 1 === word.length) {
          setTimeout(() => setIsDeleting(true), interval)
        }
      } else {
        setDisplayed(word.substring(0, displayed.length - 1))
        if (displayed.length - 1 === 0) {
          setIsDeleting(false)
          setIndex((prev) => (prev + 1) % words.length)
        }
      }
    }, isDeleting ? 40 : 80)
    return () => clearTimeout(timeout)
  }, [displayed, isDeleting, index, words, interval])

  return <span className="typing-text">{displayed}<span className="typing-cursor">|</span></span>
}

function App() {
  const [activeTab, setActiveTab] = useState('Kolkata')
  const [navScrolled, setNavScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMobileMenuOpen(false), [])
  const heroRef = useRef(null)
  const glowRef = useRef(null)
  const glow2Ref = useRef(null)
  const visualRef = useRef(null)

  // Stat counters
  const [statsRef, statsInView] = useInView()
  const candidateCount = useCountUp(500, 2000, statsInView)
  const hospitalCount = useCountUp(4200, 2000, statsInView)
  const cityCount = useCountUp(28, 1500, statsInView)

  // Nav scroll effect
  useEffect(() => {
    const handleScroll = () => setNavScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Lock body scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileMenuOpen])

  // Mouse parallax — direct DOM, zero re-renders
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const onMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20
      const y = (e.clientY / window.innerHeight - 0.5) * 20
      if (glowRef.current) glowRef.current.style.transform = `translate(${x * 0.5}px, ${y * 0.5}px)`
      if (glow2Ref.current) glow2Ref.current.style.transform = `translate(${x * -0.3}px, ${y * -0.3}px)`
      if (visualRef.current) visualRef.current.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`
    }
    hero.addEventListener('mousemove', onMove)
    return () => hero.removeEventListener('mousemove', onMove)
  }, [])

  const tabs = [
    { icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>, label: 'All India' },
    { icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M3 21h18" /><path d="M5 21V7l8-4v18" /><path d="M19 21V11l-6-2" /><path d="M9 9v.01" /><path d="M9 12v.01" /><path d="M9 15v.01" /><path d="M9 18v.01" /></svg>, label: 'Mumbai' },
    { icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M2 20h20" /><path d="M4 20v-4" /><path d="M20 20v-4" /><path d="M4 16L12 4l8 12Z" /></svg>, label: 'Delhi' },
    { icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" ry="2" /><path d="M9 9h6v6H9z" /></svg>, label: 'Noida' },
    { icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M12 2v20" /><path d="M2 12h20" /><path d="m19 5-14 14" /><path d="m5 5 14 14" /></svg>, label: 'Bangalore' },
    { icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M18 10h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2" /><path d="M18 10V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v4" /><path d="M14 10V6" /><path d="M10 10V6" /><path d="M2 14h20" /></svg>, label: 'Kolkata' },
    { icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M8 22H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h4" /><path d="M16 22h4a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-4" /><path d="M8 6h8" /><path d="M8 12h8" /><path d="M8 18h8" /></svg>, label: 'Hyderabad' },
    { icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M3 3h7v7H3z" /><path d="M14 3h7v7h-7z" /><path d="M14 14h7v7h-7z" /><path d="M3 14h7v7H3z" /></svg>, label: '6+ More' },
  ]

  // Glow colors by specialty
  const glowMap = {
    'Cardio Surgeon': { glow: '#10b981', glowRgb: '16,185,129', avatar: 'linear-gradient(135deg, #10b981, #059669)' },   // emerald
    'OT Operator': { glow: '#f59e0b', glowRgb: '245,158,11', avatar: 'linear-gradient(135deg, #f59e0b, #d97706)' },   // amber
    'Nurse Practitioner': { glow: '#f43f5e', glowRgb: '244,63,94', avatar: 'linear-gradient(135deg, #f43f5e, #be123c)' },   // rose
    'Physiotherapist': { glow: '#38bdf8', glowRgb: '56,189,248', avatar: 'linear-gradient(135deg, #38bdf8, #0284c7)' },   // sky blue
  }

  const candidates = [
    { title: 'Cardio Surgeon', expClass: 'exp-4yr', expLabel: '4 Years Exp', salary: 'Salary: ₹6 LPA', initials: 'AK', name: 'Anurag Kashyap', location: 'Noida, Uttar Pradesh' },
    { title: 'Cardio Surgeon', expClass: 'exp-4yr', expLabel: '4 Years Exp', salary: 'Salary: ₹6 LPA', initials: 'SP', name: 'Sneha Patel', location: 'Mumbai, Maharashtra' },
    { title: 'OT Operator', expClass: 'exp-fresher', expLabel: 'Fresher', salary: '₹20,000 – ₹25,000/mo', initials: 'RK', name: 'Rahul Kumar Gupta', location: 'Noida, Uttar Pradesh' },
    { title: 'Nurse Practitioner', expClass: 'exp-2yr', expLabel: '2 Years Exp', salary: '₹30,000 – ₹40,000/mo', initials: 'PM', name: 'Priya Mehta', location: 'Delhi, NCR' },
    { title: 'OT Operator', expClass: 'exp-2yr', expLabel: '2 Years Exp', salary: '₹20,000 – ₹25,000/mo', initials: 'VR', name: 'Vikash Rajan', location: 'Kolkata, West Bengal' },
    { title: 'Physiotherapist', expClass: 'exp-3yr', expLabel: '3 Years Exp', salary: '₹35,000 – ₹45,000/mo', initials: 'AS', name: 'Anita Sharma', location: 'Bangalore, Karnataka' },
  ].map(c => ({ ...c, ...(glowMap[c.title] || { glow: '#2ec4b6', glowRgb: '46,196,182', avatar: 'linear-gradient(135deg, var(--navy-light), var(--navy))' }) }))

  const testimonials = [
    { name: 'Dr. Suresh Kumar', role: 'HR Director, Apollo Hospitals', text: 'StethJobs revolutionized our hiring process. We reduced our time-to-hire by 60% and found incredibly qualified candidates.', rating: 5, initials: 'SK' },
    { name: 'Priya Nair', role: 'Recruitment Head, Fortis', text: 'The quality of candidates on this platform is unmatched. Every profile is verified and the matching algorithm is spot-on.', rating: 5, initials: 'PN' },
    { name: 'Rajat Mehta', role: 'COO, Medanta', text: 'We\'ve hired over 200 medical professionals through StethJobs. The platform pays for itself within the first month.', rating: 5, initials: 'RM' },
  ]

  return (
    <>
      {/* ── NAVBAR ─────────────────────── */}
      <div className={`nav-wrapper ${navScrolled ? 'scrolled' : ''}`}>
        <nav className="navbar">
          <div className="logo">
            <div className="logo-mark">S</div>
            <div className="logo-text">Steth<span>Jobs</span></div>
          </div>

          <ul className="nav-links">
            <li><a href="#" className="nav-link-active">Home</a></li>
            <li><a href="#">Dashboard</a></li>
            <li><a href="#">Find Candidate</a></li>
            <li><a href="#">Support</a></li>
          </ul>

          <div className="nav-right">
            <div className="nav-contact">
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              contact@stethjobs.com
            </div>
            <a href="#" className="btn-outline">
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" /></svg>
              Sign In
            </a>
            <a href="#" className="btn-primary">
              Post a Job
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </a>
          </div>

          <button
            className={`nav-toggle${mobileMenuOpen ? ' open' : ''}`}
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </nav>

        {/* ── MOBILE MENU ──────────────── */}
        <div className={`mobile-menu${mobileMenuOpen ? ' open' : ''}`}>
          <ul className="mobile-nav-links">
            <li><a href="#" className="nav-link-active" onClick={closeMenu}>Home</a></li>
            <li><a href="#" onClick={closeMenu}>Dashboard</a></li>
            <li><a href="#" onClick={closeMenu}>Find Candidate</a></li>
            <li><a href="#" onClick={closeMenu}>Support</a></li>
          </ul>
          <div className="mobile-menu-actions">
            <a href="#" className="btn-outline" onClick={closeMenu}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" /></svg>
              Sign In
            </a>
            <a href="#" className="btn-primary" onClick={closeMenu}>
              Post a Job
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </a>
          </div>
          <a className="mobile-menu-contact" href="mailto:contact@stethjobs.com">
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            contact@stethjobs.com
          </a>
        </div>
        <div
          className={`mobile-menu-backdrop${mobileMenuOpen ? ' open' : ''}`}
          onClick={closeMenu}
        ></div>
      </div>

      {/* ── HERO ───────────────────────── */}
      <section className="hero" ref={heroRef}>
        <div className="hero-glow" ref={glowRef}></div>
        <div className="hero-glow-2" ref={glow2Ref}></div>
        <div className="hero-glow-3"></div>
        <HeroParticles />

        <div className="hero-inner">
          {/* LEFT COPY */}
          <div>
            <div className="hero-badge fade-up fade-up-1">
              <span className="badge-dot"></span>
              India's #1 Medical Hiring Platform
            </div>

            <h1 className="hero-title fade-up fade-up-2">
              Find the <em>right</em><br />
              <TypingText words={['medical talent,', 'healthcare heroes,', 'top surgeons,', 'skilled nurses,']} /><br />
              <span className="hero-title-gradient">faster.</span>
            </h1>

            <p className="hero-sub fade-up fade-up-3">
              Connect with verified doctors, nurses, paramedics and allied health professionals across India. Built exclusively for hospitals and healthcare institutions.
            </p>

            <div className="search-card fade-up fade-up-4">
              <div className="search-row">
                <div className="search-field">
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
                  <input type="text" placeholder="Role, specialty, keyword…" />
                </div>
                <div className="search-field">
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>
                  <input type="text" placeholder="City or State" />
                </div>
                <button className="search-btn">
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
                  Find Candidates
                </button>
              </div>
              <div className="search-tags">
                <span>Popular:</span>
                <span className="tag">Cardio Surgeon</span>
                <span className="tag">Nurse Practitioner</span>
                <span className="tag">Physiotherapist</span>
                <span className="tag">OT Operator</span>
              </div>
            </div>

            <div className="hero-stats fade-up fade-up-5" ref={statsRef}>
              <div className="stat-item">
                <span className="stat-num">{candidateCount}k+</span>
                <span className="stat-label">Verified Candidates</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-num">{hospitalCount.toLocaleString()}+</span>
                <span className="stat-label">Hospitals Onboard</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-num">{cityCount}+</span>
                <span className="stat-label">Cities Covered</span>
              </div>
            </div>
          </div>

          {/* RIGHT VISUAL */}
          <div className="hero-visual" ref={visualRef}>
            <div className="profile-card-main">
              <div className="card-shimmer"></div>
              <div className="profile-header">
                <div className="profile-avatar">
                  DR
                  <div className="avatar-ring"></div>
                </div>
                <div className="profile-info">
                  <div className="profile-name">Dr. Reema Verma</div>
                  <div className="profile-role">Cardiologist · 8 yrs exp</div>
                </div>
                <div className="profile-badge-avail">
                  <span className="avail-dot"></span>
                  Available
                </div>
              </div>

              <div className="profile-meta">
                <div className="meta-item">
                  <span className="meta-label">Specialty</span>
                  <span className="meta-value">Cardiology</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Location</span>
                  <span className="meta-value">Delhi, India</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Expected CTC</span>
                  <span className="meta-value">₹18–22 LPA</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Notice Period</span>
                  <span className="meta-value">30 days</span>
                </div>
              </div>

              <div className="profile-skills">
                <span className="skill-pill">MBBS</span>
                <span className="skill-pill">MD Cardio</span>
                <span className="skill-pill">ICU</span>
                <span className="skill-pill">Cath Lab</span>
                <span className="skill-pill">+4</span>
              </div>

              <button className="connect-btn">
                <span>View Profile &amp; Connect</span>
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </button>
            </div>

            <div className="mini-card mini-card-1">
              <div className="mini-icon green">
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M10 22v-6.57" /><path d="M14 22v-6.57" /><path d="M14 15.43V12a2 2 0 0 0-4 0v3.43" /><path d="M18 2H6a2 2 0 0 0-2 2v18h16V4a2 2 0 0 0-2-2Z" /><path d="M9 10h6" /><path d="M12 7v6" /></svg>
              </div>
              <div className="mini-text">
                <span className="mini-title">Apollo Hospitals</span>
                <span className="mini-sub">Viewed 2 hours ago</span>
              </div>
            </div>

            <div className="mini-card mini-card-2">
              <div className="mini-icon amber">
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect x="8" y="2" width="8" height="4" rx="1" ry="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="M9 14h6" /><path d="M9 18h6" /><path d="m9 10 2 2 4-4" /></svg>
              </div>
              <div className="mini-text">
                <span className="mini-title">12 New Applicants</span>
                <span className="mini-sub">OT Operator · Noida</span>
              </div>
            </div>

            <div className="mini-card mini-card-3">
              <div className="mini-icon purple">
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><title>Star</title><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
              </div>
              <div className="mini-text">
                <span className="mini-title">Top Rated Profile</span>
                <span className="mini-sub">98% match score</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="scroll-indicator">
          <div className="scroll-mouse">
            <div className="scroll-dot"></div>
          </div>
          <span>Scroll to explore</span>
        </div>
      </section>

      {/* ── TRUST BAR ───────────────────── */}
      <div className="trust-bar">
        <div className="trust-inner">
          <span className="trust-label">Trusted by</span>
          <div className="trust-divider"></div>
          <div className="trust-logos">
            {['Apollo', 'Fortis', 'Medanta', 'AIIMS', 'Narayana', 'Max Health'].map((name, i) => (
              <Reveal key={name} delay={i * 100} direction="up">
                <div className="trust-logo">
                  <div className="trust-logo-icon">{name[0]}</div>
                  <span className="trust-logo-name">{name}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      {/* ── HOW IT WORKS ────────────────── */}
      <section className="how-section">
        <div className="how-inner">
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: '8px' }}>
              <span className="section-eyebrow">Simple Process</span>
            </div>
            <h2 className="section-title" style={{ textAlign: 'center', margin: '0 auto 12px' }}>How StethJobs works</h2>
            <p className="section-sub" style={{ textAlign: 'center', margin: '0 auto' }}>Four steps to hire verified medical professionals for your hospital in record time.</p>
          </Reveal>

          <div className="steps-container">
            <div className="steps-connector"></div>

            {[
              { active: true, icon: <><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" /></>, label: 'Create Account', desc: 'Register your hospital in under 2 minutes. Verified instantly.' },
              { active: true, icon: <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />, label: 'Post a Job', desc: 'Describe the role, salary, and requirements. Go live instantly.' },
              { active: false, icon: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></>, label: 'Find Candidates', desc: 'Browse matched profiles filtered by specialty, experience, and city.' },
              { active: false, icon: <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />, label: 'Chat & Hire', desc: 'Message shortlisted candidates directly and close the hire in-platform.' },
            ].map((step, i) => (
              <Reveal key={i} delay={i * 150}>
                <div className="step-item">
                  <div className={`step-num ${step.active ? 'active' : 'inactive'}`}>
                    <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">{step.icon}</svg>
                  </div>
                  <div className="step-label">{step.label}</div>
                  <div className="step-desc">{step.desc}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────── */}
      <section className="testimonials-section">
        <div className="testimonials-inner">
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: '8px' }}>
              <span className="section-eyebrow">Testimonials</span>
            </div>
            <h2 className="section-title" style={{ textAlign: 'center', margin: '0 auto 12px' }}>What our clients say</h2>
            <p className="section-sub" style={{ textAlign: 'center', margin: '0 auto 64px' }}>Hear from hospitals that have transformed their hiring with StethJobs.</p>
          </Reveal>

          <div className="testimonials-grid">
            {testimonials.map((t, i) => (
              <Reveal key={i} delay={i * 150}>
                <div className="testimonial-card">
                  <div className="testimonial-quote-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.51.884-3.995 3.228-3.995 5.849h4v10H14.017zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151C7.486 6.035 6 8.379 6 11h4v10H0z" /></svg>
                  </div>
                  <p className="testimonial-text">{t.text}</p>
                  <div className="testimonial-stars">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <svg key={j} width="16" height="16" viewBox="0 0 24 24" fill="#f4a261"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                    ))}
                  </div>
                  <div className="testimonial-author">
                    <div className="testimonial-avatar">{t.initials}</div>
                    <div>
                      <div className="testimonial-name">{t.name}</div>
                      <div className="testimonial-role">{t.role}</div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CANDIDATES BY LOCATION ─────── */}
      <section className="location-section">
        <div className="location-inner">
          <div className="location-header">
            <Reveal>
              <div>
                <span className="section-eyebrow">Browse Talent</span>
                <h2 className="section-title" style={{ marginTop: '8px' }}>Candidates by Location</h2>
                <p className="section-sub" style={{ marginTop: '8px' }}>Over 500,000 verified healthcare professionals across India.</p>
              </div>
            </Reveal>
            <a href="#" className="view-all-link">
              View all candidates
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </a>
          </div>

          <div className="location-tabs">
            {tabs.map((tab) => (
              <button
                key={tab.label}
                className={`loc-tab${activeTab === tab.label ? ' active' : ''}`}
                onClick={() => setActiveTab(tab.label)}
              >
                <span className="loc-tab-icon">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="candidates-grid">
            {candidates.map((c, i) => (
              <Reveal key={i} delay={i * 80}>
                <div
                  className="candidate-card"
                  style={{ '--card-glow': c.glow, '--card-glow-rgb': c.glowRgb }}
                >
                  <div className="card-glow-bg"></div>
                  <div className="card-shimmer"></div>
                  <div className="card-top">
                    <div className="card-title-row">
                      <span className="card-job-title">{c.title}</span>
                      <span className={`experience-badge ${c.expClass}`}>{c.expLabel}</span>
                    </div>
                    <button className="bookmark-btn">
                      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" /></svg>
                    </button>
                  </div>
                  <div className="salary-row">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    {c.salary}
                  </div>
                  <div className="card-divider"></div>
                  <div className="card-person">
                    <div className="person-avatar" style={{ background: c.avatar }}>{c.initials}</div>
                    <div className="person-info">
                      <div className="person-name">{c.name}</div>
                      <div className="person-loc">
                        <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>
                        {c.location}
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS RIBBON ───────────────── */}
      <section className="stats-ribbon">
        <div className="stats-ribbon-inner">
          {[
            { icon: <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M21.54 15H17a2 2 0 0 0-2 2v4.54" /><path d="M7 3.34V5a3 3 0 0 0 3 3v0a2 2 0 0 1 2 2v0c0 1.1.9 2 2 2v0a2 2 0 0 0 2-2v0c0-1.1.9-2 2-2h3.17" /><path d="M11 21.95V18a2 2 0 0 0-2-2v0a2 2 0 0 1-2-2v-1" /><path d="M4.62 10.95A9.01 9.01 0 1 1 21.54 15" /><path d="M11.95 21A9 9 0 0 1 4.62 11" /></svg>, num: '500k+', label: 'Verified Profiles' },
            { icon: <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M3 21h18" /><path d="M5 21V7l8-4v18" /><path d="M19 21V11l-6-2" /><path d="M9 12h2" /><path d="M9 16h2" /></svg>, num: '4,200+', label: 'Hospital Partners' },
            { icon: <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></svg>, num: '28+', label: 'Cities' },
            { icon: <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>, num: '72hrs', label: 'Avg. Time to Hire' },
          ].map((s, i) => (
            <Reveal key={i} delay={i * 100}>
              <div className="ribbon-stat">
                <span className="ribbon-icon">{s.icon}</span>
                <span className="ribbon-num">{s.num}</span>
                <span className="ribbon-label">{s.label}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── WHY STETHJOBS ─────────────── */}
      <section className="why-section">
        <div className="why-inner">
          <Reveal direction="left">
            <div className="why-image-wrapper">
              <div className="why-image-glow"></div>
              <div className="why-dot-tr"></div>
              <div className="why-dot-bl"></div>
              <div className="why-corner-br"></div>
              <img src={doctorImg} alt="Healthcare professional" className="why-image" />
              <div className="why-image-badge">
                <span className="why-badge-icon">
                  <svg width="24" height="24" fill="none" stroke="var(--teal)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>
                </span>
                <div>
                  <div className="why-badge-title">Trusted Platform</div>
                  <div className="why-badge-sub">Since 2019</div>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal direction="right">
            <div className="why-content">
              <span className="section-eyebrow">Why StethJobs</span>
              <h2 className="section-title" style={{ marginTop: '8px' }}>Built by doctors,<br />for healthcare</h2>
              <p className="why-desc">We understand the unique challenges of medical recruitment. StethJobs was founded by healthcare professionals who experienced the hiring gap firsthand.</p>

              <div className="why-features">
                {[
                  { icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="M22 4L12 14.01l-3-3" /></svg>, title: 'Verified Credentials', desc: 'Every profile is validated against NMC, state medical councils, and nursing boards.' },
                  { icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>, title: 'Smart Matching', desc: 'AI-powered algorithm matches candidates to roles by specialty, experience, and location.' },
                  { icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>, title: 'Secure & Compliant', desc: 'HIPAA-aligned data practices with end-to-end encrypted communication.' },
                  { icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>, title: 'Hiring Analytics', desc: 'Real-time dashboards to track applicants, response rates, and time-to-hire.' },
                ].map((f, i) => (
                  <div className="why-feature" key={i}>
                    <span className="why-feature-icon">{f.icon}</span>
                    <div>
                      <div className="why-feature-title">{f.title}</div>
                      <div className="why-feature-desc">{f.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <blockquote className="why-quote">
                <p>"StethJobs helped me find my dream cardiology position within a week. The verification process gave my employer instant confidence."</p>
                <cite>— Dr. Ananya Rao, Cardiologist</cite>
              </blockquote>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── CTA SPLIT ───────────────────── */}
      <section className="cta-section">
        <div className="cta-half cta-candidate">
          <Reveal direction="left">
            <span className="cta-label">For Professionals</span>
            <h3 className="cta-title">Advance your<br />medical career</h3>
            <p className="cta-desc">Browse thousands of verified hospital openings across India. Your next role is one click away.</p>
            <a href="#" className="cta-register-btn">
              Register as Candidate
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </a>
          </Reveal>
        </div>

        <div className="cta-half cta-employer">
          <div className="cta-half-glow"></div>
          <Reveal direction="right">
            <span className="cta-label">For Hospitals</span>
            <h3 className="cta-title" style={{ color: 'white' }}>Hire with<br />confidence</h3>
            <p className="cta-desc">Post jobs, browse pre-verified candidates, and hire medical talent faster than ever before.</p>
            <a href="#" className="cta-register-btn">
              Register as Employer
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </a>
          </Reveal>
        </div>
      </section>

      {/* ── NEWSLETTER ──────────────────── */}
      <section className="newsletter-section">
        <Reveal>
          <div className="newsletter-card">
            <div className="newsletter-glow"></div>
            <h3 className="newsletter-title">Stay updated with the latest opportunities</h3>
            <p className="newsletter-desc">Get weekly curated job alerts and industry insights delivered to your inbox.</p>
            <div className="newsletter-form">
              <input type="email" placeholder="Enter your email address" className="newsletter-input" />
              <button className="newsletter-btn">
                Subscribe
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </button>
            </div>
            <p className="newsletter-note">🔒 No spam, unsubscribe anytime. Join 12,000+ subscribers.</p>
          </div>
        </Reveal>
      </section>

      {/* ── FOOTER ──────────────────────── */}
      <footer>
        <div className="footer-inner">
          <div className="footer-top">
            <div className="footer-brand">
              <div className="footer-logo">
                <div className="footer-logo-mark">S</div>
                <div className="footer-logo-text">Steth<span>Jobs</span></div>
              </div>
              <p className="footer-tagline">Connecting India's top medical talent with premier healthcare institutions.</p>
              <div className="footer-contact">
                <span>Contact</span>
                <a href="mailto:contact@stethjobs.com">contact@stethjobs.com</a>
                <a href="tel:+13195550115">(319) 555-0115</a>
              </div>
            </div>

            <div className="footer-col">
              <span className="footer-col-title">Quick Links</span>
              <a href="#">About</a>
              <a href="#">Contact</a>
              <a href="#">Pricing</a>
              <a href="#">Blog</a>
            </div>

            <div className="footer-col">
              <span className="footer-col-title">For Hospitals</span>
              <a href="#">Post a Job</a>
              <a href="#">Browse Candidates</a>
              <a href="#">Employers Dashboard</a>
              <a href="#">Applications</a>
            </div>

            <div className="footer-col">
              <span className="footer-col-title">Support</span>
              <a href="#">FAQs</a>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms &amp; Conditions</a>
            </div>
          </div>

          <div className="footer-bottom">
            <span className="footer-copy">© 2025 MedConnect – Medical Hiring Platform. All rights reserved.</span>
            <div className="footer-socials">
              <a href="#" className="social-btn">f</a>
              <a href="#" className="social-btn">▶</a>
              <a href="#" className="social-btn">📷</a>
              <a href="#" className="social-btn">𝕏</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Back to top button */}
      <button
        className={`back-to-top ${navScrolled ? 'visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 15l-6-6-6 6" /></svg>
      </button>
    </>
  )
}

export default App