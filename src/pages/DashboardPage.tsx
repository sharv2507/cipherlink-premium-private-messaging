import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Share2, BarChart2, Edit3, ShieldAlert, Trash2 } from 'lucide-react';
import { api } from '@/lib/api-client';
import type { MessageState } from '@shared/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AppLayout } from '@/components/layout/AppLayout';
import { ShareDialog } from '@/components/ShareDialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuthStore } from '@/lib/auth-store';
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
export function DashboardPage() {
  const [shareConfig, setShareConfig] = useState<{ slug: string; name: string } | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);
  const { data: messages, isLoading } = useQuery<MessageState[]>({
    queryKey: ['messages'],
    queryFn: () => api<MessageState[]>('/api/messages'),
    enabled: !!user,
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/messages/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      toast.success('Secure drop terminated successfully');
    },
    onError: () => {
      toast.error('Failed to terminate secure drop');
    }
  });
  if (!user) return null;
  return (
    <AppLayout container>
      <div className="flex flex-col space-y-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-white">Digital Vault</h1>
            <p className="text-slate-400 mt-2">Welcome back, {user.name}. Secure messaging gateway is operational.</p>
          </div>
          <Button asChild size="lg" className="bg-violet-600 hover:bg-violet-700 shadow-glow rounded-xl">
            <Link to="/messages/new">
              <Plus className="mr-2 h-5 w-5" /> Create New Drop
            </Link>
          </Button>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => <div key={i} className="h-64 rounded-2xl bg-white/[0.03] border border-white/5 animate-pulse" />)}
          </div>
        ) : !messages || messages.length === 0 ? (
          <div className="text-center py-24 border-2 border-dashed border-white/10 rounded-[2rem] bg-white/[0.02]">
            <ShieldAlert className="w-16 h-16 text-slate-600 mx-auto mb-6" />
            <h2 className="text-2xl font-semibold text-white mb-2">No active drops found</h2>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">Create your first secure message and share it with specific recipients.</p>
            <Button variant="outline" asChild className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10">
              <Link to="/messages/new">Generate Link</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {messages.map((msg) => (
              <Card key={msg.id} className="bg-white/[0.03] backdrop-blur-xl border-white/10 hover:border-violet-500/50 transition-all group overflow-hidden rounded-[1.5rem]">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant={msg.isActive ? "default" : "secondary"} className={msg.isActive ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : ""}>
                      {msg.isActive ? 'Active Node' : 'Expired'}
                    </Badge>
                    <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <CardTitle className="text-xl text-white font-bold">
                    To: {msg.recipientFirstName} {msg.recipientLastName}
                  </CardTitle>
                  <CardDescription className="line-clamp-1 text-slate-400 text-sm mt-1">
                    {msg.secretContent}
                  </CardDescription>
                </CardHeader>
                <CardContent className="py-4 border-y border-white/5">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">Views</p>
                      <p className="text-2xl font-bold text-white tabular-nums">{msg.viewCount}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">Attempts</p>
                      <p className="text-2xl font-bold text-white tabular-nums">{msg.attemptCount}</p>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-3 bg-white/[0.01] flex items-center justify-between gap-2">
                  <TooltipProvider>
                    <div className="flex gap-1 w-full">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-10 hover:bg-white/5 rounded-lg" asChild>
                            <Link to={`/messages/${msg.id}/analytics`}>
                              <BarChart2 className="h-4 w-4 text-slate-400" />
                            </Link>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Analytics & Approvals</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-10 hover:bg-white/5 rounded-lg" asChild>
                            <Link to={`/messages/${msg.id}/edit`}>
                              <Edit3 className="h-4 w-4 text-slate-400" />
                            </Link>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Edit Configuration</TooltipContent>
                      </Tooltip>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-10 hover:bg-red-500/10 rounded-lg group/delete">
                            <Trash2 className="h-4 w-4 text-slate-400 group-hover/delete:text-red-400" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-slate-950 border-white/10 text-white">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Permanent Termination?</AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-400">
                              This action will permanently delete this secure drop, including all secrets and access logs. This link will immediately become invalid.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="bg-white/5 border-white/10 hover:bg-white/10 text-white">Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => deleteMutation.mutate(msg.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Terminate Drop
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      <Button
                        variant="secondary"
                        className="flex-1 h-10 bg-violet-600/10 text-violet-400 hover:bg-violet-600/20 border-violet-500/20 rounded-lg text-xs font-bold"
                        onClick={() => setShareConfig({ slug: msg.slug, name: `${msg.recipientFirstName} ${msg.recipientLastName}` })}
                      >
                        <Share2 className="h-3.5 w-3.5 mr-2" /> Share
                      </Button>
                    </div>
                  </TooltipProvider>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
      {shareConfig && (
        <ShareDialog
          open={!!shareConfig}
          onOpenChange={(open) => !open && setShareConfig(null)}
          slug={shareConfig.slug}
          recipientName={shareConfig.name}
        />
      )}
    </AppLayout>
  );
}