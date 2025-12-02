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
import { MOCK_SCREENINGS } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Search, Download, Filter, Plus } from "lucide-react";

export default function Screenings() {
  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Screenings</h1>
            <p className="text-muted-foreground mt-2">Manage and track all screening requests.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New Screening
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader className="border-b border-border bg-muted/30">
            <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by applicant, ID, or country..." className="pl-8 bg-background" />
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="w-4 h-4" />
                Filters
              </Button>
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
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_SCREENINGS.map((screening) => (
                  <TableRow key={screening.id} className="hover:bg-muted/50 cursor-pointer transition-colors">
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
