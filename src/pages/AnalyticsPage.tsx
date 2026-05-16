import React from 'react';
import { useParams, Link } from 'react-router-dom';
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
  Copy
} from 'lucide-react';
import { api } from '@/lib/api-client';
import type { MessageState, AccessLog } from '@/worker/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AppLayout } from '@/components/layout/AppLayout';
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
  const { data: message, isLoading } = useQuery<MessageState>({
    queryKey: ['message', id],
    queryFn: () => api<MessageState>(`/api/messages/${id}`),
    refetchInterval: 5000, // Refresh for real-time approvals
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
  if (isLoading) {
    return (
      <AppLayout container>
        <div className="space-y-8 animate-pulse">
          <div className="h-10 w-48 bg-muted rounded" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-32 bg-muted rounded-xl" />)}
          </div>
          <div className="h-64 bg-muted rounded-xl" />
        </div>
      </AppLayout>
    );
  }
  if (!message) return <div>Message not found</div>;
  const chartData = message.logs
    .slice()
    .reverse()
    .map(log => ({
      time: format(log.timestamp, 'HH:mm:ss'),
      status: log.status === 'success' ? 1 : 0,
      timestamp: log.timestamp
    }))
    .slice(-20);
  const pendingLogs = message.logs.filter(l => l.status === 'pending');
  const shareUrl = `${window.location.origin}/m/${message.slug}`;
  return (
    <AppLayout container>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild className="rounded-full">
              <Link to="/dashboard"><ArrowLeft className="w-5 h-5" /></Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Drop Analytics</h1>
              <p className="text-muted-foreground">Monitoring: {message.recipientFirstName} {message.recipientLastName}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => {
              navigator.clipboard.writeText(shareUrl);
              toast.success('Copied!');
            }}>
              <Copy className="w-4 h-4 mr-2" /> Copy Link
            </Button>
            <Button asChild className="bg-violet-600">
              <Link to={`/m/${message.slug}`} target="_blank">
                <ExternalLink className="w-4 h-4 mr-2" /> Preview
              </Link>
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-panel">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-violet-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Views</p>
                  <p className="text-3xl font-bold">{message.viewCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-panel">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Attempts</p>
                  <p className="text-3xl font-bold">{message.attemptCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-panel">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Status</p>
                  <p className="text-xl font-bold">{message.isActive ? 'Active' : 'Deactivated'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <Card className="glass-panel overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-violet-400" /> Access Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorStatus" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 1]} ticks={[0, 1]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10' }}
                  itemStyle={{ color: '#8b5cf6' }}
                />
                <Area type="monotone" dataKey="status" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorStatus)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan-400" /> Pending Approvals
              {pendingLogs.length > 0 && (
                <Badge className="bg-cyan-500 ml-2">{pendingLogs.length}</Badge>
              )}
            </h2>
            <div className="space-y-4">
              {pendingLogs.length === 0 ? (
                <div className="p-12 rounded-3xl border border-dashed border-white/10 text-center text-muted-foreground">
                  No pending requests at this moment.
                </div>
              ) : (
                pendingLogs.map(log => (
                  <motion.div 
                    layout
                    key={log.id} 
                    className="p-6 rounded-2xl bg-white/[0.03] border border-cyan-500/20 flex flex-col sm:flex-row justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-white mb-1">{log.providedName}</p>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground flex items-center gap-2">
                          <Globe className="w-3 h-3" /> {log.ip}
                        </p>
                        <p className="text-xs text-muted-foreground truncate max-w-[300px]">
                          {log.userAgent}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 items-center">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-red-400 hover:bg-red-500/10"
                        onClick={() => updateLogStatus.mutate({ logId: log.id, status: 'failed' })}
                      >
                        <X className="w-4 h-4 mr-1" /> Reject
                      </Button>
                      <Button 
                        size="sm" 
                        className="bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => updateLogStatus.mutate({ logId: log.id, status: 'success' })}
                      >
                        <Check className="w-4 h-4 mr-1" /> Approve
                      </Button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </section>
          <section className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <ShieldX className="w-5 h-5 text-violet-400" /> Audit Log
            </h2>
            <Card className="glass-panel border-white/5">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/5 text-muted-foreground">
                        <th className="px-4 py-3 font-medium">Recipient</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {message.logs.slice(0, 15).map(log => (
                        <tr key={log.id} className="border-b border-white/5 last:border-0">
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium">{log.providedName}</p>
                              <p className="text-[10px] text-muted-foreground">{log.ip}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge 
                              variant="outline" 
                              className={
                                log.status === 'success' ? 'border-emerald-500/50 text-emerald-500' :
                                log.status === 'failed' ? 'border-red-500/50 text-red-500' :
                                'border-cyan-500/50 text-cyan-500'
                              }
                            >
                              {log.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground text-xs">
                            {format(log.timestamp, 'MMM d, HH:mm')}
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
    </AppLayout>
  );
}