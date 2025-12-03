import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Download, Filter, Plus, X, CheckCircle, RotateCcw, DollarSign, Calendar, Badge as BadgeIcon, Ban, Trash2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { format, subMonths } from "date-fns";

// Calculate business days elapsed (excludes weekends)
function getBusinessDaysElapsed(dateString: string): number {
  const start = new Date(dateString);
  const today = new Date();
  let count = 0;
  const current = new Date(start);
  
  while (current < today) {
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday or Saturday
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  
  return count;
}

function getAgeStatus(days: number) {
  if (days >= 30) return { label: 'Overdue', color: 'bg-red-100 text-red-800 border-red-200' };
  if (days >= 25) return { label: 'Approaching', color: 'bg-orange-100 text-orange-800 border-orange-200' };
  return { label: 'On Track', color: 'bg-green-100 text-green-800 border-green-200' };
}

export default function Screenings() {
  const { screenings, countries, verifiers, addScreening, updateScreeningStatus, reopenScreening, updateVerifier, updateScreeningFees, updateScreeningVerificationStatus, cancelScreening, deleteScreening } = useApp();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editFeeOpen, setEditFeeOpen] = useState(false);
  const [manualCloseOpen, setManualCloseOpen] = useState(false);
  const [editingScreening, setEditingScreening] = useState<any>(null);
  const [editFees, setEditFees] = useState({ initial: 0, additional: 0 });
  const [closeData, setCloseData] = useState({ fees: 0, date: format(new Date(), 'yyyy-MM-dd') });
  const { toast } = useToast();
  const itemsPerPage = 30;

  const handleVerificationStatusChange = async (screeningId: string, status: string | null) => {
    try {
      await updateScreeningVerificationStatus(parseInt(screeningId), status);
      toast({ title: "Updated", description: "Verification status updated" });
    } catch {
      toast({ title: "Error", description: "Failed to update status", variant: "destructive" });
    }
  };

  // Filter Logic
  const allFilteredScreenings = screenings.filter(s => 
    s.applicant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.screening_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Pagination Logic
  const totalPages = Math.ceil(allFilteredScreenings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const filteredScreenings = allFilteredScreenings.slice(startIndex, endIndex);

  // New Screening Form State
  const [newScreening, setNewScreening] = useState({
    id: '',
    applicant_name: '',
    country: '',
    service: '',
    date_submitted: format(new Date(), 'yyyy-MM-dd'),
  });

  // Export Closed State
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [dateRange, setDateRange] = useState({
    start: format(subMonths(new Date(), 1), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd')
  });

  const handleAddScreening = () => {
    if (!newScreening.id || !newScreening.applicant_name || !newScreening.country) {
      toast({ title: "Missing fields", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    const countryPrice = countries.find(c => c.country === newScreening.country)?.price || 0;

    addScreening({
      ...newScreening,
      initial_price: countryPrice,
      date_submitted: newScreening.date_submitted
    });
    
    setIsAddOpen(false);
    setNewScreening({
      id: '',
      applicant_name: '',
      country: '',
      service: '',
      date_submitted: format(new Date(), 'yyyy-MM-dd'),
    });
    toast({ title: "Screening Added", description: `ID: ${newScreening.id}` });
  };

  const handleExport = () => {
    const headers = ["Screening ID,Applicant,Country,Service,Date Submitted,Status,Total Fee"];
    const csvContent = allFilteredScreenings.map(s => 
      `${s.screening_id},"${s.applicant_name}",${s.country},"${s.service}",${s.date_submitted},${s.status},${s.total_fee}`
    ).join("\n");
    
    const blob = new Blob([headers + "\n" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `screenings_export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportClosed = () => {
    const start = new Date(dateRange.start);
    const end = new Date(dateRange.end);
    
    // Filter for closed screenings within range
    const closedInRange = screenings.filter(s => {
      if (s.status !== 'Closed' || !s.date_closed) return false;
      const closedDate = new Date(s.date_closed);
      return closedDate >= start && closedDate <= end;
    });

    if (closedInRange.length === 0) {
      toast({ title: "No records found", description: "No closed screenings found in this date range.", variant: "destructive" });
      return;
    }

    const headers = ["Screening ID,Applicant,Country,Service,Date Submitted,Date Closed,Initial Price,Additional Fees,Total Fee"];
    const csvContent = closedInRange.map(s => 
      `${s.screening_id},"${s.applicant_name}",${s.country},"${s.service}",${s.date_submitted},${s.date_closed},${s.initial_price},${s.additional_fees},${s.total_fee}`
    ).join("\n");
    
    const blob = new Blob([headers + "\n" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `closed_screenings_${dateRange.start}_to_${dateRange.end}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsExportOpen(false);
    toast({ title: "Export Complete", description: `Exported ${closedInRange.length} records.` });
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Screenings</h1>
            <p className="text-muted-foreground mt-2">Manage and track all screening requests.</p>
          </div>
          <div className="flex gap-2">
            <Dialog open={isExportOpen} onOpenChange={setIsExportOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Download className="w-4 h-4" />
                  Export Closed
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Export Closed Screenings</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="start" className="text-right">Start Date</Label>
                    <Input 
                      id="start" 
                      type="date"
                      value={dateRange.start}
                      onChange={e => setDateRange({...dateRange, start: e.target.value})}
                      className="col-span-3" 
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="end" className="text-right">End Date</Label>
                    <Input 
                      id="end" 
                      type="date"
                      value={dateRange.end}
                      onChange={e => setDateRange({...dateRange, end: e.target.value})}
                      className="col-span-3" 
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" onClick={handleExportClosed}>Download CSV</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            
            <Button variant="outline" className="gap-2" onClick={handleExport}>
              <Download className="w-4 h-4" />
              Export All
            </Button>
            
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  New Screening
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add New Screening</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="sid" className="text-right">ID</Label>
                    <Input 
                      id="sid" 
                      value={newScreening.id}
                      onChange={e => setNewScreening({...newScreening, id: e.target.value})}
                      className="col-span-3" 
                      placeholder="e.g. 3922857"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="app" className="text-right">Applicant</Label>
                    <Input 
                      id="app" 
                      value={newScreening.applicant_name}
                      onChange={e => setNewScreening({...newScreening, applicant_name: e.target.value})}
                      className="col-span-3" 
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="country" className="text-right">Country</Label>
                    <Select 
                      onValueChange={v => setNewScreening({...newScreening, country: v})} 
                      value={newScreening.country}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map(c => (
                          <SelectItem key={c.country} value={c.country}>{c.country} (${c.price})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="svc" className="text-right">Service</Label>
                    <Input 
                      id="svc" 
                      value={newScreening.service}
                      onChange={e => setNewScreening({...newScreening, service: e.target.value})}
                      className="col-span-3" 
                      placeholder="e.g. Background Check"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="date" className="text-right">Date</Label>
                    <Input 
                      id="date" 
                      type="date"
                      value={newScreening.date_submitted}
                      onChange={e => setNewScreening({...newScreening, date_submitted: e.target.value})}
                      className="col-span-3" 
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" onClick={handleAddScreening}>Save Screening</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card>
          <CardHeader className="border-b border-border bg-muted/30">
            <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by applicant, ID, or country..." 
                  className="pl-8 bg-background" 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[140px]">ID</TableHead>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[120px]">Age</TableHead>
                  <TableHead className="w-[150px]">Verifier</TableHead>
                  <TableHead className="w-[120px]">Verification</TableHead>
                  <TableHead className="text-right">Total Fee</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredScreenings.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No screenings found.
                    </TableCell>
                  </TableRow>
                )}
                {filteredScreenings.map((screening) => (
                  <TableRow key={screening.id} className="hover:bg-muted/50 transition-colors group">
                    <TableCell className="font-medium font-mono text-xs text-muted-foreground">
                      {screening.screening_id}
                    </TableCell>
                    <TableCell className="font-medium">
                      {screening.applicant_name}
                    </TableCell>
                    <TableCell>{screening.country}</TableCell>
                    <TableCell className="max-w-[200px] truncate text-muted-foreground">
                      {screening.service}
                    </TableCell>
                    <TableCell>{screening.date_submitted}</TableCell>
                    <TableCell>
                      <Badge variant={screening.status === 'Open' ? 'secondary' : 'default'} 
                        className={
                          screening.status === 'Open' 
                            ? "bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800" 
                            : screening.status === 'Cancelled'
                              ? "bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800"
                              : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                        }>
                        {screening.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {screening.status === 'Open' && (
                        <Badge className={getAgeStatus(getBusinessDaysElapsed(screening.date_submitted)).color}>
                          {getBusinessDaysElapsed(screening.date_submitted)} days
                        </Badge>
                      )}
                      {screening.status === 'Closed' && (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Select 
                        value={screening.verifier || 'unassigned'} 
                        onValueChange={(value) => {
                          const verifierId = value === 'unassigned' ? '' : value;
                          updateVerifier(screening.id, verifierId);
                          const verifierName = verifiers.find(v => v.id === verifierId)?.name || 'Unassigned';
                          toast({ title: "Verifier Assigned", description: `${verifierName} assigned to ${screening.id}` });
                        }}
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue placeholder="Select verifier" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="unassigned">Unassigned</SelectItem>
                          {verifiers
                            .filter(v => v.countries.includes(screening.country))
                            .map(v => (
                              <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                            ))
                          }
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      {screening.status === 'Closed' ? (
                        <Select 
                          value={screening.verification_status || 'none'} 
                          onValueChange={(value) => handleVerificationStatusChange(screening.id, value === 'none' ? null : value)}
                        >
                          <SelectTrigger className="h-8 text-sm w-[100px]">
                            <SelectValue placeholder="—" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            <SelectItem value="Verified">Verified</SelectItem>
                            <SelectItem value="UTV">UTV</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ${screening.total_fee.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="opacity-0 group-hover:opacity-100"
                          onClick={() => {
                            setEditingScreening(screening);
                            setEditFees({ initial: screening.initial_price, additional: screening.additional_fees || 0 });
                            setEditFeeOpen(true);
                          }}
                        >
                          <DollarSign className="w-4 h-4 text-amber-500" />
                        </Button>
                        {screening.status === 'Open' && (
                          <>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="opacity-0 group-hover:opacity-100"
                              onClick={() => {
                                setEditingScreening(screening);
                                setCloseData({ fees: 0, date: format(new Date(), 'yyyy-MM-dd') });
                                setManualCloseOpen(true);
                              }}
                            >
                              <Calendar className="w-4 h-4 text-blue-500" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="opacity-0 group-hover:opacity-100"
                              onClick={() => {
                                // Quick close for prototype
                                const fees = prompt("Enter additional fees (if any):", "0");
                                if (fees !== null) {
                                  updateScreeningStatus(screening.id, 'Closed', parseFloat(fees));
                                  toast({ title: "Screening Closed", description: `ID: ${screening.id}` });
                                }
                              }}
                            >
                              <CheckCircle className="w-4 h-4 text-emerald-500" />
                            </Button>
                          </>
                        )}
                        {screening.status === 'Closed' && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="opacity-0 group-hover:opacity-100"
                            onClick={() => {
                              reopenScreening(screening.id);
                              toast({ title: "Screening Reopened", description: `ID: ${screening.id} is now Open` });
                            }}
                          >
                            <RotateCcw className="w-4 h-4 text-blue-500" />
                          </Button>
                        )}
                        {screening.status !== 'Cancelled' && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="opacity-0 group-hover:opacity-100"
                            onClick={async () => {
                              if (window.confirm(`Cancel screening ${screening.screening_id}? This will zero out all fees.`)) {
                                try {
                                  await cancelScreening(screening.id);
                                  toast({ title: "Screening Cancelled", description: `ID: ${screening.screening_id} - fees zeroed out` });
                                } catch {
                                  toast({ title: "Error", description: "Failed to cancel screening", variant: "destructive" });
                                }
                              }
                            }}
                          >
                            <Ban className="w-4 h-4 text-orange-500" />
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="opacity-0 group-hover:opacity-100"
                          onClick={async () => {
                            if (window.confirm(`Delete screening ${screening.screening_id}? This cannot be undone.`)) {
                              try {
                                await deleteScreening(screening.id);
                                toast({ title: "Screening Deleted", description: `ID: ${screening.screening_id} removed` });
                              } catch {
                                toast({ title: "Error", description: "Failed to delete screening", variant: "destructive" });
                              }
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          {allFilteredScreenings.length > itemsPerPage && (
            <div className="flex items-center justify-between p-4 border-t border-border bg-muted/30">
              <div className="text-sm text-muted-foreground">
                Showing {startIndex + 1} to {Math.min(endIndex, allFilteredScreenings.length)} of {allFilteredScreenings.length} screenings
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <div className="flex items-center gap-2 px-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className="min-w-[40px]"
                    >
                      {page}
                    </Button>
                  ))}
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Manual Close Dialog */}
        <Dialog open={manualCloseOpen} onOpenChange={setManualCloseOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Close Screening - {editingScreening?.id}</DialogTitle>
            </DialogHeader>
            {editingScreening && (
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="close-date" className="text-right">Date Closed</Label>
                  <Input 
                    id="close-date" 
                    type="date"
                    value={closeData.date}
                    onChange={e => setCloseData({...closeData, date: e.target.value})}
                    className="col-span-3" 
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="close-fees" className="text-right">Additional Fees</Label>
                  <Input 
                    id="close-fees" 
                    type="number"
                    step="0.01"
                    value={closeData.fees}
                    onChange={e => setCloseData({...closeData, fees: parseFloat(e.target.value) || 0})}
                    className="col-span-3" 
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4 pt-2 border-t border-border">
                  <Label className="text-right font-semibold">Total Fee</Label>
                  <div className="col-span-3">
                    <div className="text-2xl font-bold font-display">
                      ${(editingScreening.initial_price + closeData.fees).toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setManualCloseOpen(false)}>Cancel</Button>
              <Button onClick={() => {
                if (editingScreening) {
                  updateScreeningStatus(editingScreening.id, 'Closed', closeData.fees, closeData.date);
                  toast({ title: "Screening Closed", description: `ID: ${editingScreening.screening_id} - Closed: ${closeData.date}` });
                  setManualCloseOpen(false);
                }
              }}>Close Screening</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Fees Dialog */}
        <Dialog open={editFeeOpen} onOpenChange={setEditFeeOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit Fees - {editingScreening?.screening_id}</DialogTitle>
            </DialogHeader>
            {editingScreening && (
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="initial-fee" className="text-right">Initial Price</Label>
                  <Input 
                    id="initial-fee" 
                    type="number"
                    step="0.01"
                    value={editFees.initial}
                    onChange={e => setEditFees({...editFees, initial: parseFloat(e.target.value) || 0})}
                    className="col-span-3" 
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="additional-fee" className="text-right">Additional Fees</Label>
                  <Input 
                    id="additional-fee" 
                    type="number"
                    step="0.01"
                    value={editFees.additional}
                    onChange={e => setEditFees({...editFees, additional: parseFloat(e.target.value) || 0})}
                    className="col-span-3" 
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4 pt-2 border-t border-border">
                  <Label className="text-right font-semibold">Total</Label>
                  <div className="col-span-3">
                    <div className="text-2xl font-bold font-display">
                      ${(editFees.initial + editFees.additional).toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditFeeOpen(false)}>Cancel</Button>
              <Button onClick={() => {
                if (editingScreening) {
                  updateScreeningFees(editingScreening.id, editFees.initial, editFees.additional);
                  toast({ title: "Fees Updated", description: `ID: ${editingScreening.screening_id} - Total: $${(editFees.initial + editFees.additional).toFixed(2)}` });
                  setEditFeeOpen(false);
                }
              }}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
