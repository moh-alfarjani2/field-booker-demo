import LayoutShell from "@/components/layout-shell";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import {
    MapPin, Clock, Users, Zap, Trophy, Loader2, CalendarDays, DollarSign, ShieldCheck, LogOut
} from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PaginationControls } from "@/components/PaginationControls";

interface OpenMatch {
    id: number;
    fieldId: number;
    userId: number;
    startTime: string;
    endTime: string;
    totalPrice: string;
    maxPlayers: number;
    joinedPlayersCount: number;
    field: { name: string; location: string; type: string; images?: string[] };
    user: { name: string };
    joinerIds: number[];
}

export default function Matches() {
    const { toast } = useToast();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 30;

    const { data: matches, isLoading } = useQuery<OpenMatch[]>({
        queryKey: ["/api/matches"],
        queryFn: async () => {
            const res = await fetch("/api/matches");
            if (!res.ok) throw new Error("Failed to load matches");
            return res.json();
        },
        refetchInterval: 30000, // auto-refresh every 30s
    });

    const joinMutation = useMutation({
        mutationFn: async (matchId: number) => {
            const res = await fetch(`/api/matches/${matchId}/join`, { method: "POST" });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || "Failed to join match");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
            queryClient.invalidateQueries({ queryKey: ["/api/user"] });
            toast({ title: "🎉 Joined!", description: "You've joined the match. Your share has been deducted from your wallet." });
        },
        onError: (e: any) => {
            toast({ title: "Could not join", description: e.message, variant: "destructive" });
        },
    });

    const leaveMutation = useMutation({
        mutationFn: async (matchId: number) => {
            const res = await fetch(`/api/matches/${matchId}/leave`, { method: "POST" });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || "Failed to leave match");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
            queryClient.invalidateQueries({ queryKey: ["/api/user"] });
            toast({ title: "Successfully Left", description: "You have left the match. Your share has been refunded to your wallet." });
        },
        onError: (e: any) => {
            toast({ title: "Could not leave", description: e.message, variant: "destructive" });
        },
    });

    const [confirmJoinId, setConfirmJoinId] = useState<number | null>(null);
    const [confirmLeaveId, setConfirmLeaveId] = useState<number | null>(null);

    return (
        <LayoutShell>
            <ConfirmDialog
                open={confirmJoinId !== null}
                onOpenChange={(open) => !open && setConfirmJoinId(null)}
                title="Join Match?"
                description="Your share of the pitch cost will be deducted from your wallet balance."
                confirmText="Join Now"
                onConfirm={() => {
                    if (confirmJoinId) joinMutation.mutate(confirmJoinId);
                    setConfirmJoinId(null);
                }}
                isLoading={joinMutation.isPending}
            />

            <ConfirmDialog
                open={confirmLeaveId !== null}
                onOpenChange={(open) => !open && setConfirmLeaveId(null)}
                title="Leave Match?"
                description="Are you sure you want to leave? Your share will be refunded as per the cancellation policy."
                confirmText="Leave Match"
                variant="destructive"
                onConfirm={() => {
                    if (confirmLeaveId) leaveMutation.mutate(confirmLeaveId);
                    setConfirmLeaveId(null);
                }}
                isLoading={leaveMutation.isPending}
            />
            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-xl text-primary">
                            <Trophy className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-display font-bold">Open Matches</h1>
                            <p className="text-muted-foreground">Find a game to join and split the cost with other players.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-lg mt-2 w-fit">
                        <ShieldCheck className="h-4 w-4 text-emerald-600" />
                        <span className="text-sm text-muted-foreground">
                            Costs are split equally. Leave any time before match start for a full refund.
                        </span>
                    </div>
                </div>

                {/* Match Grid */}
                {isLoading ? (
                    <div className="flex items-center justify-center h-64">
                        <Loader2 className="h-10 w-10 animate-spin text-primary/40" />
                    </div>
                ) : matches && matches.length > 0 ? (
                    <>
                        <motion.div
                            initial="hidden"
                            animate="show"
                            variants={{
                                hidden: { opacity: 0 },
                                show: {
                                    opacity: 1,
                                    transition: { staggerChildren: 0.1 }
                                }
                            }}
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                        >
                            {(matches || []).slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((match) => {
                                const spotsLeft = match.maxPlayers - match.joinedPlayersCount;
                                const costPerPlayer = (Number(match.totalPrice) / match.maxPlayers).toFixed(2);
                                const isHost = match.userId === user?.id;
                                const isJoined = match.joinerIds?.includes(user?.id || 0);
                                const isFull = spotsLeft <= 0;

                                return (
                                    <motion.div
                                        key={match.id}
                                        variants={{
                                            hidden: { opacity: 0, y: 20 },
                                            show: { opacity: 1, y: 0 }
                                        }}
                                    >
                                        <Card className="group overflow-hidden border hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 bg-card glass-card">
                                            {/* Field Image */}
                                            <div className="relative h-36 overflow-hidden bg-muted">
                                                {match.field.images?.[0] ? (
                                                    <img
                                                        src={match.field.images[0]}
                                                        alt={match.field.name}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                                                        <Trophy className="h-12 w-12 text-primary/40" />
                                                    </div>
                                                )}
                                                {/* Spots Badge */}
                                                <div className="absolute top-3 right-3">
                                                    <Badge
                                                        variant={isFull ? "destructive" : "default"}
                                                        className={isFull ? "" : "bg-emerald-500 shadow"}
                                                    >
                                                        {isFull ? "Full" : `${spotsLeft} spot${spotsLeft !== 1 ? "s" : ""} left`}
                                                    </Badge>
                                                </div>
                                                {/* Type Badge */}
                                                <div className="absolute top-3 left-3">
                                                    <Badge variant="secondary" className="backdrop-blur-sm bg-background/80">
                                                        {match.field.type}
                                                    </Badge>
                                                </div>
                                            </div>

                                            <CardContent className="p-5 space-y-4">
                                                {/* Field Info */}
                                                <div>
                                                    <h3 className="font-bold text-lg leading-tight">{match.field.name}</h3>
                                                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                                                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                                                        <span className="truncate">{match.field.location}</span>
                                                    </div>
                                                </div>

                                                {/* Match Details */}
                                                <div className="grid grid-cols-2 gap-2 text-sm">
                                                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
                                                        <CalendarDays className="h-3.5 w-3.5 text-primary shrink-0" />
                                                        <span className="truncate">{format(new Date(match.startTime), "MMM d")}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
                                                        <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                                                        <span>{format(new Date(match.startTime), "HH:mm")}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
                                                        <Users className="h-3.5 w-3.5 text-primary shrink-0" />
                                                        <span>{match.joinedPlayersCount}/{match.maxPlayers}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 p-2 bg-emerald-500/10 rounded-lg text-emerald-600">
                                                        <DollarSign className="h-3.5 w-3.5 shrink-0" />
                                                        <span className="font-bold">${costPerPlayer}</span>
                                                    </div>
                                                </div>

                                                {/* Host */}
                                                <div className="text-xs text-muted-foreground">
                                                    Hosted by <span className="font-medium text-foreground">{match.user.name}</span>
                                                </div>

                                                {/* Action Button */}
                                                {isJoined ? (
                                                    <Button
                                                        variant="outline"
                                                        className="w-full border-destructive/20 text-destructive hover:bg-destructive/10"
                                                        disabled={leaveMutation.isPending}
                                                        onClick={() => setConfirmLeaveId(match.id)}
                                                    >
                                                        {leaveMutation.isPending ? (
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                        ) : (
                                                            <LogOut className="mr-2 h-4 w-4" />
                                                        )}
                                                        Leave Match
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        className="w-full shadow shadow-primary/20 btn-glow"
                                                        disabled={isHost || isFull || joinMutation.isPending}
                                                        onClick={() => setConfirmJoinId(match.id)}
                                                    >
                                                        {joinMutation.isPending ? (
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                        ) : (
                                                            <Zap className="mr-2 h-4 w-4" />
                                                        )}
                                                        {isHost ? "You're hosting" : isFull ? "Match Full" : "Join Match"}
                                                    </Button>
                                                )}
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                );
                            })}
                        </motion.div>

                        <PaginationControls
                            currentPage={currentPage}
                            totalPages={Math.ceil((matches?.length || 0) / itemsPerPage)}
                            onPageChange={(page) => {
                                setCurrentPage(page);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                        />
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center h-80 text-center space-y-4">
                        <div className="p-6 bg-muted/50 rounded-full">
                            <Trophy className="h-12 w-12 text-muted-foreground/40" />
                        </div>
                        <div>
                            <p className="text-lg font-semibold text-foreground">No open matches yet</p>
                            <p className="text-muted-foreground text-sm mt-1">
                                Book a field and mark it as "Open to Join" to be the first host!
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </LayoutShell >
    );
}
