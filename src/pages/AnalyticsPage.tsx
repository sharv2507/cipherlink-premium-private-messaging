import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BarChart3,
  Users,
  Activity,
  ShieldCheck,
  ShieldX,
  Check,
  X,
  Globe,
  Clock,
  ExternalLink,
  Edit3,
  Share2,
  Trash2
} from 'lucide-react';
import { api } from '@/lib/api-client';
import type { MessageState } from '@shared/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AppLayout } from '@/components/layout/AppLayout';
import { ShareDialog } from '@/components/ShareDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from 'sonner';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { format } from 'date-fns';
export function AnalyticsPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [shareOpen, setShareOpen] = useState(false);
  const { data: message, isLoading } = useQuery<MessageState>({
    queryKey: ['message', id],
    queryFn: () => api<MessageState>(`/api/messages/${id}`),
    refetchInterval: 5000,
  });
  const updateLogStatus = useMutation({
    mutationFn: ({ logId, status }: { logId: string; status: 'success' | 'failed' }) =>
      api(`/api/messages/${id}/logs/${logId}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['message', id] });
      toast.success('Access request updated');
    },
  });
  const deleteMutation = useMutation({
    mutationFn: () => api(`/api/messages/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Secure drop terminated');
      navigate('/dashboard');
    },
    onError: () => {
      toast.error('Failed to terminate secure drop');
    }
  });
  if (isLoading) {
    return (
      <AppLayout container>
        <div className="space-y-8 animate-pulse">
          <div className="h-10 w-48 bg-white/5 rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-32 bg-white/5 rounded-2xl" />)}
          </div>
          <div className="h-80 bg-white/5 rounded-3xl" />
        </div>
      </AppLayout>
    );
  }
  if (!message) return (
    <AppLayout container>
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold text-white">Vault Entry Not Found</h1>
        <Button asChild variant="link" className="mt-4"><Link to="/dashboard">Return to Dashboard</Link></Button>
      </div>
    </AppLayout>
  );
  const chartData = (message.logs || [])
    .slice()
    .reverse()
    .map(log => ({
      time: format(log.timestamp, 'HH:mm:ss'),
      status: log.status === 'success' ? 1 : 0,
      timestamp: log.timestamp
    }))
    .slice(-20);
  const pendingLogs = (message.logs || []).filter(l => l.status === 'pending');
  return (
    <AppLayout container>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild className="rounded-full bg-white/5 hover:bg-white/10">
              <Link to="/dashboard"><ArrowLeft className="w-5 h-5" /></Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white">Live Intelligence</h1>
              <p className="text-slate-400">Target: {message.recipientFirstName} {message.recipientLastName}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10" onClick={() => setShareOpen(true)}>
              <Share2 className="w-4 h-4 mr-2" /> Share
            </Button>
            <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10" asChild>
              <Link to={`/messages/${message.id}/edit`}>
                <Edit3 className="w-4 h-4 mr-2" /> Edit Configuration
              </Link>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="border-red-500/20 bg-red-500/5 text-red-400 hover:bg-red-500/10 hover:text-red-300">
                  <Trash2 className="w-4 h-4 mr-2" /> Terminate Drop
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-slate-950 border-white/10 text-white">
                <AlertDialogHeader>
                  <AlertDialogTitle>Immediate Termination Protocol?</AlertDialogTitle>
                  <AlertDialogDescription className="text-slate-400">
                    Warning: This will permanently wipe all logs and secret data for this drop. This action cannot be reversed.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="bg-white/5 border-white/10 hover:bg-white/10 text-white">Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={() => deleteMutation.mutate()}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Execute Termination
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button asChild className="bg-violet-600 hover:bg-violet-700 shadow-glow">
              <Link to={`/m/${message.slug}`} target="_blank">
                <ExternalLink className="w-4 h-4 mr-2" /> Live Preview
              </Link>
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-white/[0.03] border-white/10 rounded-2xl overflow-hidden">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-violet-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Decryptions</p>
                  <p className="text-3xl font-bold text-white tabular-nums">{message.viewCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/[0.03] border-white/10 rounded-2xl overflow-hidden">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Infiltrations</p>
                  <p className="text-3xl font-bold text-white tabular-nums">{message.attemptCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/[0.03] border-white/10 rounded-2xl overflow-hidden">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Node Status</p>
                  <p className="text-xl font-bold text-emerald-400">{message.isActive ? 'OPERATIONAL' : 'OFFLINE'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <Card className="bg-white/[0.03] border-white/10 rounded-3xl overflow-hidden shadow-glass">
          <CardHeader className="border-b border-white/5 py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-white font-bold">
              <BarChart3 className="w-5 h-5 text-violet-400" /> Access Frequency (Last 20)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72 pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorStatus" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                <XAxis dataKey="time" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis stroke="#475569" fontSize={10} axisLine={false} tickLine={false} domain={[0, 1]} ticks={[0, 1]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#020617', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#8b5cf6' }}
                />
                <Area type="monotone" dataKey="status" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorStatus)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan-400" /> Verification Requests
              {pendingLogs.length > 0 && (
                <Badge className="bg-cyan-600 animate-pulse ml-2">{pendingLogs.length}</Badge>
              )}
            </h2>
            <div className="space-y-4">
              {pendingLogs.length === 0 ? (
                <div className="p-16 rounded-[2rem] border border-dashed border-white/5 bg-white/[0.01] text-center text-slate-500 italic">
                  No active intercept requests.
                </div>
              ) : (
                pendingLogs.map(log => (
                  <motion.div
                    layout
                    key={log.id}
                    className="p-6 rounded-2xl bg-white/[0.03] border border-cyan-500/20 flex flex-col sm:flex-row justify-between gap-4 shadow-glass"
                  >
                    <div>
                      <p className="font-bold text-white mb-1">{log.providedName}</p>
                      <div className="space-y-1">
                        <p className="text-[10px] text-slate-400 font-mono flex items-center gap-2">
                          <Globe className="w-3 h-3" /> {log.ip}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate max-w-[250px] font-mono">
                          {log.userAgent}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 items-center">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg h-10 px-4"
                        onClick={() => updateLogStatus.mutate({ logId: log.id, status: 'failed' })}
                      >
                        <X className="w-4 h-4 mr-1" /> Deny
                      </Button>
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg h-10 px-4"
                        onClick={() => updateLogStatus.mutate({ logId: log.id, status: 'success' })}
                      >
                        <Check className="w-4 h-4 mr-1" /> Authenticate
                      </Button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </section>
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <ShieldX className="w-5 h-5 text-violet-400" /> Operational Logs
            </h2>
            <Card className="bg-white/[0.02] border-white/5 rounded-2xl overflow-hidden">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-500 uppercase tracking-tighter">
                        <th className="px-6 py-4 font-bold">Infiltrator</th>
                        <th className="px-6 py-4 font-bold">Outcome</th>
                        <th className="px-6 py-4 font-bold text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(message.logs || []).slice(0, 15).map(log => (
                        <tr key={log.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.01] transition-colors">
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-bold text-slate-200">{log.providedName}</p>
                              <p className="text-[9px] text-slate-600 font-mono mt-0.5">{log.ip}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <Badge
                              variant="outline"
                              className={
                                log.status === 'success' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' :
                                log.status === 'failed' ? 'border-red-500/30 text-red-400 bg-red-500/5' :
                                'border-cyan-500/30 text-cyan-400 bg-cyan-500/5'
                              }
                            >
                              {log.status.toUpperCase()}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-slate-500 text-right font-mono">
                            {format(log.timestamp, 'HH:mm:ss')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        slug={message.slug}
        recipientName={`${message.recipientFirstName} ${message.recipientLastName}`}
      />
    </AppLayout>
  );
}