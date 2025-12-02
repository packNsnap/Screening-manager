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
import { Search, Download, Filter, Plus, X, CheckCircle } from "lucide-react";
import { useApp } from "@/lib/store";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function Screenings() {
  const { screenings, countries, addScreening, updateScreeningStatus } = useApp();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const { toast } = useToast();

  // Filter Logic
  const filteredScreenings = screenings.filter(s => 
    s.applicant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.screening_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // New Screening Form State
  const [newScreening, setNewScreening] = useState({
    screening_id: '',
    applicant_name: '',
    country: '',
    service: '',
    date_submitted: format(new Date(), 'yyyy-MM-dd'),
  });

  const handleAddScreening = () => {
    if (!newScreening.screening_id || !newScreening.applicant_name || !newScreening.country) {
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
      screening_id: '',
      applicant_name: '',
      country: '',
      service: '',
      date_submitted: format(new Date(), 'yyyy-MM-dd'),
    });
    toast({ title: "Screening Added", description: `ID: ${newScreening.screening_id}` });
  };

  const handleExport = () => {
    const headers = ["ID,Applicant,Country,Service,Date Submitted,Status,Total Fee"];
    const csvContent = filteredScreenings.map(s => 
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

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Screenings</h1>
            <p className="text-muted-foreground mt-2">Manage and track all screening requests.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={handleExport}>
              <Download className="w-4 h-4" />
              Export CSV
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
                      value={newScreening.screening_id}
                      onChange={e => setNewScreening({...newScreening, screening_id: e.target.value})}
                      className="col-span-3" 
                      placeholder="SCR-2024-XXX"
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
                        className={screening.status === 'Open' 
                          ? "bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800" 
                          : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                        }>
                        {screening.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ${screening.total_fee.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      {screening.status === 'Open' && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="opacity-0 group-hover:opacity-100"
                          onClick={() => {
                            // Simple quick close for prototype
                            const fees = prompt("Enter additional fees (if any):", "0");
                            if (fees !== null) {
                              updateScreeningStatus(screening.id, 'Closed', parseFloat(fees));
                              toast({ title: "Screening Closed", description: `ID: ${screening.screening_id}` });
                            }
                          }}
                        >
                          <CheckCircle className="w-4 h-4 text-emerald-500" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
