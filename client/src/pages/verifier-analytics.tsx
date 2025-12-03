import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LineChart, Line, PieChart, Pie, Legend } from 'recharts';
import { useApp } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Users, CheckCircle, Clock, Check, AlertCircle } from "lucide-react";

function getTurnaroundDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export default function VerifierAnalytics() {
  const { screenings, verifiers } = useApp();

  // Calculate metrics per verifier
  const verifierMetrics = verifiers.map(verifier => {
    // Match screenings by verifier name OR verifier ID (some records use ID, some use name)
    const assignedScreenings = screenings.filter(s => 
      s.verifier === verifier.name || s.verifier === String(verifier.id)
    );
    const completedScreenings = assignedScreenings.filter(s => s.status === 'Closed' && s.date_closed);
    const openScreenings = assignedScreenings.filter(s => s.status === 'Open');
    
    const verifiedCount = completedScreenings.filter(s => s.verification_status === 'Verified').length;
    const utvCount = completedScreenings.filter(s => s.verification_status === 'UTV').length;

    let avgTurnaround = 0;
    if (completedScreenings.length > 0) {
      const totalDays = completedScreenings.reduce((sum, s) => {
        if (s.date_closed) {
          return sum + getTurnaroundDays(s.date_submitted, s.date_closed);
        }
        return sum;
      }, 0);
      avgTurnaround = Math.round(totalDays / completedScreenings.length);
    }

    return {
      name: verifier.name,
      id: verifier.id,
      completed: completedScreenings.length,
      verified: verifiedCount,
      utv: utvCount,
      open: openScreenings.length,
      total: assignedScreenings.length,
      avgTurnaround,
      countries: verifier.countries.length,
      countriesList: verifier.countries
    };
  }).sort((a, b) => b.total - a.total);

  // Calculate overall stats
  const totalAssigned = verifierMetrics.reduce((sum, v) => sum + v.total, 0);
  const totalCompleted = verifierMetrics.reduce((sum, v) => sum + v.completed, 0);
  const avgTurnaroundOverall = verifierMetrics.length > 0
    ? Math.round(verifierMetrics.reduce((sum, v) => sum + v.avgTurnaround, 0) / verifierMetrics.length)
    : 0;
  const topPerformer = verifierMetrics.length > 0
    ? verifierMetrics.reduce((prev, current) =>
        current.avgTurnaround < prev.avgTurnaround && current.completed > 0 ? current : prev
      )
    : verifierMetrics[0];

  const chartData = verifierMetrics.map(v => ({
    name: v.name.split(' ')[0],
    completed: v.completed,
    verified: v.verified,
    utv: v.utv,
    open: v.open,
    avgDays: v.avgTurnaround
  }));
  
  // Total verification stats
  const totalVerified = verifierMetrics.reduce((sum, v) => sum + v.verified, 0);
  const totalUTV = verifierMetrics.reduce((sum, v) => sum + v.utv, 0);

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Verifier Analytics</h1>
          <p className="text-muted-foreground mt-2">Track verifier performance and workload distribution.</p>
        </div>

        {/* Key Metrics */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Assigned</CardTitle>
              <Users className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">{totalAssigned}</div>
              <p className="text-xs text-muted-foreground mt-1">screenings across team</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-emerald-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">{totalCompleted}</div>
              <p className="text-xs text-muted-foreground mt-1">{totalAssigned > 0 ? Math.round((totalCompleted / totalAssigned) * 100) : 0}% completion rate</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-purple-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Turnaround</CardTitle>
              <Clock className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">{avgTurnaroundOverall}</div>
              <p className="text-xs text-muted-foreground mt-1">calendar days</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-amber-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Performer</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold font-display">{topPerformer?.name || 'N/A'}</div>
              <p className="text-xs text-muted-foreground mt-1">{topPerformer?.avgTurnaround || 0} days avg</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Verified</CardTitle>
              <Check className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">{totalVerified}</div>
              <p className="text-xs text-muted-foreground mt-1">screenings verified</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-orange-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">UTV</CardTitle>
              <AlertCircle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">{totalUTV}</div>
              <p className="text-xs text-muted-foreground mt-1">unable to verify</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-base">Screenings by Verifier</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false}
                    />
                    <Tooltip 
                      cursor={{fill: 'hsl(var(--accent))'}}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)',
                      }}
                    />
                    <Bar dataKey="verified" fill="#22c55e" radius={[4, 4, 0, 0]} name="Verified" />
                    <Bar dataKey="utv" fill="#f97316" radius={[4, 4, 0, 0]} name="UTV" />
                    <Bar dataKey="open" fill="#fbbf24" radius={[4, 4, 0, 0]} name="Open" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-base">Average Turnaround Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)',
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="avgDays" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      dot={{r: 4}}
                      name="Avg Days"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Verifier Breakdown */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Verifier Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {verifierMetrics.map((verifier) => (
                <div key={verifier.id} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="space-y-1 flex-1">
                    <h4 className="font-semibold">{verifier.name}</h4>
                    <div className="flex gap-2 flex-wrap">
                      {verifier.countriesList.map((country) => (
                        <Badge key={country} variant="outline" className="text-xs">
                          {country}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="flex gap-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-primary">{verifier.total}</p>
                        <p className="text-xs text-muted-foreground">Total</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-emerald-500">{verifier.completed}</p>
                        <p className="text-xs text-muted-foreground">Completed</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-green-500">{verifier.verified}</p>
                        <p className="text-xs text-muted-foreground">Verified</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-orange-500">{verifier.utv}</p>
                        <p className="text-xs text-muted-foreground">UTV</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-amber-500">{verifier.open}</p>
                        <p className="text-xs text-muted-foreground">Open</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-purple-500">{verifier.avgTurnaround}</p>
                        <p className="text-xs text-muted-foreground">Avg Days</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
