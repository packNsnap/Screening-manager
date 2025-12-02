import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Activity, CheckCircle, Clock, AlertCircle, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "@/lib/store";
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

function exportScreenings(screenings: any[], filename: string) {
  const headers = ["ID,Applicant,Country,Service,Date Submitted,Status,Business Days,Total Fee"];
  const csvContent = screenings.map(s => 
    `${s.screening_id},"${s.applicant_name}",${s.country},"${s.service}",${s.date_submitted},${s.status},${getBusinessDaysElapsed(s.date_submitted)},${s.total_fee}`
  ).join("\n");
  
  const blob = new Blob([headers + "\n" + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function Dashboard() {
  const { screenings } = useApp();

  const totalScreenings = screenings.length;
  const openRevenue = screenings
    .filter(s => s.status === 'Open')
    .reduce((acc, curr) => acc + curr.initial_price, 0);
  const closedRevenue = screenings
    .filter(s => s.status === 'Closed')
    .reduce((acc, curr) => acc + curr.total_fee, 0);

  // Calculate age categories for open screenings
  const openScreenings = screenings.filter(s => s.status === 'Open');
  const under25Days = openScreenings.filter(s => getBusinessDaysElapsed(s.date_submitted) < 25).length;
  const days25to30 = openScreenings.filter(s => {
    const days = getBusinessDaysElapsed(s.date_submitted);
    return days >= 25 && days < 30;
  }).length;
  const over30Days = openScreenings.filter(s => getBusinessDaysElapsed(s.date_submitted) >= 30).length;
  
  // Calculate monthly revenue for the last 6 months
  const chartData = Array.from({ length: 6 }).map((_, i) => {
    const date = subMonths(new Date(), 5 - i);
    const monthKey = format(date, 'yyyy-MM');
    const monthLabel = format(date, 'MMM');
    
    const total = screenings
      .filter(s => {
        const sDate = s.date_closed ? new Date(s.date_closed) : new Date(s.date_submitted);
        return format(sDate, 'yyyy-MM') === monthKey;
      })
      .reduce((acc, s) => acc + (s.status === 'Closed' ? s.total_fee : s.initial_price), 0);

    return { name: monthLabel, total };
  });

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-2">Overview of screening performance and revenue.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Screenings</CardTitle>
              <Activity className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">{totalScreenings}</div>
              <p className="text-xs text-muted-foreground">
                All time records
              </p>
            </CardContent>
          </Card>
          
          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-amber-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Open Revenue</CardTitle>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">${openRevenue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                Pending completion
              </p>
            </CardContent>
          </Card>
          
          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-emerald-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Closed Revenue</CardTitle>
              <CheckCircle className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">${closedRevenue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                Realized revenue
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-red-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aging Alerts</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">25-30 days:</span>
                  <span className="font-semibold text-orange-600">{days25to30}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">Over 30 days:</span>
                  <span className="font-semibold text-red-600">{over30Days}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Aging Status Breakdown */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Under 25 Business Days</CardTitle>
              <Button 
                size="sm" 
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => {
                  const filtered = openScreenings.filter(s => getBusinessDaysElapsed(s.date_submitted) < 25);
                  exportScreenings(filtered, `on-track_${format(new Date(), 'yyyy-MM-dd')}.csv`);
                }}
              >
                <Download className="w-3 h-3" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display text-green-600">{under25Days}</div>
              <p className="text-xs text-muted-foreground mt-1">On track</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-t-2 border-t-orange-400">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Approaching 30 Days</CardTitle>
              <Button 
                size="sm" 
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => {
                  const filtered = openScreenings.filter(s => {
                    const days = getBusinessDaysElapsed(s.date_submitted);
                    return days >= 25 && days < 30;
                  });
                  exportScreenings(filtered, `approaching-30_${format(new Date(), 'yyyy-MM-dd')}.csv`);
                }}
              >
                <Download className="w-3 h-3" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display text-orange-600">{days25to30}</div>
              <p className="text-xs text-muted-foreground mt-1">25-30 business days</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-t-2 border-t-red-400">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Overdue</CardTitle>
              <Button 
                size="sm" 
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => {
                  const filtered = openScreenings.filter(s => getBusinessDaysElapsed(s.date_submitted) >= 30);
                  exportScreenings(filtered, `overdue_${format(new Date(), 'yyyy-MM-dd')}.csv`);
                }}
              >
                <Download className="w-3 h-3" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display text-red-600">{over30Days}</div>
              <p className="text-xs text-muted-foreground mt-1">Over 30 business days</p>
            </CardContent>
          </Card>
        </div>

        {/* Chart Section */}
        <div className="grid gap-4 md:grid-cols-7">
          <Card className="col-span-4 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle>Revenue Trend</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(value) => `$${value}`}
                    />
                    <Tooltip 
                      cursor={{fill: 'hsl(var(--accent))'}}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)',
                      }}
                    />
                    <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="hsl(var(--primary))" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          
          {/* Recent Activity / Mini List */}
          <Card className="col-span-3 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle>Recent Screenings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {screenings.slice(0, 5).map((s) => (
                  <div key={s.id} className="flex items-center">
                    <div className={cn(
                      "w-2 h-2 rounded-full mr-4",
                      s.status === 'Open' ? "bg-amber-500" : "bg-emerald-500"
                    )} />
                    <div className="space-y-1 flex-1">
                      <p className="text-sm font-medium leading-none">{s.applicant_name}</p>
                      <p className="text-xs text-muted-foreground">{s.country} • {s.service}</p>
                    </div>
                    <div className="font-medium text-sm">
                      ${s.total_fee.toFixed(0)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
