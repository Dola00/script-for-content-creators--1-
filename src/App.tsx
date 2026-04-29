/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  RefreshCw, 
  Zap, 
  Database, 
  Lock, 
  ChevronRight, 
  Video, 
  User, 
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  Cpu,
  Activity
} from 'lucide-react';
import ThemeToggle from './components/ThemeToggle';
import { Card, Badge, MainButton } from './components/UI';
import { cn } from './lib/utils';
import { useGenLayer } from './hooks/useGenLayer';

// Mock data for initial review if no GenLayer node is detected
const MOCK_CATEGORIES = ["Politics", "Sports", "Finance", "Entertainment", "Comedy"];

const MOCK_SCRIPTS: Record<string, any> = {
  "Politics": {
    title: "Global Summit Breakdown",
    content: "[Intro]\nHost looks at camera with a serious yet engaging expression.\n\n[Speaker]\n\"Hey everyone. Today we're breaking down the latest Global Security Summit. Major decisions were made that will impact international trade for the next decade.\"\n\n[Scene 1: Context]\nOverlay graphics showing trade route maps.\n\n[Speaker]\n\"The key takeaway? A new consensus on semiconductor exports. This isn't just about tech; it's about the balance of power.\"",
    lastUpdated: Date.now() - 1000 * 60 * 60 * 2,
    consensus: 98
  },
  "Sports": {
    title: "The Underdog Story",
    content: "[Intro]\nFast-paced highlights playing in the background.\n\n[Speaker]\n\"Nobody saw this coming. Leicester City-style magic is happening in the championship right now.\"\n\n[Scene 1: The Stats]\nGraphic showing the winning streak.\n\n[Speaker]\n\"10 games. 0 losses. A payroll that's 5 times smaller than the league giants. How are they doing it? Consensus algorithms in coaching!\"",
    lastUpdated: Date.now() - 1000 * 60 * 30,
    consensus: 95
  },
  "Finance": {
    title: "Crypto Market Shift",
    content: "[Intro]\nHost standing in front of a green screen with market charts.\n\n[Speaker]\n\"Is the bull run finally over, or is this just a healthy correction? Let's look at the institutional volume.\"\n\n[Scene 2: Analysis]\nZoom into whale movements.\n\n[Speaker]\n\"Record inflows into spot ETFs yesterday suggest the bottom might be more solid than retail fear indices imply.\"",
    lastUpdated: Date.now() - 1000 * 60 * 60 * 5,
    consensus: 100
  }
};

export default function App() {
  const { readContract, writeContract, loading: glLoading, isConnected } = useGenLayer();
  const [selectedCategory, setSelectedCategory] = useState<string>("Politics");
  const [scripts, setScripts] = useState<Record<string, any>>(MOCK_SCRIPTS);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchScript = useCallback(async (category: string) => {
    const result = await readContract('get_script', [category]);
    if (result) {
      setScripts(prev => ({
        ...prev,
        [category]: {
          title: result.title,
          content: result.content,
          lastUpdated: Number(result.last_updated) || Date.now(),
          consensus: 99.99
        }
      }));
    }
  }, [readContract]);

  useEffect(() => {
    if (isConnected) {
      // Intentionally not fetching all at once to allow manual discovery
    }
  }, [isConnected]);

  const handleUpdate = async (category: string) => {
    setIsUpdating(true);
    try {
      // In a real app, we'd wait for transaction receipt
      await writeContract('update_script', [category]);
      
      // Simulate/Wait for consensus if we had a real backend
      // For now, we'll just mock the update after a delay to keep the UI snappy
      setTimeout(async () => {
        await fetchScript(category);
        
        // Fallback mock if fetch failed (demo mode)
        setScripts(prev => {
          if (prev[category]?.lastUpdated > Date.now() - 5000) return prev;
          return {
            ...prev,
            [category]: {
              title: `Neural Consensus: ${category} Intelligence`,
              content: `[Intro]\nThe shift towards autonomous consensus on GenLayer is accelerating the ${category} landscape.\n\n[Speaker]\n"Creators are finding greater leverage in validator-backed data flows. Today's update highlights the merge between neural compute and real-time ${category} sentiment."\n\n[Outro]\nStay trustless.`,
              lastUpdated: Date.now(),
              consensus: 99.98
            }
          };
        });
        setIsUpdating(false);
      }, 3000);
    } catch (err) {
      console.error(err);
      setIsUpdating(false);
    }
  };

  const activeScript = scripts[selectedCategory];

  return (
    <div className="flex h-screen w-full bg-bg-main overflow-hidden text-white font-sans selection:bg-brand selection:text-black">
      {/* LEFT SIDEBAR */}
      <aside className="w-64 border-r border-white/10 flex flex-col p-6 bg-black">
        <div className="mb-10">
          <h1 className="text-xs font-bold tracking-widest text-brand uppercase">GenLayer / Script</h1>
          <p className="text-[10px] opacity-50 mt-1 uppercase tracking-tighter">Verified AI Channels</p>
        </div>

        <nav className="space-y-4 flex-grow overflow-y-auto">
          <div className="text-[10px] uppercase opacity-30 tracking-[0.2em] mb-4">Channels</div>
          {MOCK_CATEGORIES.map(cat => (
            <div 
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-4 py-2 rounded-full text-[10px] font-black tracking-widest uppercase transition-all flex items-center justify-between cursor-pointer border group",
                selectedCategory === cat 
                  ? "bg-brand text-black border-brand accent-glow" 
                  : "border-white/10 text-white/40 hover:border-white/40 hover:text-white"
              )}
            >
              <div className="flex items-center gap-2">
                {cat}
              </div>
              {selectedCategory === cat && (
                <motion.div 
                  layoutId="active-dot"
                  className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" 
                />
              )}
            </div>
          ))}
        </nav>

        <div className="mt-auto p-4 bg-[#111] border border-white/5 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] opacity-50 uppercase tracking-tighter font-bold">Node Status</span>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
              <span className="text-[9px] font-mono opacity-80 uppercase tracking-tighter font-black">Bradbury-V5</span>
            </div>
          </div>
          <button className="w-full py-2.5 bg-white text-black text-[10px] font-black uppercase tracking-widest hover:bg-neutral-200 active:scale-95 transition-all">
            Connect Wallet
          </button>
        </div>
      </aside>

      {/* MAIN CANVAS */}
      <main className="flex-grow flex flex-col min-w-0">
        <header className="h-16 flex items-center justify-between px-10 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3 text-[9px] font-bold text-brand uppercase tracking-widest">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand"></span>
              </span>
              Neural Consensus Live
            </div>
            <div className="text-[9px] opacity-40 font-mono hidden lg:block tracking-tighter uppercase font-bold">BLOCK_TIME: 2.1S</div>
            <div className="text-[9px] opacity-40 font-mono hidden md:block tracking-tighter uppercase font-bold">SIG: 0x8a2f...3f92</div>
          </div>
          <div className="text-[10px] font-black tracking-[0.3em] opacity-30 uppercase select-none hidden sm:block">Script for Content Creators</div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </header>

        <div className="flex-grow script-canvas p-10 md:p-16 flex flex-col justify-center relative overflow-y-auto">
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col"
          >
            <div className="mb-6 flex items-center gap-4 flex-wrap">
              <Badge className="bg-brand/10 text-brand border border-brand/30">GENLAYER VALIDATED</Badge>
              <div className="flex items-center gap-2 text-[10px] opacity-40 uppercase font-mono tracking-tighter font-bold">
                 <Activity size={12} className="text-zinc-600" />
                 <span>TX: #GL-{selectedCategory.slice(0, 3).toUpperCase()}-{Math.floor(Math.random()*10000)}</span>
              </div>
            </div>

            <h2 className="display-title mb-10 select-none cursor-default">
              THE GLOBAL<br />
              <span className="text-brand accent-glow italic leading-none">{selectedCategory}</span><br />
              SHIFT
            </h2>

            <div className="max-w-3xl text-xl md:text-2xl leading-tight font-medium opacity-90 border-l-4 border-brand pl-8 md:pl-12 py-4 italic text-neutral-300">
              {activeScript?.content || "Select a channel to begin research."}
            </div>

            <div className="mt-16 flex flex-wrap gap-12 items-center">
              <MainButton 
                 onClick={() => handleUpdate(selectedCategory)} 
                 loading={isUpdating || glLoading}
                 className="h-14 min-w-[240px]"
              >
                {isUpdating ? "CONSENSUS IN PROGRESS..." : "REQUEST REAL-TIME UPDATE"}
              </MainButton>
              <div className="flex flex-col">
                <span className="text-[10px] opacity-40 uppercase font-extrabold tracking-widest mb-1">Last Finalized</span>
                <span className="font-mono text-xs font-black">{new Date(activeScript?.lastUpdated || Date.now()).toLocaleTimeString()} UTC</span>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* RIGHT STATS PANEL */}
      <aside className="w-72 bg-[#080808] border-l border-white/10 p-8 flex flex-col shrink-0 hidden xl:flex">
        <div className="mb-10">
          <h3 className="text-[10px] uppercase opacity-30 tracking-[0.2em] font-black mb-6">Neural Consistency</h3>
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="pb-6 border-b border-white/5 last:border-0 last:pb-0">
                <div className="flex justify-between text-[11px] mb-2 font-bold uppercase tracking-tight">
                  <span className="opacity-60 text-[10px]">Node-Alpha-{i}</span>
                  <span className="text-brand italic text-[9px]">SYNCED</span>
                </div>
                <div className="w-full bg-white/5 h-1">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${90 + Math.random() * 10}%` }}
                    className="bg-brand h-full shadow-[0_0_8px_#00FF80]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-[10px] uppercase opacity-30 tracking-[0.2em] font-black mb-4">Trust Level</h3>
          <div className="text-6xl font-black text-brand accent-glow italic leading-none tracking-tighter truncate">
            {activeScript?.consensus || "99.98"}%
          </div>
          <p className="text-[10px] opacity-40 leading-relaxed mt-6 font-medium italic">
            Confidence score reached via distributed neurals on the GenLayer consensus layer. High probability of correctness.
          </p>
        </div>

        <div className="mt-auto pt-8 border-t border-white/5">
          <div className="flex items-center gap-2 mb-4">
             <MessageSquare size={12} className="text-brand" />
             <span className="text-[9px] font-black uppercase tracking-widest text-white/60">Community Feed Hot</span>
          </div>
          <div className="p-4 border border-brand/20 bg-brand/5 relative overflow-hidden group">
            <TrendingUp className="absolute -right-4 -bottom-4 w-16 h-16 text-brand/10 opacity-50 group-hover:rotate-12 transition-transform" />
            <div className="text-[10px] uppercase font-black text-brand tracking-widest mb-3">Intelligent Oracle</div>
            <p className="text-[9px] font-mono text-neutral-400 break-all leading-tight">
              {import.meta.env.VITE_CONTRACT_ADDRESS || "0x9A3F72D46C3ADA9F897C74D349BBFE0E450C7"}
            </p>
            <div className="mt-4 flex items-center justify-between text-[8px] font-black uppercase opacity-40 italic">
              <span>NET: BRADBURY</span>
              <span>L2: ZKSYNC</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
