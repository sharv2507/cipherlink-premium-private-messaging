import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Shield, Lock, Info, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AppLayout } from '@/components/layout/AppLayout';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import QRCode from 'react-qr-code';
const formSchema = z.object({
  recipientFirstName: z.string().min(1, 'Required'),
  recipientLastName: z.string().min(1, 'Required'),
  secretContent: z.string().min(1, 'Secret is required'),
  decoyUrl: z.string().url('Invalid URL').default('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
  oneTimeView: z.boolean().default(false),
  manualApproval: z.boolean().default(false),
  accessLimit: z.coerce.number().min(0).default(0),
});
export function MessageFormPage() {
  const navigate = useNavigate();
  const [successData, setSuccessData] = useState<any>(null);
  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      oneTimeView: false,
      manualApproval: false,
      decoyUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      accessLimit: 0,
    }
  });
  const onSubmit = async (data: any) => {
    try {
      const result = await api<any>('/api/messages', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setSuccessData(result);
      toast.success('Drop created successfully!');
    } catch (err) {
      toast.error('Failed to create drop');
    }
  };
  const shareUrl = successData ? `${window.location.origin}/m/${successData.slug}` : '';
  return (
    <AppLayout container>
      <div className="max-w-2xl mx-auto space-y-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create Secure Drop</h1>
          <p className="text-muted-foreground">Configure your message and access parameters.</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Card className="bg-card/50 backdrop-blur-xl border-white/10">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="w-4 h-4 text-violet-400" /> Recipient Identity
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>First Name</Label>
                <Input {...register('recipientFirstName')} placeholder="e.g. John" className="bg-background/50" />
                {errors.recipientFirstName && <p className="text-xs text-destructive">{errors.recipientFirstName.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Last Name</Label>
                <Input {...register('recipientLastName')} placeholder="e.g. Doe" className="bg-background/50" />
                {errors.recipientLastName && <p className="text-xs text-destructive">{errors.recipientLastName.message}</p>}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 backdrop-blur-xl border-white/10">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lock className="w-4 h-4 text-violet-400" /> The Secret
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Message Content</Label>
                <Textarea {...register('secretContent')} placeholder="Enter your restricted message..." className="min-h-[120px] bg-background/50" />
                {errors.secretContent && <p className="text-xs text-destructive">{errors.secretContent.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Decoy URL (for intruders)</Label>
                <Input {...register('decoyUrl')} placeholder="https://..." className="bg-background/50" />
                <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <Info className="w-3 h-3" /> Where unauthorized users will be sent.
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 backdrop-blur-xl border-white/10">
            <CardHeader>
              <CardTitle className="text-lg">Access Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>One-Time View</Label>
                  <p className="text-xs text-muted-foreground">Destroy message immediately after first reveal.</p>
                </div>
                <Switch checked={watch('oneTimeView')} onCheckedChange={(val) => setValue('oneTimeView', val)} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Manual Approval</Label>
                  <p className="text-xs text-muted-foreground">You must manually approve each access attempt.</p>
                </div>
                <Switch checked={watch('manualApproval')} onCheckedChange={(val) => setValue('manualApproval', val)} />
              </div>
            </CardContent>
          </Card>
          <Button type="submit" size="lg" className="w-full bg-violet-600 hover:bg-violet-700">
            Generate Secure Link
          </Button>
        </form>
      </div>
      <Dialog open={!!successData} onOpenChange={() => navigate('/dashboard')}>
        <DialogContent className="sm:max-w-md bg-slate-950 text-white border-white/10">
          <DialogHeader className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            </div>
            <DialogTitle className="text-2xl font-bold">Secure Drop Deployed</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center space-y-6 pt-4">
            <div className="p-4 bg-white rounded-2xl shadow-2xl">
              <QRCode value={shareUrl} size={150} />
            </div>
            <div className="text-center px-4">
              <p className="text-sm text-slate-300">Share this link with your recipient. Only they can unlock it with their name.</p>
            </div>
            <div className="w-full space-y-2">
              <Label className="text-slate-400">Shareable URL</Label>
              <div className="flex gap-2">
                <Input value={shareUrl} readOnly className="bg-white/5 border-white/10" />
                <Button variant="secondary" onClick={() => {
                  navigator.clipboard.writeText(shareUrl);
                  toast.success('Copied!');
                }}>Copy</Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full">
              <Button variant="outline" onClick={() => navigate('/dashboard')}>Dashboard</Button>
              <Button className="bg-violet-600" onClick={() => navigate(`/messages/${successData.id}/analytics`)}>Live Stats</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}