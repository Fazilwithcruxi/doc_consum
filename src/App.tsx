import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UploadCloud, 
  FileText, 
  User, 
  MapPin, 
  Phone, 
  CreditCard, 
  Smartphone, 
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Mail,
  Lock,
  Sun,
  Moon
} from 'lucide-react';

type Step = 'LOGIN' | 'REGISTER' | 'DASHBOARD' | 'UPLOAD' | 'DETAILS' | 'ANALYZING' | 'PRESCRIPTION_DETAILS' | 'PAYMENT' | 'SUCCESS';

interface PatientDetails {
  name: string;
  phone: string;
  address: string;
}

// Background slides with pharmacist quotes
const bgSlides = [
  {
    url: "https://images.unsplash.com/photo-1576091160550-2173ff9e5ee5?auto=format&fit=crop&w=1600&q=80",
    quote: "We ensure every medication is rigorously verified and prepared specifically for you.",
    author: "Dr. Sarah Jenkins, Head Pharmacist"
  },
  {
    url: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=1600&q=80",
    quote: "Your well-being is our craft. Proper dosage and timely delivery, every time.",
    author: "Dr. Michael Chen, Chief Apothecary"
  },
  {
    url: "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=1600&q=80",
    quote: "Trust in science, delivered with exceptional care straight to your door.",
    author: "HealthPlus Pharmaceutical Team"
  }
];

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<Step>('LOGIN');
  const [prescription, setPrescription] = useState<File | null>(null);
  const [details, setDetails] = useState<PatientDetails>({ name: '', phone: '', address: '' });
  const [paymentMode, setPaymentMode] = useState<'upi' | 'card'>('upi');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [bgIndex, setBgIndex] = useState(0);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const stepperSteps: Step[] = ['UPLOAD', 'DETAILS', 'ANALYZING', 'PRESCRIPTION_DETAILS', 'PAYMENT'];
  const activeStepperIndex = stepperSteps.indexOf(currentStep);

  // Auto-rotate background slides
  useEffect(() => {
    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % bgSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Auto-advance from analyzing
  useEffect(() => {
    if (currentStep === 'ANALYZING') {
      const timer = setTimeout(() => {
        setCurrentStep('PRESCRIPTION_DETAILS');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setPrescription(e.target.files[0]);
    }
  };

  const nextStep = (step: Step) => setCurrentStep(step);
  const prevStep = (step: Step) => setCurrentStep(step);

  // Mock supplier data
  const supplierData = {
    medicineName: "Amoxicillin & Clavulanate",
    quantity: "30 Tablets",
    months: "2 Months",
    sideEffects: "May cause mild nausea or dizziness.",
    whenToTake: "1 tablet twice a day after meals",
    mrpPrice: 150,
    givenPrice: 120
  };

  const variants = {
    initial: { opacity: 0, x: 30 },
    enter: { opacity: 1, x: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
    exit: { opacity: 0, x: -30, transition: { duration: 0.3, ease: 'easeIn' as const } }
  };

  return (
    <>
      {/* ─── Theme Toggle ─── */}
      <button className="theme-toggle" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}>
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        {theme === 'dark' ? 'Light' : 'Dark'}
      </button>
      {/* Background Image Slider with Pharmacist Quotes */}
      <div className="background-slider">
        <AnimatePresence mode="wait">
          <motion.div
            key={`img-${bgIndex}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            className="bg-image"
            style={{ backgroundImage: `url(${bgSlides[bgIndex].url})` }}
          />
        </AnimatePresence>
        <div className="bg-overlay"></div>
        <AnimatePresence mode="wait">
          <motion.div
            key={`quote-${bgIndex}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="bg-quote"
          >
            <p>"{bgSlides[bgIndex].quote}"</p>
            <span>- {bgSlides[bgIndex].author}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Main App Glass Panel */}
      <div className="app-container" style={{ position: 'relative', zIndex: 10 }}>
        <div className="glass-panel">

          {/* Stepper — hidden on auth + dashboard + success screens */}
          {!['LOGIN', 'REGISTER', 'DASHBOARD', 'SUCCESS'].includes(currentStep) && (
            <div className="stepper">
              {stepperSteps.map((s, idx) => (
                <div
                  key={s}
                  className={`step-dot ${idx < activeStepperIndex ? 'completed' : ''} ${idx === activeStepperIndex ? 'active' : ''}`}
                />
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">

            {/* ── LOGIN ── */}
            {currentStep === 'LOGIN' && (
              <motion.div key="login" variants={variants} initial="initial" animate="enter" exit="exit">
                <h1>Welcome Back</h1>
                <p className="subtitle">Please login to access your prescriptions.</p>

                <div className="form-group">
                  <label>Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-muted)' }} />
                    <input
                      type="email"
                      className="input-field"
                      style={{ paddingLeft: '3rem' }}
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-muted)' }} />
                    <input
                      type="password"
                      className="input-field"
                      style={{ paddingLeft: '3rem' }}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  className="btn-primary"
                  disabled={!email || !password}
                  onClick={() => nextStep('DASHBOARD')}
                >
                  Sign In <ArrowRight size={20} />
                </button>

                <div style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)' }}>
                  Don't have an account?{' '}
                  <span
                    style={{ color: 'var(--primary-light)', cursor: 'pointer', fontWeight: 500 }}
                    onClick={() => setCurrentStep('REGISTER')}
                  >
                    Register here
                  </span>
                </div>
              </motion.div>
            )}

            {/* ── REGISTER ── */}
            {currentStep === 'REGISTER' && (
              <motion.div key="register" variants={variants} initial="initial" animate="enter" exit="exit">
                <h1>Create Account</h1>
                <p className="subtitle">Join us to manage your prescriptions easily.</p>

                <div className="form-group">
                  <label>Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      className="input-field"
                      style={{ paddingLeft: '3rem' }}
                      placeholder="John Doe"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-muted)' }} />
                    <input
                      type="email"
                      className="input-field"
                      style={{ paddingLeft: '3rem' }}
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-muted)' }} />
                    <input
                      type="password"
                      className="input-field"
                      style={{ paddingLeft: '3rem' }}
                      placeholder="Create a password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  className="btn-primary"
                  disabled={!email || !password || !authName}
                  onClick={() => nextStep('DASHBOARD')}
                >
                  Sign Up <ArrowRight size={20} />
                </button>

                <div style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)' }}>
                  Already have an account?{' '}
                  <span
                    style={{ color: 'var(--primary-light)', cursor: 'pointer', fontWeight: 500 }}
                    onClick={() => setCurrentStep('LOGIN')}
                  >
                    Login here
                  </span>
                </div>
              </motion.div>
            )}

            {/* ── DASHBOARD ── */}
            {currentStep === 'DASHBOARD' && (
              <motion.div key="dashboard" variants={variants} initial="initial" animate="enter" exit="exit">
                {/* Header */}
                <div className="dashboard-header-row">
                  <div>
                    <h1 style={{ fontSize: '1.8rem', marginBottom: '0.2rem' }}>Hello, {authName || 'Patient'} 👋</h1>
                    <p className="subtitle" style={{ margin: 0 }}>Here's your medication overview.</p>
                  </div>
                  <div className="avatar-circle">
                    <User size={22} color="white" />
                  </div>
                </div>

                {/* Upload CTA Card */}
                <div className="dashboard-card" onClick={() => nextStep('UPLOAD')}>
                  <div className="dashboard-card-icon">
                    <UploadCloud size={26} />
                  </div>
                  <div className="dashboard-card-info">
                    <h3>Upload Prescription</h3>
                    <p>Capture or upload a new PDF / photo</p>
                  </div>
                  <ArrowRight className="dashboard-card-arrow" size={20} />
                </div>

                {/* Stats Row */}
                <div className="dashboard-stats">
                  <div className="stat-card">
                    <span className="stat-value">3</span>
                    <span className="stat-label">Orders</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-value">2</span>
                    <span className="stat-label">Active</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-value">₹30</span>
                    <span className="stat-label">Saved</span>
                  </div>
                </div>

                {/* Active Medications */}
                <h3 style={{ marginTop: '2rem', marginBottom: '0.8rem', color: 'var(--text-main)', fontSize: '1.05rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.7 }}>
                  Active Medications
                </h3>
                <div className="medication-list">
                  <div className="medication-item">
                    <div className="med-icon"><CheckCircle size={20} color="var(--accent-light)" /></div>
                    <div className="med-info">
                      <h4>Amoxicillin & Clavulanate</h4>
                      <p>1 tablet twice a day · 2 months left</p>
                    </div>
                    <div className="med-status"><span>8:00 PM</span></div>
                  </div>
                  <div className="medication-item">
                    <div className="med-icon"><CheckCircle size={20} color="var(--accent-light)" /></div>
                    <div className="med-info">
                      <h4>Vitamin D3</h4>
                      <p>1 capsule weekly</p>
                    </div>
                    <div className="med-status"><span>Sunday</span></div>
                  </div>
                </div>

                {/* Log Out */}
                <button
                  onClick={() => { setCurrentStep('LOGIN'); setEmail(''); setPassword(''); setAuthName(''); }}
                  style={{
                    background: 'none', border: '1px solid var(--border-color)', color: 'var(--text-muted)',
                    cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.95rem', marginTop: '2rem',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%',
                    padding: '0.9rem', borderRadius: '12px', transition: 'all 0.2s'
                  }}
                >
                  Log Out
                </button>
              </motion.div>
            )}

            {/* ── UPLOAD ── */}
            {currentStep === 'UPLOAD' && (
              <motion.div key="upload" variants={variants} initial="initial" animate="enter" exit="exit">
                <button className="back-btn" onClick={() => prevStep('DASHBOARD')}>
                  <ArrowLeft size={18} /> Back
                </button>
                <h1>Upload Prescription</h1>
                <p className="subtitle">Please provide a clear photo or PDF of your prescription.</p>

                {!prescription ? (
                  <label className="upload-area">
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                    />
                    <UploadCloud className="upload-icon" size={48} />
                    <div style={{ color: 'var(--text-main)', fontSize: '1.2rem', fontWeight: 500 }}>
                      Click to browse or drag file here
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                      Supports JPG, PNG, PDF up to 10MB
                    </div>
                  </label>
                ) : (
                  <div className="file-info">
                    <div className="file-name">
                      <FileText size={20} />
                      {prescription.name}
                    </div>
                    <button
                      onClick={() => setPrescription(null)}
                      style={{ background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit', fontSize: '1rem' }}
                    >
                      Remove
                    </button>
                  </div>
                )}

                <button
                  className="btn-primary"
                  disabled={!prescription}
                  onClick={() => nextStep('DETAILS')}
                >
                  Continue <ArrowRight size={20} />
                </button>
              </motion.div>
            )}

            {/* ── DETAILS ── */}
            {currentStep === 'DETAILS' && (
              <motion.div key="details" variants={variants} initial="initial" animate="enter" exit="exit">
                <button className="back-btn" onClick={() => prevStep('UPLOAD')}>
                  <ArrowLeft size={18} /> Back
                </button>
                <h1>Patient Details</h1>
                <p className="subtitle">Where should we deliver your medicine?</p>

                <div className="form-group">
                  <label>Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      className="input-field"
                      style={{ paddingLeft: '3rem' }}
                      placeholder="e.g. Jane Doe"
                      value={details.name}
                      onChange={(e) => setDetails({ ...details, name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Phone Number</label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-muted)' }} />
                    <input
                      type="tel"
                      className="input-field"
                      style={{ paddingLeft: '3rem' }}
                      placeholder="+91 98765 43210"
                      value={details.phone}
                      onChange={(e) => setDetails({ ...details, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Delivery Address</label>
                  <div style={{ position: 'relative' }}>
                    <MapPin size={18} style={{ position: 'absolute', top: '16px', left: '16px', color: 'var(--text-muted)' }} />
                    <textarea
                      className="input-field"
                      style={{ paddingLeft: '3rem' }}
                      placeholder="Enter your complete address..."
                      value={details.address}
                      onChange={(e) => setDetails({ ...details, address: e.target.value })}
                    />
                  </div>
                </div>

                <button
                  className="btn-primary"
                  disabled={!details.name || !details.phone || !details.address}
                  onClick={() => nextStep('ANALYZING')}
                >
                  Proceed to Checkout <ArrowRight size={20} />
                </button>
              </motion.div>
            )}

            {/* ── ANALYZING ── */}
            {currentStep === 'ANALYZING' && (
              <motion.div key="analyzing" variants={variants} initial="initial" animate="enter" exit="exit">
                <div className="loading-box">
                  <div className="spinner"></div>
                  <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 600 }}>Reading Prescription</h2>
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', fontSize: '1.1rem', lineHeight: '1.6' }}>
                    We are automatically verifying your medicines<br />and fetching the best prices from our database.
                  </p>
                </div>
              </motion.div>
            )}

            {/* ── PRESCRIPTION DETAILS ── */}
            {currentStep === 'PRESCRIPTION_DETAILS' && (
              <motion.div key="prescription_details" variants={variants} initial="initial" animate="enter" exit="exit">
                <button className="back-btn" onClick={() => prevStep('DETAILS')}>
                  <ArrowLeft size={18} /> Back
                </button>
                <h1>Prescription Summary</h1>
                <p className="subtitle">Verified details provided by your supplier.</p>

                <div className="summary-box" style={{ textAlign: 'left', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  {[
                    { label: 'Medicine', value: supplierData.medicineName, bold: true },
                    { label: 'Quantity', value: supplierData.quantity },
                    { label: 'Duration', value: supplierData.months },
                    { label: 'When to Take', value: supplierData.whenToTake },
                  ].map(({ label, value, bold }) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{label}:</span>
                      <span style={{ color: 'white', fontWeight: bold ? 600 : 400, textAlign: 'right', maxWidth: '60%' }}>{value}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--error)', fontWeight: 500, fontSize: '0.9rem' }}>Side Effects Info:</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.4' }}>{supplierData.sideEffects}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Supplier Price:</span>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through', marginRight: '0.5rem', fontSize: '0.9rem' }}>₹{supplierData.mrpPrice} MRP</span>
                      <span style={{ color: 'var(--accent-light)', fontWeight: 700, fontSize: '1.1rem' }}>₹{supplierData.givenPrice}</span>
                    </div>
                  </div>
                </div>

                <button className="btn-primary" onClick={() => nextStep('PAYMENT')}>
                  Proceed to Payment <ArrowRight size={20} />
                </button>
              </motion.div>
            )}

            {/* ── PAYMENT ── */}
            {currentStep === 'PAYMENT' && (
              <motion.div key="payment" variants={variants} initial="initial" animate="enter" exit="exit">
                <button className="back-btn" onClick={() => prevStep('PRESCRIPTION_DETAILS')}>
                  <ArrowLeft size={18} /> Back
                </button>
                <h1>Checkout</h1>
                <p className="subtitle">Review your medicines and select a payment mode.</p>

                <div className="summary-box">
                  <div className="summary-row">
                    <span>Medicines Total (MRP)</span>
                    <span>₹{supplierData.mrpPrice.toFixed(2)}</span>
                  </div>
                  <div className="summary-row discount">
                    <span>Supplier Discount</span>
                    <span>-₹{(supplierData.mrpPrice - supplierData.givenPrice).toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Delivery Fee</span>
                    <span>₹49.00</span>
                  </div>
                  <div className="summary-row total">
                    <span>Total Amount</span>
                    <span>₹{(supplierData.givenPrice + 49).toFixed(2)}</span>
                  </div>
                </div>

                <h3 style={{ marginTop: '2rem', marginBottom: '1.2rem', fontSize: '1.15rem', color: 'white' }}>Payment Method</h3>
                <div className="payment-grid">
                  <div
                    className={`payment-card ${paymentMode === 'upi' ? 'active' : ''}`}
                    onClick={() => setPaymentMode('upi')}
                  >
                    <div className="payment-icon"><Smartphone size={24} /></div>
                    <div className="payment-info">
                      <span className="payment-title">UPI Apps</span>
                      <span className="payment-desc">Google Pay, PhonePe, Paytm</span>
                    </div>
                  </div>
                  <div
                    className={`payment-card ${paymentMode === 'card' ? 'active' : ''}`}
                    onClick={() => setPaymentMode('card')}
                  >
                    <div className="payment-icon"><CreditCard size={24} /></div>
                    <div className="payment-info">
                      <span className="payment-title">Credit / Debit Card</span>
                      <span className="payment-desc">Visa, Mastercard, Rupay</span>
                    </div>
                  </div>
                </div>

                <button className="btn-primary" onClick={() => nextStep('SUCCESS')}>
                  Pay ₹{(supplierData.givenPrice + 49).toFixed(2)} Now
                </button>
              </motion.div>
            )}

            {/* ── SUCCESS ── */}
            {currentStep === 'SUCCESS' && (
              <motion.div key="success" variants={variants} initial="initial" animate="enter" exit="exit">
                <div className="success-container">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
                    className="success-icon-wrapper"
                  >
                    <CheckCircle size={40} />
                  </motion.div>
                  <h1>Order Confirmed!</h1>
                  <p className="subtitle" style={{ marginBottom: '2.5rem' }}>
                    Your prescription is being processed.<br />
                    We'll notify you once it's out for delivery.
                  </p>

                  <div className="summary-box" style={{ textAlign: 'left' }}>
                    <div className="summary-row">
                      <span>Order ID</span>
                      <span style={{ color: 'white', fontWeight: 600 }}>#ORD-73921</span>
                    </div>
                    <div className="summary-row">
                      <span>Patient Name</span>
                      <span style={{ color: 'white', fontWeight: 600 }}>{details.name || authName || 'Patient'}</span>
                    </div>
                    <div className="summary-row">
                      <span>Payment Mode</span>
                      <span style={{ color: 'white', fontWeight: 600, textTransform: 'uppercase' }}>{paymentMode}</span>
                    </div>
                  </div>

                  <button
                    className="btn-secondary"
                    onClick={() => {
                      setCurrentStep('DASHBOARD');
                      setPrescription(null);
                      setDetails({ name: '', phone: '', address: '' });
                    }}
                    style={{ marginTop: '1rem' }}
                  >
                    Back to Dashboard
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </>
  );
};

export default App;
