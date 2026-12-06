import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useConfirmLotReceipt } from '@/features/seed-dispatch/api/use-confirm-lot-receipt';
import {
  getLotReceiptErrorMessage,
  OTP_RESEND_COOLDOWN_SECONDS,
  useSendLotReceiptOtp,
} from '@/features/seed-dispatch/api/use-send-lot-receipt-otp';
import type { SeedDispatchStop } from '@/features/seed-dispatch/types';

export type LotReceiptFarmerContact = {
  id: string;
  name: string;
  accountNumber: string;
  mobileNumber: string;
};

type LotReceiptDialogProps = {
  stop: SeedDispatchStop | null;
  farmer: LotReceiptFarmerContact;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function stopBagTotal(stop: SeedDispatchStop) {
  return stop.sizeLines.reduce((sum, line) => sum + line.bagQuantity, 0);
}

export function LotReceiptDialog({ stop, farmer, open, onOpenChange }: LotReceiptDialogProps) {
  const sendOtp = useSendLotReceiptOtp();
  const confirmReceipt = useConfirmLotReceipt();
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [maskedMobile, setMaskedMobile] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);

  const isSending = sendOtp.isPending;
  const isConfirming = confirmReceipt.isPending;

  useEffect(() => {
    if (open) return;
    setOtp('');
    setDevOtp(null);
    setOtpSent(false);
    setMaskedMobile('');
    setError(null);
    setCooldownRemaining(0);
    sendOtp.reset();
    confirmReceipt.reset();
  }, [open, sendOtp.reset, confirmReceipt.reset]);

  useEffect(() => {
    if (cooldownRemaining <= 0) return;
    const timer = window.setTimeout(() => {
      setCooldownRemaining((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownRemaining]);

  async function handleSendOtp() {
    if (!stop) return;
    setError(null);
    try {
      const result = await sendOtp.mutateAsync({ lotId: stop.id });
      setOtpSent(true);
      setMaskedMobile(result.maskedMobile);
      setDevOtp(result.devOtp ?? null);
      setCooldownRemaining(result.cooldownSeconds || OTP_RESEND_COOLDOWN_SECONDS);
      toast.success('OTP sent', {
        description: `Sent to ${result.maskedMobile}`,
      });
    } catch (err) {
      const message = getLotReceiptErrorMessage(err, 'Failed to send OTP');
      setError(message);
      toast.error('Failed to send OTP', { description: message });
    }
  }

  async function handleConfirm() {
    if (!stop) return;
    setError(null);
    try {
      await confirmReceipt.mutateAsync({
        lotId: stop.id,
        otp,
        farmerId: farmer.id,
      });
      toast.success('Lot received', {
        description: `${farmer.name} — ${stopBagTotal(stop)} bags`,
      });
      onOpenChange(false);
    } catch (err) {
      const message = getLotReceiptErrorMessage(err, 'Could not confirm receipt');
      setError(message);
      toast.error('Could not confirm receipt', { description: message });
    }
  }

  if (!stop) return null;

  const displayMobile = maskedMobile || farmer.mobileNumber;
  const canResend = otpSent && cooldownRemaining === 0 && !isSending;
  const bagTotal = stopBagTotal(stop);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Receive lot</DialogTitle>
          <DialogDescription>
            Confirm receipt with a one-time password sent to the farmer.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Farmer</dt>
              <dd className="font-medium">{farmer.name}</dd>
              <dd className="text-xs text-muted-foreground">Account #{farmer.accountNumber}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Mobile</dt>
              <dd className="font-medium tabular-nums">{displayMobile}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Variety</dt>
              <dd className="font-medium">{stop.contract.variety.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Seed bags</dt>
              <dd className="font-medium tabular-nums">{bagTotal}</dd>
            </div>
          </dl>

          {devOtp ? (
            <div className="rounded-md border border-dashed px-3 py-3">
              <p className="text-xs text-muted-foreground">Simulated OTP</p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-lg tracking-widest">{devOtp}</p>
                <Button type="button" variant="outline" size="sm" onClick={() => setOtp(devOtp)}>
                  Use this code
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                SMS is not sent yet — use this code to complete receipt.
              </p>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <Label htmlFor="lot-receipt-otp">OTP</Label>
            <Input
              id="lot-receipt-otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="6-digit code"
              value={otp}
              disabled={!otpSent || isConfirming}
              onChange={(event) => {
                const next = event.target.value.replace(/\D/g, '').slice(0, 6);
                setOtp(next);
              }}
            />
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSending || isConfirming}
          >
            Cancel
          </Button>
          {!otpSent ? (
            <Button type="button" onClick={() => void handleSendOtp()} disabled={isSending}>
              {isSending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Sending…
                </>
              ) : (
                'Send OTP'
              )}
            </Button>
          ) : (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleSendOtp()}
                disabled={!canResend}
              >
                {cooldownRemaining > 0
                  ? `Resend in ${cooldownRemaining}s`
                  : isSending
                    ? 'Sending…'
                    : 'Resend OTP'}
              </Button>
              <Button
                type="button"
                onClick={() => void handleConfirm()}
                disabled={otp.length !== 6 || isConfirming || isSending}
              >
                {isConfirming ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Confirming…
                  </>
                ) : (
                  'Confirm receipt'
                )}
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
