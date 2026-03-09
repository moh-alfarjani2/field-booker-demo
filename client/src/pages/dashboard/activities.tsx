import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Notification } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import LayoutShell from "@/components/layout-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, CheckCircle2, Info, AlertTriangle, Calendar, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PaginationControls } from "@/components/PaginationControls";
import { useState } from "react";

export default function ActivitiesPage() {
    const queryClient = useQueryClient();
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 30;
    const { data: notifications, isLoading } = useQuery<Notification[]>({
        queryKey: ["/api/notifications"],
    });

    const readMutation = useMutation({
        mutationFn: async (id: number) => {
            await apiRequest("POST", `/api/notifications/${id}/read`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
        },
    });

    return (
        <LayoutShell>
            <div className="space-y-8 animate-in fade-in duration-500">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                            Activity History
                        </h1>
                        <p className="text-muted-foreground mt-1 text-sm font-medium italic">
                            A complete chronological record of all your bookings, payments, and system updates.
                        </p>
                    </div>
                    <Badge variant="outline" className="px-3 py-1 border-primary/20 bg-primary/5">
                        {notifications?.length || 0} Total Events
                    </Badge>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center p-20 space-y-4">
                        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                        <p className="text-xs text-muted-foreground font-medium italic animate-pulse">Loading your history...</p>
                    </div>
                ) : !notifications || notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed rounded-2xl bg-muted/5 border-muted-foreground/10 space-y-4">
                        <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center">
                            <Bell className="h-8 w-8 text-muted-foreground/40" />
                        </div>
                        <p className="text-muted-foreground font-medium italic">No activities recorded yet.</p>
                    </div>
                ) : (
                    <>
                        <div className="grid gap-4 max-w-4xl">
                            {(notifications || []).slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((n) => (
                                <div
                                    key={n.id}
                                    className={cn(
                                        "group relative p-6 rounded-2xl border transition-all duration-300 hover:shadow-lg hover:shadow-primary/5",
                                        n.isRead
                                            ? "bg-card/50 border-primary/5 hover:border-primary/20"
                                            : "bg-primary/5 border-primary/20 ring-1 ring-primary/10"
                                    )}
                                    onClick={() => !n.isRead && readMutation.mutate(n.id)}
                                >
                                    <div className="flex gap-5 items-start">
                                        <div className="mt-1">
                                            <NotificationIcon type={n.type} />
                                        </div>
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <p className={cn(
                                                    "text-lg font-bold tracking-tight",
                                                    !n.isRead ? "text-primary" : "text-foreground"
                                                )}>
                                                    {n.title}
                                                </p>
                                                <p className="text-xs text-muted-foreground/60 font-medium tabular-nums px-3 py-1 rounded-full bg-muted/50">
                                                    {n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}
                                                </p>
                                            </div>
                                            <p className="text-sm text-foreground/80 leading-relaxed font-medium">
                                                {n.message}
                                            </p>
                                        </div>
                                        {!n.isRead && (
                                            <div className="absolute top-6 right-6 w-2.5 h-2.5 bg-primary rounded-full shadow-sm shadow-primary ring-4 ring-primary/10" title="Unread" />
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <PaginationControls
                            currentPage={currentPage}
                            totalPages={Math.ceil((notifications?.length || 0) / itemsPerPage)}
                            onPageChange={(page) => {
                                setCurrentPage(page);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                        />
                    </>
                )}
            </div>
        </LayoutShell>
    );
}

function NotificationIcon({ type }: { type: Notification["type"] }) {
    switch (type) {
        case "booking":
            return (
                <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center transition-transform group-hover:scale-110">
                    <Calendar className="h-6 w-6 text-blue-500" />
                </div>
            );
        case "match":
            return (
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center transition-transform group-hover:scale-110">
                    <CheckCircle2 className="h-6 w-6 text-primary" />
                </div>
            );
        case "payment":
            return (
                <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center transition-transform group-hover:scale-110">
                    <Info className="h-6 w-6 text-emerald-500" />
                </div>
            );
        default:
            return (
                <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center transition-transform group-hover:scale-110">
                    <AlertTriangle className="h-6 w-6 text-amber-500" />
                </div>
            );
    }
}
