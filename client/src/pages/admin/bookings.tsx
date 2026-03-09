import LayoutShell from "@/components/layout-shell";
import { useQuery } from "@tanstack/react-query";
import { Booking, Field, User } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Calendar } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { PaginationControls } from "@/components/PaginationControls";

type BookingWithDetails = Booking & { field: Field; user: User };

export default function AdminBookings() {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 30;
    const { data: bookings, isLoading } = useQuery<BookingWithDetails[]>({
        queryKey: ["/api/bookings"]
    });

    return (
        <LayoutShell>
            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-display font-bold">Bookings Management</h1>
                    <p className="text-muted-foreground">Monitor and manage all pitch reservations.</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>All Bookings</CardTitle>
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
                                            <TableHead>Booking ID</TableHead>
                                            <TableHead>Customer</TableHead>
                                            <TableHead>Pitch</TableHead>
                                            <TableHead>Date & Time</TableHead>
                                            <TableHead>Total Price</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {(bookings || []).slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((booking) => (
                                            <TableRow key={booking.id}>
                                                <TableCell className="font-mono text-xs">#{booking.id}</TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="font-medium">User #{booking.userId}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>Pitch #{booking.fieldId}</TableCell>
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
                                                    <Badge
                                                        variant={booking.status === "confirmed" ? "default" : "secondary"}
                                                        className={booking.status === "confirmed" ? "bg-emerald-500" : ""}
                                                    >
                                                        {booking.status}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {bookings?.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                                                    No bookings found.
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
