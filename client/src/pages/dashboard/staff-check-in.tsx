// Staff Check-in Page
import LayoutShell from "@/components/layout-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, ShieldCheck, Search, Loader2 } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import { PaginationControls } from "@/components/PaginationControls";

export default function StaffCheckIn() {
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 30;

    const { data: fields, isLoading: fieldsLoading } = useQuery<any[]>({
        queryKey: ["/api/staff/fields"],
    });

    const { data: bookings, isLoading: bookingsLoading } = useQuery<any[]>({
        queryKey: ["/api/bookings"], // Staff can see all bookings to find the one to check-in
    });

    const checkInMutation = useMutation({
        mutationFn: async (bookingId: number) => {
            const res = await apiRequest("POST", `/api/staff/check-in/${bookingId}`);
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
            toast({
                title: "Check-in Successful",
                description: "The player has been marked as present.",
            });
        },
        onError: (e: any) => {
            toast({
                title: "Check-in Failed",
                description: e.message,
                variant: "destructive",
            });
        }
    });

    const filteredBookings = bookings?.filter(b =>
        !b.isCheckedIn &&
        b.status === "confirmed" &&
        (b.id.toString().includes(searchTerm) || b.userId.toString().includes(searchTerm))
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    // Protective: Ensure currentPage is never out of bounds
    const totalPages = Math.ceil((filteredBookings?.length || 0) / itemsPerPage);
    const safeCurrentPage = Math.min(currentPage, Math.max(1, totalPages));

    if (fieldsLoading || bookingsLoading) {
        return (
            <LayoutShell>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </LayoutShell>
        );
    }

    return (
        <LayoutShell>
            <div className="space-y-8 animate-float-up">
                <header className="flex flex-col gap-2">
                    <h1 className="text-3xl font-display font-bold gold-text flex items-center gap-3">
                        <ShieldCheck className="h-8 w-8 text-primary" />
                        Field Staff Check-in
                    </h1>
                    <p className="text-muted-foreground">Verify player bookings and mark attendance.</p>
                </header>

                <div className="grid gap-6 md:grid-cols-4">
                    <Card className="md:col-span-1 glass-card">
                        <CardHeader>
                            <CardTitle className="text-sm">Assigned Fields</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {fields?.map(f => (
                                    <div key={f.id} className="text-sm font-medium p-2 rounded-md bg-primary/5 border border-primary/10">
                                        {f.name}
                                    </div>
                                ))}
                                {fields?.length === 0 && <p className="text-xs text-muted-foreground italic">No fields assigned</p>}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="md:col-span-3 glass-card">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Pending Check-ins</CardTitle>
                                    <CardDescription>Found {filteredBookings?.length || 0} matches ready for check-in</CardDescription>
                                </div>
                                <div className="relative w-64">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search Booking ID..."
                                        className="pl-9"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {(filteredBookings || []).slice((safeCurrentPage - 1) * itemsPerPage, safeCurrentPage * itemsPerPage).map(booking => (
                                    <div key={booking.id} className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-background/50 hover:bg-background transition-colors">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono font-bold text-primary">#{booking.id}</span>
                                                <span className="text-sm font-medium">Customer ID: {booking.userId}</span>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {format(new Date(booking.startTime), "PPP")} • {format(new Date(booking.startTime), "p")} - {format(new Date(booking.endTime), "p")}
                                            </p>
                                        </div>
                                        <Button
                                            size="sm"
                                            onClick={() => checkInMutation.mutate(booking.id)}
                                            disabled={checkInMutation.isPending}
                                            className="btn-glow"
                                        >
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                            Mark Present
                                        </Button>
                                    </div>
                                ))}

                                <PaginationControls
                                    currentPage={safeCurrentPage}
                                    totalPages={totalPages}
                                    onPageChange={(page) => {
                                        setCurrentPage(page);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                />

                                {filteredBookings?.length === 0 && (
                                    <div className="text-center py-12">
                                        <CheckCircle className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                                        <p className="text-muted-foreground italic">No pending bookings found matching your search</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </LayoutShell>
    );
}
