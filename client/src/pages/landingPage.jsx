import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { Pill, Heart, Clock, TrendingUp, Sparkles, ArrowRight, Shield, Zap } from 'lucide-react';

export default function LandingPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const navigate = useNavigate();

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Helper: extracts token from various possible response shapes
  const extractToken = (data) => {
    return data.token || data.accessToken || data.jwt || data.data?.token || null;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password })
      });

      const data = await res.json();

      // FIX 1: was `res.error` (always undefined) — now correctly uses `!res.ok`
      if (!res.ok) {
        alert("Login failed: " + (data.message || "Invalid credentials"));
        return;
      }

      // FIX 2: safely extract token regardless of response shape
      const token = extractToken(data);
      if (!token) {
        console.error("No token found in response. Keys received:", Object.keys(data));
        alert("Login failed: Server did not return a token.");
        return;
      }

      // FIX 3: store raw token (no "Bearer " prefix) — prefix is added at request time
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(data.user ?? {}));

      console.log("Login successful:", data.user);
      navigate("/dashboard");
    } catch (error) {
      alert("Login failed: " + error.message);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await fetch("http://localhost:8080/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: credentialResponse.credential })
      });
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/dashboard");
      } else {
        alert("Google Login failed: " + (data.message || "Unknown error"));
      }
    } catch (err) {
      alert("An error occurred during Google Login: " + err.message);
    }
  };

    const handleSignupSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:8080/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        alert("Signup failed: " + (data.message || "Please try again"));
        return;
      }

      // Backend sends OTP first — hand off to /signup where OTP UI lives
      if (data.requiresVerification) {
        alert("We've sent a 6-digit OTP to " + data.email + ".\n\nCheck the Ethereal preview URL in your server terminal, then enter the code on the next page.");
        navigate("/signup?email=" + encodeURIComponent(data.email));
        return;
      }

      // Fallback: legacy flow where token comes back directly
      const token = extractToken(data);
      if (!token) {
        console.error("No token found in signup response. Keys received:", Object.keys(data));
        alert("Signup failed: Server did not return a token.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(data.user ?? {}));
      navigate("/health");
    } catch (error) {
      alert("Signup failed: " + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-x-hidden relative scroll-smooth">
      {/* Animated gradient orbs */}
      <div 
        className="absolute w-96 h-96 bg-gradient-to-br from-orange-500/20 to-rose-500/20 rounded-full blur-3xl"
        style={{
          top: '10%',
          left: '5%',
          transform: `translate(${mousePosition.x * 0.02}px, ${mousePosition.y * 0.02}px)`
        }}
      />
      <div 
        className="absolute w-96 h-96 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full blur-3xl"
        style={{
          bottom: '10%',
          right: '5%',
          transform: `translate(${-mousePosition.x * 0.02}px, ${-mousePosition.y * 0.02}px)`
        }}
      />
      <div 
        className="absolute w-96 h-96 bg-gradient-to-br from-amber-500/20 to-yellow-500/20 rounded-full blur-3xl"
        style={{
          top: '50%',
          left: '50%',
          transform: `translate(${mousePosition.x * 0.01}px, ${mousePosition.y * 0.01}px)`
        }}
      />

      {/* Header */}
      <nav className="relative z-10 px-6 py-6 flex justify-between items-center backdrop-blur-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-rose-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/50">
            <Pill className="w-6 h-6" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-rose-400 bg-clip-text text-transparent">
            MedRemind
          </span>
        </div>
        <div className="hidden md:flex items-center space-x-8">
          <a href="#features" className="text-slate-300 hover:text-white transition-colors">Features</a>
          <a href="#about" className="text-slate-300 hover:text-white transition-colors">About</a>
          <a href="#contact" className="text-slate-300 hover:text-white transition-colors">Contact</a>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12 grid lg:grid-cols-2 gap-12 items-center">
        
        {/* Left Side - Hero Content */}
        <div className="space-y-8">
          <div className="inline-flex items-center space-x-2 bg-slate-800/50 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-700">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            <span className="text-sm text-slate-300">MedRemind 2026</span>
          </div>

          <h1 className="text-6xl md:text-7xl font-bold leading-tight">
            Your Health,
            <br />
            <span className="bg-gradient-to-r from-orange-400 via-rose-400 to-pink-400 bg-clip-text text-transparent">
              Simplified
            </span>
          </h1>

          <p className="text-xl text-slate-400 leading-relaxed">
            Never miss a dose again. MedRemind combines intelligent medication tracking with AI-powered health assistance to keep you on track.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 pt-4">
            <div className="space-y-1">
              <div className="text-3xl font-bold text-orange-400">50%</div>
              <div className="text-sm text-slate-400">Adherence Rate</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-bold text-rose-400">125K</div>
              <div className="text-sm text-slate-400">Deaths/Year</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-bold text-cyan-400">24/7</div>
              <div className="text-sm text-slate-400">AI Support</div>
            </div>
          </div>

          {/* Feature Pills */}
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center space-x-2 bg-slate-800/50 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-700">
              <Clock className="w-4 h-4 text-orange-400" />
              <span className="text-sm">Smart Reminders</span>
            </div>
            <div className="flex items-center space-x-2 bg-slate-800/50 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-700">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span className="text-sm">Track Progress</span>
            </div>
            <div className="flex items-center space-x-2 bg-slate-800/50 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-700">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span className="text-sm">AI Assistant</span>
            </div>
          </div>
        </div>

        {/* Right Side - Auth Card */}
        <div className="lg:justify-self-end w-full max-w-md">
          <div className="bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-slate-800">
              <button
                onClick={() => {
                  setIsLogin(true);
                  setForm({ name: "", email: "", password: "" });
                }}
                className={`flex-1 px-6 py-4 text-sm font-medium transition-all ${
                  isLogin
                    ? 'bg-gradient-to-br from-slate-800 to-slate-900 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Log In
              </button>
              <button
                onClick={() => {
                  setIsLogin(false);
                  setForm({ name: "", email: "", password: "" });
                }}
                className={`flex-1 px-6 py-4 text-sm font-medium transition-all ${
                  !isLogin
                    ? 'bg-gradient-to-br from-slate-800 to-slate-900 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Form */}
            <form onSubmit={isLogin ? handleLoginSubmit : handleSignupSubmit} className="p-8 space-y-6">
              {!isLogin && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    required
                    className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-white"
                />
              </div>

              {isLogin && (
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="w-4 h-4 rounded border-slate-700 text-orange-500 focus:ring-orange-500/50" />
                    <span className="text-slate-400">Remember me</span>
                  </label>
                  <a href="#" className="text-orange-400 hover:text-orange-300 transition-colors">
                    Forgot password?
                  </a>
                </div>
              )}

              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-medium py-3 rounded-xl transition-all shadow-lg shadow-orange-500/50 hover:shadow-xl hover:shadow-orange-500/60 flex items-center justify-center space-x-2 group"
              >
                <span>{isLogin ? 'Log In' : 'Create Account'}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-800"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-slate-900 text-slate-400">Or continue with</span>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => alert("Google Login Failed")}
                  theme="filled_blue"
                  shape="pill"
                  text={isLogin ? "signin_with" : "signup_with"}
                  width="350"
                />
              </div>
            </form>
          </div>

          {/* Trust Badges */}
          <div className="mt-6 flex items-center justify-center space-x-6 text-slate-400 text-sm">
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4" />
              <span>Secure</span>
            </div>
            <div className="flex items-center space-x-2">
              <Heart className="w-4 h-4" />
              <span>HIPAA Compliant</span>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-slate-800/80">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 bg-slate-800/50 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-700 mb-4">
            <Zap className="w-4 h-4 text-orange-400" />
            <span className="text-sm text-slate-300">Intelligent Healthcare</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Everything you need to stay on top of your health
          </h2>
          <p className="text-slate-400 text-lg">
            Smart reminders, AI-driven insights, multi-lingual translation, and medical interactions tracking designed to keep you safe and healthy.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 hover:border-orange-500/50 transition-all">
            <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center mb-4 text-orange-400">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Smart Reminders</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Timely reminders across web push and real-time websockets ensure you never miss your pills or treatment schedule.
            </p>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 hover:border-cyan-500/50 transition-all">
            <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center mb-4 text-cyan-400">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Adherence & Analytics</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Track dosage streaks, visual adherence charts, and health logs to share with your healthcare providers.
            </p>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 hover:border-rose-500/50 transition-all">
            <div className="w-12 h-12 bg-rose-500/10 rounded-xl flex items-center justify-center mb-4 text-rose-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Multi-Agent AI Insights</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Get drug interaction checks, dosage advice, lab report analyses, and 24/7 personalized care navigation.
            </p>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-slate-800/80">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Empowering Patients with Intelligent Medical Coordination
            </h2>
            <p className="text-slate-400 leading-relaxed mb-4">
              MedRemind is built to tackle poor medication adherence and missed prescriptions—one of the leading causes of preventable health complications worldwide.
            </p>
            <p className="text-slate-400 leading-relaxed mb-6">
              Our platform connects calendar synchronization, lab report parsing, and multi-agent health intelligence into a seamless, accessible experience.
            </p>
            <div className="flex items-center space-x-6 text-sm text-slate-300">
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-emerald-400" />
                <span>Encrypted & Private</span>
              </div>
              <div className="flex items-center space-x-2">
                <Heart className="w-5 h-5 text-rose-400" />
                <span>Patient Centric</span>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-slate-900 to-slate-800/80 border border-slate-800 rounded-3xl p-8 shadow-xl">
            <h3 className="text-2xl font-bold mb-4 text-orange-400">Our Mission</h3>
            <p className="text-slate-300 leading-relaxed mb-6">
              To make medication adherence effortless, informed, and accessible to everyone regardless of language barriers or medical complexity.
            </p>
            <div className="border-t border-slate-700/60 pt-6 grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold text-white">99.8%</div>
                <div className="text-xs text-slate-400 mt-1">Notification Delivery</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white">&lt; 1s</div>
                <div className="text-xs text-slate-400 mt-1">Real-time WebSocket Sync</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-slate-800/80">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold">Get in Touch</h2>
          <p className="text-slate-400">
            Have questions, feedback, or need assistance? Reach out to our team.
          </p>
          <div className="inline-flex items-center space-x-3 bg-slate-900 border border-slate-800 px-6 py-3 rounded-full text-slate-300 hover:text-white hover:border-slate-700 transition-colors">
            <span>support@medremind.ai</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/80 py-8 text-center text-slate-500 text-sm">
        <p>© 2026 MedRemind. All rights reserved.</p>
      </footer>
    </div>
  );
}