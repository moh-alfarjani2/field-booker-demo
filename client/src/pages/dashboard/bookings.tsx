import LayoutShell from "@/components/layout-shell";
import { useQuery } from "@tanstack/react-query";
import { Booking, Field } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Calendar, MapPin, XCircle } from "lucide-react";
import { format } from "date-fns";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PaginationControls } from "@/components/PaginationControls";

type BookingWithField = Booking & { field: Field };

export default function MyBookings() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 30;
    const { data: bookings, isLoading } = useQuery<BookingWithField[]>({
        queryKey: ["/api/bookings"]
    });

    const cancelMutation = useMutation({
        mutationFn: async (id: number) => {
            const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || "Failed to cancel booking");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
            queryClient.invalidateQueries({ queryKey: ["/api/user"] }); // Refresh wallet
            toast({ title: "Cancelled", description: "Booking cancelled and funds refunded." });
        },
        onError: (e: any) => {
            toast({ title: "Error", description: e.message, variant: "destructive" });
        }
    });

    const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);

    return (
        <LayoutShell>
            <ConfirmDialog
                open={confirmCancelId !== null}
                onOpenChange={(open) => !open && setConfirmCancelId(null)}
                title="Cancel Booking?"
                description="Are you sure you want to cancel this reservation? Refund will be processed based on the policy."
                confirmText="Cancel Reservation"
                variant="destructive"
                onConfirm={() => {
                    if (confirmCancelId) cancelMutation.mutate(confirmCancelId);
                    setConfirmCancelId(null);
                }}
                isLoading={cancelMutation.isPending}
            />
            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-display font-bold">My Bookings</h1>
                    <p className="text-muted-foreground">View and manage your upcoming pitch reservations.</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Upcoming & Past Reservations</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="flex justify-center py-12">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : (
                            <>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Pitch</TableHead>
                                            <TableHead>Location</TableHead>
                                            <TableHead>Date & Time</TableHead>
                                            <TableHead>Total Price</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {(bookings || []).slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((booking: BookingWithField) => (
                                            <TableRow key={booking.id}>
                                                <TableCell className="font-medium">{booking.field?.name || `Pitch #${booking.fieldId}`}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center text-sm text-muted-foreground">
                                                        <MapPin className="mr-1 h-3 w-3" /> {booking.field?.location || "Venue Location"}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col text-sm">
                                                        <span className="flex items-center">
                                                            <Calendar className="mr-1 h-3 w-3" />
                                                            {format(new Date(booking.startTime), "PP")}
                                                        </span>
                                                        <span className="text-muted-foreground">
                                                            {format(new Date(booking.startTime), "p")} - {format(new Date(booking.endTime), "p")}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>${booking.totalPrice}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Badge
                                                            variant={booking.status === "confirmed" ? "default" : "secondary"}
                                                            className={booking.status === "confirmed" ? "bg-emerald-500" : ""}
                                                        >
                                                            {booking.status}
                                                        </Badge>
                                                        {booking.status === "confirmed" && new Date(booking.startTime) > new Date() && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 text-xs text-muted-foreground hover:text-destructive"
                                                                onClick={() => setConfirmCancelId(booking.id)}
                                                                disabled={cancelMutation.isPending}
                                                            >
                                                                <XCircle className="mr-1 h-3.5 w-3.5" />
                                                                Cancel
                                                            </Button>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {bookings?.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                                                    You have no bookings yet. Find a pitch to get started!
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>

                                <PaginationControls
                                    currentPage={currentPage}
                                    totalPages={Math.ceil((bookings?.length || 0) / itemsPerPage)}
                                    onPageChange={(page) => {
                                        setCurrentPage(page);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                />
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </LayoutShell>
    );
}
