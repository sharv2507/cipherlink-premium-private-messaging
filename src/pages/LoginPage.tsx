import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Shield, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { api } from '@/lib/api-client';
import { useAuthStore } from '@/lib/auth-store';
import { toast } from 'sonner';
export function LoginPage() {
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const login = useAuthStore(state => state.login);
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsLoading(true);
    try {
      const user = await api<any>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });
      login(user);
      toast.success(`Welcome back, ${user.name}`);
      navigate('/dashboard');
    } catch (error) {
      toast.error('Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-violet-600/10 blur-[100px] rounded-full" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-cyan-600/10 blur-[100px] rounded-full" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="bg-white/[0.03] border-white/10 backdrop-blur-2xl shadow-glass rounded-[2rem]">
          <CardHeader className="text-center pt-10">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-violet-600 flex items-center justify-center mb-6 shadow-glow">
              <Lock className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight text-white">Creator Access</CardTitle>
            <CardDescription className="text-slate-400 mt-2">
              Enter your credentials to manage your secure drops.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-10">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-300 text-xs font-bold uppercase tracking-wider">
                  Full Name / Identifier
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Satoshi Nakamoto"
                  className="bg-white/5 border-white/10 h-12 text-white placeholder:text-slate-600 focus:ring-violet-500"
                  required
                />
              </div>
              <Button 
                type="submit" 
                disabled={isLoading} 
                className="w-full h-12 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-glow transition-all active:scale-[0.98]"
              >
                {isLoading ? <Loader2 className="animate-spin" /> : 'Establish Connection'}
              </Button>
            </form>
            <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-center gap-2 text-slate-500 text-xs">
              <Shield className="w-3 h-3" />
              <span>End-to-End Encryption Protocol Active</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}