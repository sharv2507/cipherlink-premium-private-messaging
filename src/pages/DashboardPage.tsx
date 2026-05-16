import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Copy, ExternalLink, BarChart2, MoreHorizontal } from 'lucide-react';
import { api } from '@/lib/api-client';
import type { MessageConfig } from '@shared/types';
import type { MessageState } from '@/worker/entities';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AppLayout } from '@/components/layout/AppLayout';
import { toast } from 'sonner';
export function DashboardPage() {
  const { data: messages, isLoading } = useQuery<MessageState[]>({
    queryKey: ['messages'],
    queryFn: () => api<MessageState[]>('/api/messages'),
  });
  const copyLink = (slug: string) => {
    const url = `${window.location.origin}/m/${slug}`;
    navigator.clipboard.writeText(url);
    toast.success('Link copied to clipboard');
  };
  return (
    <AppLayout container>
      <div className="flex flex-col space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Active Drops</h1>
            <p className="text-muted-foreground">Manage your secure messages and track access attempts.</p>
          </div>
          <Button asChild className="bg-violet-600 hover:bg-violet-700">
            <Link to="/messages/new">
              <Plus className="mr-2 h-4 w-4" /> Create Drop
            </Link>
          </Button>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-48 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : messages?.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed rounded-3xl bg-muted/30">
            <p className="text-muted-foreground mb-4">No drops created yet.</p>
            <Button variant="outline" asChild>
              <Link to="/messages/new">Create your first secret</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {messages?.map((msg) => (
              <Card key={msg.id} className="bg-card/50 backdrop-blur-xl border-white/10 hover:border-violet-500/50 transition-all group overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <Badge variant={msg.isActive ? "default" : "secondary"} className={msg.isActive ? "bg-emerald-500/10 text-emerald-500" : ""}>
                      {msg.isActive ? 'Live' : 'Expired'}
                    </Badge>
                    {msg.logs?.filter(l => l.status === 'pending').length > 0 && (
                      <Badge className="bg-amber-500/20 text-amber-500 animate-pulse">Action Required</Badge>
                    )}
                    <div className="text-xs text-muted-foreground">{new Date(msg.createdAt).toLocaleDateString()}</div>
                  </div>
                  <CardTitle className="mt-2 text-lg">To: {msg.recipientFirstName} {msg.recipientLastName}</CardTitle>
                  <CardDescription className="line-clamp-1">{msg.secretContent}</CardDescription>
                </CardHeader>
                <CardContent className="pb-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex flex-col">
                      <span className="text-muted-foreground text-xs uppercase font-semibold">Views</span>
                      <span className="text-xl font-bold">{msg.viewCount}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-muted-foreground text-xs uppercase font-semibold">Attempts</span>
                      <span className="text-xl font-bold">{msg.attemptCount}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="gap-2 pt-3 border-t border-white/5">
                  <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => copyLink(msg.slug)}>
                    <Copy className="h-3 w-3 mr-1" /> Link
                  </Button>
                  <Button variant="secondary" size="sm" className="flex-1 text-xs" asChild>
                    <Link to={`/messages/${msg.id}/analytics`}>
                      <BarChart2 className="h-3 w-3 mr-1" /> Stats
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}