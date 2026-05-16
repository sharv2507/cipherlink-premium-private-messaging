import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Shield, Lock, Info, CheckCircle2, ArrowLeft, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/lib/auth-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AppLayout } from '@/components/layout/AppLayout';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ShareDialog } from '@/components/ShareDialog';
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
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<any>(null);
  const { data: existingMessage, isLoading: isFetching } = useQuery({
    queryKey: ['message', id],
    queryFn: () => api<any>(`/api/messages/${id}`),
    enabled: isEdit,
  });
  const { register, handleSubmit, formState: { errors }, watch, setValue, reset } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      oneTimeView: false,
      manualApproval: false,
      decoyUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      accessLimit: 0,
    }
  });
  useEffect(() => {
    if (existingMessage) {
      reset({
        recipientFirstName: existingMessage.recipientFirstName,
        recipientLastName: existingMessage.recipientLastName,
        secretContent: existingMessage.secretContent,
        decoyUrl: existingMessage.decoyUrl,
        oneTimeView: existingMessage.oneTimeView,
        manualApproval: existingMessage.manualApproval,
        accessLimit: existingMessage.accessLimit,
      });
    }
  }, [existingMessage, reset]);
  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      const url = isEdit ? `/api/messages/${id}` : '/api/messages';
      const method = isEdit ? 'PUT' : 'POST';
      const result = await api<any>(url, {
        method,
        body: JSON.stringify(data),
      });
      if (isEdit) {
        toast.success('Drop updated successfully!');
        navigate(`/messages/${id}/analytics`);
      } else {
        setSuccessData(result);
        toast.success('Drop created successfully!');
      }
    } catch (err) {
      toast.error(isEdit ? 'Failed to update drop' : 'Failed to create drop');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  if (isEdit && isFetching) {
    return (
      <AppLayout container>
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <Loader2 className="w-10 h-10 animate-spin text-violet-500" />
          <p className="mt-4 text-muted-foreground">Loading message details...</p>
        </div>
      </AppLayout>
    );
  }
  return (
    <AppLayout container>
      <div className="max-w-2xl mx-auto space-y-10">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isEdit ? 'Edit Secure Drop' : 'Create Secure Drop'}
            </h1>
            <p className="text-muted-foreground">
              {isEdit ? 'Update message details and access parameters.' : 'Configure your message and access parameters.'}
            </p>
          </div>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Card className="bg-card/50 backdrop-blur-xl border-white/10">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-white">
                <Shield className="w-4 h-4 text-violet-400" /> Recipient Identity
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-300">First Name</Label>
                <Input {...register('recipientFirstName')} placeholder="e.g. John" className="bg-background/50" />
                {errors.recipientFirstName && <p className="text-xs text-destructive">{errors.recipientFirstName.message}</p>}
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Last Name</Label>
                <Input {...register('recipientLastName')} placeholder="e.g. Doe" className="bg-background/50" />
                {errors.recipientLastName && <p className="text-xs text-destructive">{errors.recipientLastName.message}</p>}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 backdrop-blur-xl border-white/10">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-white">
                <Lock className="w-4 h-4 text-violet-400" /> The Secret
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Message Content</Label>
                <Textarea {...register('secretContent')} placeholder="Enter your restricted message..." className="min-h-[120px] bg-background/50" />
                {errors.secretContent && <p className="text-xs text-destructive">{errors.secretContent.message}</p>}
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Decoy URL (for intruders)</Label>
                <Input {...register('decoyUrl')} placeholder="https://..." className="bg-background/50" />
                <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <Info className="w-3 h-3" /> Where unauthorized users will be sent.
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 backdrop-blur-xl border-white/10">
            <CardHeader>
              <CardTitle className="text-lg text-white">Access Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-slate-200">One-Time View</Label>
                  <p className="text-xs text-muted-foreground">Destroy message immediately after first reveal.</p>
                </div>
                <Switch checked={watch('oneTimeView')} onCheckedChange={(val) => setValue('oneTimeView', val)} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-slate-200">Manual Approval</Label>
                  <p className="text-xs text-muted-foreground">You must manually approve each access attempt.</p>
                </div>
                <Switch checked={watch('manualApproval')} onCheckedChange={(val) => setValue('manualApproval', val)} />
              </div>
              <div className="space-y-2 pt-2">
                <Label className="text-slate-200">Total Access Limit</Label>
                <Input type="number" {...register('accessLimit')} className="bg-background/50 w-full" />
                <p className="text-xs text-muted-foreground italic">Set to 0 for unlimited views until expiration.</p>
              </div>
            </CardContent>
          </Card>
          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full bg-violet-600 hover:bg-violet-700">
            {isSubmitting ? <Loader2 className="animate-spin" /> : isEdit ? 'Save Changes' : 'Generate Secure Link'}
          </Button>
        </form>
      </div>
      {successData && (
        <ShareDialog 
          open={!!successData} 
          onOpenChange={() => navigate('/dashboard')}
          slug={successData.slug}
          recipientName={`${successData.recipientFirstName} ${successData.recipientLastName}`}
        />
      )}
    </AppLayout>
  );
}