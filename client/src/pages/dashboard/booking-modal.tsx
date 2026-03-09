import { useState } from "react";
import { format, addDays, setHours, setMinutes, isSameDay } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Field, Booking } from "@shared/schema";
import { useCreateBooking } from "@/hooks/use-bookings";
import { Loader2, CheckCircle2, Clock, Calendar as CalendarIcon, CreditCard, Users, Trophy, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Promotion } from "@shared/schema";
import { DialogTitle, DialogDescription } from "@/components/ui/dialog";


interface BookingModalProps {
  field: Field;
  onClose: () => void;
}

export default function BookingModal({ field, onClose }: BookingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [isOpenToJoin, setIsOpenToJoin] = useState(false);
  const [maxPlayers, setMaxPlayers] = useState(10);
  const [paymentMethod, setPaymentMethod] = useState<"wallet" | "cash">("cash");
  const { user } = useAuth();
  const { toast } = useToast();
  const createBooking = useCreateBooking();
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<Promotion | null>(null);
  const [isValidatingPromo, setIsValidatingPromo] = useState(false);
  const { data: availability } = useQuery<Booking[]>({
    queryKey: [`/api/fields/${field.id}/availability`],
  });


  // Generate slots and check availability
  const generateSlots = () => {
    const slots = [];
    for (let i = 8; i < 22; i++) {
      const timeStr = `${i}:00`;
      const slotStart = setMinutes(setHours(date || new Date(), i), 0);
      const slotEnd = setMinutes(setHours(date || new Date(), i + 1), 0);

      const isPast = slotStart < new Date();
      const isBooked = availability?.some((b: Booking) =>
        b.status !== "cancelled" &&
        new Date(b.startTime) < slotEnd &&
        new Date(b.endTime) > slotStart
      );

      slots.push({ time: timeStr, isBooked, isPast });
    }
    return slots;
  };

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setIsValidatingPromo(true);
    try {
      const res = await fetch("/api/promotions/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoCode.trim() }),
      });
      if (!res.ok) throw new Error("Invalid or expired code");
      const promo = await res.json();
      setAppliedPromo(promo);
      toast({ title: "Success!", description: "Promotion applied successfully." });
    } catch (e: any) {
      setAppliedPromo(null);
      toast({ variant: "destructive", title: "Invalid code", description: e.message });
    } finally {
      setIsValidatingPromo(false);
    }
  };

  const calculateTotalPrice = () => {
    let price = Number(field.pricePerHour);
    if (appliedPromo) {
      if (appliedPromo.discountType === "percentage") {
        price = price * (1 - Number(appliedPromo.discountValue) / 100);
      } else {
        price = Math.max(0, price - Number(appliedPromo.discountValue));
      }
    }
    return price.toFixed(2);
  };

  const currentTotalPrice = calculateTotalPrice();

  const handleBook = () => {
    if (!date || !selectedSlot) return;

    const [hours] = selectedSlot.split(':').map(Number);
    const startDate = setMinutes(setHours(date, hours), 0);
    const endDate = setMinutes(setHours(date, hours + 1), 0);

    createBooking.mutate({
      fieldId: field.id,
      startTime: startDate.toISOString(),
      endTime: endDate.toISOString(),
      promoCode: appliedPromo?.code,
      paymentMethod,
      ...(isOpenToJoin ? { isOpenToJoin: true, maxPlayers } : {}),
    }, {
      onSuccess: () => setStep(3)
    });
  };

  return (
    <div className="flex flex-col md:flex-row flex-1 min-h-0">
      {/* Sidebar Summary */}
      <div className="w-full md:w-1/3 bg-muted/30 p-6 border-r flex flex-col justify-between">
        <div>
          <DialogTitle className="text-2xl font-display font-bold mb-2">{field.name}</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm mb-6">{field.location}</DialogDescription>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <CalendarIcon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Date</p>
                <p className="font-medium text-sm">{date ? format(date, "PPP") : "Select a date"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Time</p>
                <p className="font-medium text-sm">{selectedSlot || "Select a time"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <CreditCard className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Price</p>
                <p className="font-medium text-sm">${field.pricePerHour}/hour</p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="flex justify-between items-center mb-4">
            <span className="font-medium text-sm">Base Price</span>
            <span className="text-sm font-medium text-muted-foreground">${field.pricePerHour}</span>
          </div>
          {appliedPromo && (
            <div className="flex justify-between items-center mb-4 text-emerald-600">
              <span className="text-sm font-medium">Promo: {appliedPromo.code}</span>
              <span className="text-sm font-medium">
                -{appliedPromo.discountType === "percentage" ? `${appliedPromo.discountValue}%` : `$${appliedPromo.discountValue}`}
              </span>
            </div>
          )}
          <div className="flex justify-between items-center">
            <span className="font-bold">Total</span>
            <span className="text-xl font-bold text-primary">${currentTotalPrice}</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div>
              <h3 className="text-lg font-bold mb-4">Select Date & Time</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(date) => date < new Date()}
                  className="rounded-md border shadow-sm p-3 w-fit mx-auto md:mx-0"
                />

                <div className="space-y-3">
                  <p className="text-sm font-medium mb-2">Available Slots</p>
                  <div className="grid grid-cols-3 gap-2">
                    {generateSlots().map(({ time, isBooked, isPast }) => (
                      <Button
                        key={time}
                        variant={selectedSlot === time ? "default" : "outline"}
                        disabled={isBooked || isPast}
                        className={cn(
                          "w-full text-sm",
                          selectedSlot === time && "bg-primary text-primary-foreground",
                          (isBooked || isPast) && "opacity-50 cursor-not-allowed bg-muted"
                        )}
                        onClick={() => setSelectedSlot(time)}
                      >
                        {time}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button
                size="lg"
                onClick={() => setStep(2)}
                disabled={!date || !selectedSlot}
                className="w-full md:w-auto"
              >
                Continue to Payment
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300 h-full flex flex-col">
            <h3 className="text-lg font-bold">Review & Pay</h3>

            <div className="bg-secondary/50 p-6 rounded-xl space-y-4 border">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Field</span>
                <span className="font-medium">{field.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span className="font-medium">{date && format(date, "PPP")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Time</span>
                <span className="font-medium">{selectedSlot} - {parseInt(selectedSlot!.split(':')[0]) + 1}:00</span>
              </div>
              {appliedPromo && (
                <div className="flex justify-between text-emerald-600">
                  <span className="text-sm">Promotion ({appliedPromo.code})</span>
                  <span className="font-medium">
                    -{appliedPromo.discountType === "percentage" ? `${appliedPromo.discountValue}%` : `$${appliedPromo.discountValue}`}
                  </span>
                </div>
              )}
              <div className="border-t pt-4 flex justify-between items-center">
                <span className="font-bold">Total Due</span>
                <span className="text-2xl font-bold text-primary">${currentTotalPrice}</span>
              </div>
            </div>

            {/* Promo Code Input */}
            {!appliedPromo ? (
              <div className="flex gap-2">
                <Input
                  placeholder="Enter promo code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  className="uppercase font-mono"
                />
                <Button
                  variant="outline"
                  onClick={handleApplyPromo}
                  disabled={isValidatingPromo || !promoCode}
                >
                  {isValidatingPromo ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                <div className="flex items-center gap-2 text-emerald-600 font-medium">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Promo Applied: {appliedPromo.code}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setAppliedPromo(null);
                    setPromoCode("");
                  }}
                  className="h-8 text-xs text-muted-foreground hover:text-destructive"
                >
                  Remove
                </Button>
              </div>
            )}

            {/* Payment Method Selection */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold">Payment Method</h4>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cash")}
                  className={cn(
                    "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all",
                    paymentMethod === "cash"
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-muted bg-background hover:bg-muted/50"
                  )}
                >
                  <CreditCard className="h-6 w-6 mb-2" />
                  <span className="font-bold">Cash</span>
                  <span className="text-[10px] opacity-70 italic">Pay at the field</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("wallet")}
                  className={cn(
                    "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all",
                    paymentMethod === "wallet"
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-muted bg-background hover:bg-muted/50"
                  )}
                >
                  <Wallet className="h-6 w-6 mb-2" />
                  <span className="font-bold">Wallet</span>
                  <span className="text-[10px] opacity-70 italic">Prepaid balance</span>
                </button>
              </div>

              {paymentMethod === "wallet" && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg border border-primary/20">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 p-2 rounded-full text-primary">
                        <CreditCard className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Wallet Balance</p>
                        <p className="text-xs text-muted-foreground">Current available funds</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">${user?.walletBalance}</p>
                    </div>
                  </div>

                  {Number(user?.walletBalance) < Number(currentTotalPrice) && (
                    <p className="text-sm text-destructive font-medium bg-destructive/10 p-3 rounded-lg border border-destructive/20 text-center">
                      Insufficient balance. Please add funds to your wallet.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Open Matchmaking Toggle */}
            <div className="border rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-sm font-semibold">Open Matchmaking</p>
                    <p className="text-xs text-muted-foreground">Let others join & split the cost</p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isOpenToJoin}
                  onClick={() => setIsOpenToJoin(!isOpenToJoin)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isOpenToJoin ? "bg-primary" : "bg-muted"
                    }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform ${isOpenToJoin ? "translate-x-6" : "translate-x-1"
                      }`}
                  />
                </button>
              </div>

              {isOpenToJoin && (
                <div className="space-y-2 pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <label className="text-sm text-muted-foreground flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> Max Players
                    </label>
                    <span className="text-sm font-bold text-primary">{maxPlayers}</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={22}
                    value={maxPlayers}
                    onChange={(e) => setMaxPlayers(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <p className="text-xs text-emerald-600 font-medium">
                    Each player pays: ${(Number(field.pricePerHour) / maxPlayers).toFixed(2)}
                  </p>
                </div>
              )}
            </div>
            <div className="flex gap-3 pt-4 mt-auto">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Back</Button>
              <Button
                onClick={handleBook}
                disabled={createBooking.isPending || (paymentMethod === "wallet" && Number(user?.walletBalance) < Number(currentTotalPrice))}
                className="flex-1 shadow-lg shadow-primary/25"
              >
                {createBooking.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  paymentMethod === "cash" ? "Confirm Booking" : "Pay from Wallet"
                )}
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col items-center justify-center h-full text-center animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Booking Confirmed!</h2>
            <p className="text-muted-foreground mb-8 max-w-xs mx-auto">
              You're all set to play on {format(date!, "PPP")} at {selectedSlot}.
            </p>
            <Button onClick={onClose} className="min-w-[150px]">Done</Button>
          </div>
        )}
      </div>
    </div>
  );
}
