import React from 'react';
import QRCode from 'react-qr-code';
import { Copy, Check, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slug: string;
  recipientName: string;
}
export function ShareDialog({ open, onOpenChange, slug, recipientName }: ShareDialogProps) {
  const [copied, setCopied] = React.useState(false);
  const shareUrl = `${window.location.origin}/m/${slug}`;
  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        toast.success('Link copied to clipboard');
        setTimeout(() => setCopied(false), 2000);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch (err) {
      // Fallback for restricted environments
      const textArea = document.createElement("textarea");
      textArea.value = shareUrl;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        toast.success('Link copied (fallback)');
        setTimeout(() => setCopied(false), 2000);
      } catch (e) {
        toast.error('Could not copy link. Please copy manually.');
      }
      document.body.removeChild(textArea);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-slate-950 text-white border-white/10">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Share Secure Link</DialogTitle>
          <DialogDescription className="text-slate-400">
            Send this link to {recipientName}. Only they can unlock it.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center space-y-6 pt-4">
          <div className="p-4 bg-white rounded-2xl shadow-glow">
            <QRCode value={shareUrl} size={180} level="H" />
          </div>
          <div className="w-full space-y-2">
            <Label className="text-slate-400 text-xs uppercase font-bold tracking-wider">Access URL</Label>
            <div className="flex gap-2">
              <Input 
                value={shareUrl} 
                readOnly 
                className="bg-white/5 border-white/10 text-slate-200" 
              />
              <Button 
                variant={copied ? "default" : "secondary"}
                className={copied ? "bg-emerald-600" : ""}
                onClick={handleCopy}
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
        <div className="flex justify-end pt-4">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Dismiss
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}