import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck, Gem, Trophy, Users, Sparkles, Lock, Zap, ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { WalletConnect } from '../components/common/WalletConnect.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import StarField from '../components/common/StarField.jsx';
import { AnimatedSection, AnimatedCard, StaggerContainer, StaggerItem } from '../components/common/AnimatedSection.jsx';

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  return (
    <div className="min-h-screen relative">
      {/* Animated Star Field Background - Fixed behind everything */}
      <div className="fixed inset-0 -z-10">
        <StarField />
      </div>

      {/* Background overlay */}
      <div className="fixed inset-0 pointer-events-none -z-10" />

      {/* Nav */}
      <header className="relative z-20 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
            className="h-10 w-10 rounded-xl bg-gradient-to-br from-neon-violet to-neon-cyan grid place-items-center font-bold text-lg cursor-pointer"
          >
            SM
          </motion.div>
          <div>
            <p className="font-semibold text-lg tracking-tight">Shadow Mines</p>
            <p className="text-[10px] text-slate-500 tracking-wider uppercase">Privacy-first</p>
          </div>
        </motion.div>

        <nav className="hidden md:flex items-center gap-8 text-sm text-slate-300">
          {[
            { label: 'Features', id: 'features' },
            { label: 'How it works', id: 'how' },
            { label: 'Fairness', id: 'fairness' },
            { label: 'Progression', id: 'progression' }
          ].map((item, i) => (
            <motion.a
              key={item.id}
              href={`#${item.id}`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              whileHover={{ y: -2, color: '#fff' }}
              className="hover:text-white transition-colors cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                const element = document.getElementById(item.id);
                if (element) {
                  const headerOffset = 80;
                  const elementPosition = element.getBoundingClientRect().top;
                  const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                  window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
                }
              }}
            >
              {item.label}
            </motion.a>
          ))}
        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-8 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Badge tone="violet" className="mb-6 text-sm px-4 py-2">
              <Sparkles size={14} /> Privacy-first · Provably fair
            </Badge>
          </motion.div>

          <h1 className="hero-text">
            Strategy, <span className="gradient-text">not chance.</span>
          </h1>

          <motion.p 
            className="section-subtitle mt-6 max-w-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            A tile-based risk game where skill, patience, and timing decide the outcome.
            Uncover gems, dodge bombs, cash out when your edge peaks. On-chain stakes,
            zero noise.
          </motion.p>

          <motion.div 
            className="mt-10 flex flex-wrap items-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <WalletConnect className="px-8 py-3 text-base" />
            <motion.a 
              href="#how"
              whileHover={{ scale: 1.05, x: 5 }}
              className="btn-ghost px-6 py-3 text-base"
            >
              See how it works <ArrowRight size={18} />
            </motion.a>
          </motion.div>

          <motion.div 
            className="mt-10 grid grid-cols-3 gap-6 max-w-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="text-center">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Provably</p>
              <p className="text-xl font-semibold gradient-text">Fair</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Wallet</p>
              <p className="text-xl font-semibold gradient-text">Native</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-slate-500 uppercase tracking-wider">No</p>
              <p className="text-xl font-semibold gradient-text">Casino UI</p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="relative"
        >
          <BoardPreview />
        </motion.div>
      </section>

      {/* Features */}
      <AnimatedSection id="features" className="section-padding">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="section-title">Built for players, not the house.</h2>
          <p className="section-subtitle mt-3 max-w-2xl mx-auto">
            A modern, dashboard-grade experience focused on strategy, fairness, and progression.
          </p>
        </motion.div>

        <StaggerContainer staggerDelay={0.15} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StaggerItem>
            <Feature 
              icon={ShieldCheck} 
              title="Provably fair"  
              text="Server seed committed before each round. Verify the board after every game." 
              delay={0}
            />
          </StaggerItem>
          <StaggerItem>
            <Feature 
              icon={Lock} 
              title="Wallet-native"  
              text="Sign in with a wallet message. Stakes settle via on-chain smart contract." 
              delay={0.1}
            />
          </StaggerItem>
          <StaggerItem>
            <Feature 
              icon={Trophy} 
              title="Progression"    
              text="Earn XP, level up from Rookie to Legend, complete missions & achievements." 
              delay={0.2}
            />
          </StaggerItem>
          <StaggerItem>
            <Feature 
              icon={Users} 
              title="Referrals"      
              text="Invite friends to earn credits. Track your community impact." 
              delay={0.3}
            />
          </StaggerItem>
        </StaggerContainer>
      </AnimatedSection>

      {/* How it works */}
      <AnimatedSection id="how" className="section-padding bg-white/[0.02]">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="section-title">How it works</h2>
        </motion.div>

        <div className="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {[
            { n: 1, title: 'Connect',    text: 'Connect your wallet — no email, no password.' },
            { n: 2, title: 'Choose',     text: 'Practice mode for skill-building or Stake mode for real plays.' },
            { n: 3, title: 'Uncover',    text: 'Reveal tiles. Each gem multiplies your potential reward.' },
            { n: 4, title: 'Cash out',   text: 'Stop anytime to lock in. Hit a bomb and the round ends.' },
          ].map((step, i) => (
            <AnimatedCard key={step.n} delay={i * 0.1} className="panel p-6 text-center">
              <motion.div 
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="mx-auto h-12 w-12 rounded-xl bg-gradient-to-br from-neon-violet to-neon-cyan grid place-items-center text-lg font-bold mb-4"
              >
                {step.n}
              </motion.div>
              <p className="font-semibold text-lg">{step.title}</p>
              <p className="text-sm text-slate-400 mt-2">{step.text}</p>
            </AnimatedCard>
          ))}
        </div>
      </AnimatedSection>

      {/* Fairness */}
      <AnimatedSection id="fairness" className="section-padding">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <Badge tone="cyan" className="mb-4 text-sm px-3 py-1.5">
              <ShieldCheck size={14} /> Provable fairness
            </Badge>
            <h2 className="section-title">Verify every round.</h2>
            <p className="section-subtitle mt-4">
              Before each round we commit a SHA-256 hash of the server seed. After the round we reveal the seed so
              you can re-derive the board from your client seed and the nonce.
            </p>
            <ol className="mt-8 space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-neon-cyan/20 text-neon-cyan text-xs flex items-center justify-center">1</span>
                <span className="font-mono text-neon-cyan">serverSeedHash</span> committed at start
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-neon-cyan/20 text-neon-cyan text-xs flex items-center justify-center">2</span>
                <span className="font-mono text-neon-cyan">clientSeed</span> provided by you
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-neon-cyan/20 text-neon-cyan text-xs flex items-center justify-center">3</span>
                Board derived via <span className="font-mono">HMAC-SHA256</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-neon-cyan/20 text-neon-cyan text-xs flex items-center justify-center">4</span>
                Seed revealed at round end
              </li>
            </ol>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="panel p-6 font-mono text-xs text-slate-300 overflow-hidden"
          >
            <p className="text-slate-500 mb-3"># verify.js</p>
            <pre className="whitespace-pre-wrap leading-relaxed">
{`const expectedHash = sha256(serverSeed);
const expectedBombs = deriveBombs(
  serverSeed, clientSeed, nonce, bombCount
);
assert(expectedHash === serverSeedHash);
assert(equal(expectedBombs, actualBombs));`}
            </pre>
          </motion.div>
        </div>
      </AnimatedSection>

      {/* Progression */}
      <AnimatedSection id="progression" className="section-padding bg-white/[0.02]">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="section-title">10 levels. One legend.</h2>
        </motion.div>

        <StaggerContainer staggerDelay={0.08} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {[
            ['Rookie Explorer','🧭'], ['Gem Seeker','💎'], ['Treasure Hunter','🗝️'],
            ['Mine Navigator','🧱'], ['Bomb Survivor','🛡️'], ['Crystal Raider','🔮'],
            ['Risk Strategist','♟️'], ['Shadow Walker','👤'], ['Vault Master','🏛️'], ['Gem Legend','👑']
          ].map(([name, icon], i) => (
            <StaggerItem key={i}>
              <motion.div 
                whileHover={{ scale: 1.05, y: -5 }}
                className="panel p-5 text-center card-animate"
              >
                <motion.div 
                  animate={{ y: [0, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 2, delay: i * 0.1 }}
                  className="text-3xl mb-2"
                >
                  {icon}
                </motion.div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Level {i + 1}</p>
                <p className="text-sm font-medium mt-1">{name}</p>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </AnimatedSection>

      {/* CTA */}
      <AnimatedSection className="section-padding">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="panel p-12 md:p-16 text-center"
        >
          <h3 className="section-title">Ready to play smart?</h3>
          <p className="section-subtitle mt-3">
            Get 100 starter credits on signup. No deposit required to practice.
          </p>
          <motion.div 
            className="mt-8 flex justify-center"
            whileHover={{ scale: 1.02 }}
          >
            <WalletConnect className="px-10 py-4 text-lg" />
          </motion.div>
        </motion.div>
      </AnimatedSection>

      <footer className="relative z-10 border-t border-white/5 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6 text-sm text-slate-500 flex flex-wrap justify-between gap-2">
          <p>© Shadow Mines — Privacy-first Web3 strategy.</p>
          <p>Built with React, Solidity, MongoDB and Socket.io.</p>
        </div>
      </footer>
    </div>
  );
}

function Feature({ icon: Icon, title, text, delay = 0 }) {
  return (
    <AnimatedCard delay={delay} className="panel p-6 h-full">
      <motion.div 
        whileHover={{ scale: 1.1, rotate: 5 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        className="h-12 w-12 rounded-xl bg-gradient-to-br from-neon-cyan/20 to-neon-violet/20 border border-white/10 grid place-items-center mb-4 cursor-pointer"
      >
        <Icon className="text-neon-cyan" size={22} />
      </motion.div>
      <p className="font-semibold text-lg">{title}</p>
      <p className="text-sm text-slate-400 mt-2">{text}</p>
    </AnimatedCard>
  );
}

function BoardPreview() {
  const states = ['g','g','h','b', 'g','h','h','h', 'h','g','h','h', 'b','h','g','h'];
  
  return (
    <motion.div 
      className="panel p-6 relative overflow-hidden"
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full blur-3xl bg-neon-violet/30" />
      <div className="absolute -bottom-20 -left-20 w-56 h-56 rounded-full blur-3xl bg-neon-cyan/20" />
      
      <div className="relative">
        <div className="flex items-center justify-between mb-5">
          <Badge tone="cyan" className="text-sm px-3 py-1">
            <Zap size={12} /> Live demo
          </Badge>
          <p className="text-xs text-slate-500 font-mono">multiplier 2.84×</p>
        </div>
        
        <div className="grid grid-cols-4 gap-3 sm:gap-4 max-w-[380px] mx-auto">
          {states.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.03 * i, type: 'spring', stiffness: 300 }}
              whileHover={{ scale: 1.1 }}
              className={`aspect-square rounded-xl grid place-items-center border ${
                s === 'g' ? 'bg-neon-mint/15 border-neon-mint/40 shadow-[0_0_20px_rgba(52,211,153,0.3)]'
                : s === 'b' ? 'bg-rose-500/15 border-rose-500/40 shadow-[0_0_20px_rgba(239,68,68,0.3)]'
                : 'bg-white/[0.04] border-white/10'
              }`}
            >
              {s === 'g' ? <Gem size={20} className="text-neon-mint" /> :
               s === 'b' ? <span className="text-rose-400 text-lg">●</span> :
               <span className="text-[10px] text-slate-500 font-mono">{String(i+1).padStart(2,'0')}</span>}
            </motion.div>
          ))}
        </div>
        
        <div className="mt-6 grid grid-cols-3 gap-4">
          <Mini label="Gems"  value="6" />
          <Mini label="Bombs" value="2" />
          <Mini label="Reward" value="284 CR" />
        </div>
      </div>
    </motion.div>
  );
}

function Mini({ label, value }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      className="panel py-3 text-center cursor-pointer"
    >
      <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
      <p className="font-mono text-base gradient-text">{value}</p>
    </motion.div>
  );
}
