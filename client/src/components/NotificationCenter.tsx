import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Notification } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Bell, CheckCircle2, Info, AlertTriangle, Calendar } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

export default function NotificationCenter() {
    const queryClient = useQueryClient();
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

    const unreadCount = notifications?.filter((n) => !n.isRead).length || 0;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative group">
                    <Bell className="h-5 w-5 transition-transform group-hover:scale-110" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 h-4 w-4 bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center rounded-full animate-in zoom-in">
                            {unreadCount}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0 overflow-hidden rounded-xl border-primary/20 bg-background/95 backdrop-blur-md">
                <div className="p-4 border-b bg-primary/5 flex items-center justify-between">
                    <h3 className="font-bold text-sm">Notifications</h3>
                    {unreadCount > 0 && (
                        <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">
                            {unreadCount} New
                        </span>
                    )}
                </div>

                <ScrollArea className="h-[350px]">
                    {isLoading ? (
                        <div className="p-8 text-center text-xs text-muted-foreground italic">
                            Loading alerts...
                        </div>
                    ) : !notifications || notifications.length === 0 ? (
                        <div className="p-12 text-center space-y-2">
                            <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                                <Bell className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <p className="text-xs text-muted-foreground">All caught up!</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-border">
                            {notifications.slice(0, 10).map((n) => (
                                <div
                                    key={n.id}
                                    className={cn(
                                        "p-4 flex gap-3 transition-colors hover:bg-muted/50 cursor-pointer",
                                        !n.isRead && "bg-primary/5 border-l-2 border-primary"
                                    )}
                                    onClick={() => !n.isRead && readMutation.mutate(n.id)}
                                >
                                    <NotificationIcon type={n.type} />
                                    <div className="flex-1 space-y-1">
                                        <p className={cn("text-xs font-bold leading-none", !n.isRead && "text-primary")}>
                                            {n.title}
                                        </p>
                                        <p className="text-[11px] text-muted-foreground leading-snug line-clamp-2">
                                            {n.message}
                                        </p>
                                        <p className="text-[10px] text-muted-foreground/60 italic">
                                            {n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ""}
                                        </p>
                                    </div>
                                    {!n.isRead && <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1" />}
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>
                {notifications && notifications.length > 0 && (
                    <div className="p-2 border-t bg-muted/20">
                        <Link href="/dashboard/activities">
                            <Button variant="ghost" className="w-full text-xs h-8 text-muted-foreground hover:text-primary transition-colors">
                                View All Activities
                            </Button>
                        </Link>
                    </div>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function NotificationIcon({ type }: { type: Notification["type"] }) {
    switch (type) {
        case "booking":
            return <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center"><Calendar className="h-4 w-4 text-blue-600" /></div>;
        case "match":
            return <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center"><CheckCircle2 className="h-4 w-4 text-primary" /></div>;
        case "payment":
            return <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center"><Info className="h-4 w-4 text-green-600" /></div>;
        default:
            return <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center"><AlertTriangle className="h-4 w-4 text-amber-600" /></div>;
    }
}
