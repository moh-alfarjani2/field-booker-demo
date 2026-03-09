import { useQuery } from "@tanstack/react-query";
import { WalletTransaction } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownLeft, Clock, RefreshCcw, Landmark } from "lucide-react";
import { useState } from "react";
import { PaginationControls } from "@/components/PaginationControls";

export default function TransactionHistory() {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 30;
    const { data: transactions, isLoading } = useQuery<WalletTransaction[]>({
        queryKey: ["/api/transactions"],
    });

    if (isLoading) {
        return (
            <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                    Loading transactions...
                </CardContent>
            </Card>
        );
    }

    if (!transactions || transactions.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                    <CardDescription>No transactions found in your account.</CardDescription>
                </CardHeader>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Financial Ledger</CardTitle>
                <CardDescription>A complete record of your wallet activities.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Type</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead className="text-right">Date</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(transactions || []).slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((tx) => (
                                <TableRow key={tx.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <TransactionIcon type={tx.type} />
                                            <span className="capitalize text-xs font-medium">{tx.type}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-sm">{tx.description}</TableCell>
                                    <TableCell>
                                        <span className={tx.amount.startsWith("-") ? "text-destructive font-semibold" : "text-green-600 font-semibold"}>
                                            {tx.amount.startsWith("-") ? "" : "+"}${tx.amount.replace("-", "")}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right text-xs text-muted-foreground">
                                        {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : "-"}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                <PaginationControls
                    currentPage={currentPage}
                    totalPages={Math.ceil((transactions?.length || 0) / itemsPerPage)}
                    onPageChange={(page) => {
                        setCurrentPage(page);
                    }}
                    className="py-4 mt-2"
                />
            </CardContent>
        </Card>
    );
}

function TransactionIcon({ type }: { type: WalletTransaction["type"] }) {
    switch (type) {
        case "topup":
            return <div className="p-1.5 bg-green-100 text-green-700 rounded-full"><ArrowDownLeft className="h-3 w-3" /></div>;
        case "payment":
            return <div className="p-1.5 bg-red-100 text-red-700 rounded-full"><ArrowUpRight className="h-3 w-3" /></div>;
        case "refund":
            return <div className="p-1.5 bg-blue-100 text-blue-700 rounded-full"><RefreshCcw className="h-3 w-3" /></div>;
        case "payout":
            return <div className="p-1.5 bg-amber-100 text-amber-700 rounded-full"><Landmark className="h-3 w-3" /></div>;
        default:
            return <Clock className="h-4 w-4" />;
    }
}
