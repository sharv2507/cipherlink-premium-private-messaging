import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ShieldAlert, Loader2, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api-client';
export function MessageAccessPage() {
  const { slug } = useParams();
  const [step, setStep] = useState<'gate' | 'unauthorized' | 'pending' | 'granted'>('gate');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [secret, setSecret] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [logId, setLogId] = useState<string | null>(null);
  const [messageId, setMessageId] = useState<string | null>(null);
  const handleAttempt = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await api<any>(`/api/public/attempt/${slug}`, {
        method: 'POST',
        body: JSON.stringify({ firstName, lastName }),
      });
      if (res.status === 'granted') {
        setSecret(res.secret);
        setStep('granted');
      } else if (res.status === 'pending') {
        setLogId(res.logId);
        setMessageId(res.id);
        setStep('pending');
      } else {
        setStep('unauthorized');
        setTimeout(() => {
          window.location.href = res.redirectUrl || 'https://www.google.com';
        }, 1500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };
  // Poll for approval if pending
  useEffect(() => {
    if (step !== 'pending' || !logId || !messageId) return;
    const interval = setInterval(async () => {
      try {
        const res = await api<any>(`/api/public/poll/${messageId}/${logId}`);
        if (res.status === 'granted') {
          setSecret(res.secret);
          setStep('granted');
          clearInterval(interval);
        }
      } catch (e) { /* ignore */ }
    }, 2000);
    return () => clearInterval(interval);
  }, [step, logId, messageId]);
  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4">
      <AnimatePresence mode="wait">
        {step === 'gate' && (
          <motion.div
            key="gate"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="w-full max-w-md p-8 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-2xl"
          >
            <div className="flex flex-col items-center text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-violet-500/10 flex items-center justify-center mb-6 ring-1 ring-violet-500/30">
                <Lock className="w-8 h-8 text-violet-400" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Restricted Access</h1>
              <p className="text-slate-400">Verify your identity to unlock this message.</p>
            </div>
            <form onSubmit={handleAttempt} className="space-y-6">
              <div className="space-y-2">
                <Label className="text-slate-400">First Name</Label>
                <Input 
                  value={firstName} 
                  onChange={(e) => setFirstName(e.target.value)} 
                  className="bg-white/5 border-white/10 h-12 text-white" 
                  placeholder="Recipient's first name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-400">Last Name</Label>
                <Input 
                  value={lastName} 
                  onChange={(e) => setLastName(e.target.value)} 
                  className="bg-white/5 border-white/10 h-12 text-white" 
                  placeholder="Recipient's last name"
                  required
                />
              </div>
              <Button type="submit" disabled={isLoading} className="w-full h-12 bg-violet-600 hover:bg-violet-700 text-white font-semibold">
                {isLoading ? <Loader2 className="animate-spin" /> : 'Unlock Message'}
              </Button>
            </form>
          </motion.div>
        )}
        {step === 'unauthorized' && (
          <motion.div
            key="unauthorized"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black flex flex-col items-center justify-center text-center z-50 px-4"
          >
            <ShieldAlert className="w-20 h-20 text-red-500 mb-8 animate-pulse" />
            <h1 className="text-3xl md:text-5xl font-mono font-bold text-red-500 mb-4 tracking-tight">
              UNAUTHORIZED ACCESS
            </h1>
            <p className="text-red-400 font-mono text-lg">
              Oops. Unauthorized user redirecting to another dimension.
            </p>
          </motion.div>
        )}
        {step === 'pending' && (
          <motion.div
            key="pending"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md p-8 text-center"
          >
            <Loader2 className="w-16 h-16 text-violet-400 mx-auto animate-spin mb-8" />
            <h1 className="text-2xl font-bold text-white mb-4">Awaiting Approval</h1>
            <p className="text-slate-400">Your access request has been sent to the creator. Please wait for real-time verification.</p>
          </motion.div>
        )}
        {step === 'granted' && (
          <motion.div
            key="granted"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-2xl p-10 rounded-3xl bg-white/[0.03] border border-emerald-500/30 backdrop-blur-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4">
              <KeyRound className="text-emerald-500/20 w-32 h-32 -mr-10 -mt-10 rotate-12" />
            </div>
            <div className="relative z-10">
              <h1 className="text-sm font-bold text-emerald-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Decrypted Message
              </h1>
              <div className="prose prose-invert max-w-none">
                <p className="text-xl md:text-2xl text-slate-100 leading-relaxed font-medium">
                  {secret}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}