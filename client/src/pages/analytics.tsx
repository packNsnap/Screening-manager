import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Calendar, Zap, Download } from "lucide-react";
import { useApp } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRef } from "react";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Calculate turnaround time in calendar days
function getTurnaroundDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

// Calculate business days
function getBusinessDaysElapsed(dateString: string, endDate?: string): number {
  const start = new Date(dateString);
  const end = endDate ? new Date(endDate) : new Date();
  let count = 0;
  const current = new Date(start);
  
  while (current < end) {
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  
  return count;
}

export default function Analytics() {
  const { screenings } = useApp();
  const analyticsRef = useRef<HTMLDivElement>(null);

  // Filter only closed screenings
  const closedScreenings = screenings.filter(s => s.status === 'Closed' && s.date_closed);

  // Group by country and calculate metrics
  const countryMetrics = closedScreenings.reduce((acc: any, screening) => {
    const country = screening.country;
    if (!acc[country]) {
      acc[country] = {
        country,
        screenings: [],
        calendarDays: [],
        businessDays: []
      };
    }
    
    if (screening.date_closed) {
      const calDays = getTurnaroundDays(screening.date_submitted, screening.date_closed);
      const busDays = getBusinessDaysElapsed(screening.date_submitted, screening.date_closed);
      acc[country].screenings.push(screening);
      acc[country].calendarDays.push(calDays);
      acc[country].businessDays.push(busDays);
    }
    
    return acc;
  }, {});

  // Calculate averages and format for display
  const chartData = Object.values(countryMetrics).map((metric: any) => {
    const avgCalDays = Math.round(
      metric.calendarDays.reduce((a: number, b: number) => a + b, 0) / metric.calendarDays.length
    );
    const avgBusDays = Math.round(
      metric.businessDays.reduce((a: number, b: number) => a + b, 0) / metric.businessDays.length
    );
    const minCalDays = Math.min(...metric.calendarDays);
    const maxCalDays = Math.max(...metric.calendarDays);

    return {
      country: metric.country,
      completed: metric.screenings.length,
      avgCalendar: avgCalDays,
      avgBusiness: avgBusDays,
      minDays: minCalDays,
      maxDays: maxCalDays
    };
  }).sort((a: any, b: any) => a.avgCalendar - b.avgCalendar);

  // Find fastest and slowest countries
  const fastestCountry = chartData[0];
  const slowestCountry = chartData[chartData.length - 1];
  const avgOverall = Math.round(
    chartData.reduce((sum, item) => sum + item.avgCalendar, 0) / chartData.length
  );

  const handleExportPDF = async () => {
    if (!analyticsRef.current) return;

    try {
      const canvas = await html2canvas(analyticsRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let yPosition = 10;

      // Title
      pdf.setFontSize(18);
      pdf.text('ETA Analytics Report', 10, yPosition);
      yPosition += 15;

      // Date
      pdf.setFontSize(10);
      pdf.setTextColor(128);
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 10, yPosition);
      yPosition += 10;

      // Add the captured content
      pdf.addImage(imgData, 'PNG', 10, yPosition, imgWidth, Math.min(imgHeight, 250));

      pdf.save(`ETA_Analytics_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  return (
    <Layout>
      <div ref={analyticsRef} className="space-y-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">ETA Analytics</h1>
            <p className="text-muted-foreground mt-2">Track average turnaround times across countries.</p>
          </div>
          <Button onClick={handleExportPDF} className="gap-2 mt-1">
            <Download className="w-4 h-4" />
            Export PDF
          </Button>
        </div>

        {/* Key Metrics */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Fastest Country</CardTitle>
              <Zap className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              {fastestCountry ? (
                <>
                  <div className="text-2xl font-bold font-display">{fastestCountry.country}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {fastestCountry.avgCalendar} calendar days avg
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No data available</p>
              )}
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-emerald-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overall Average</CardTitle>
              <Calendar className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">{avgOverall}</div>
              <p className="text-xs text-muted-foreground mt-1">calendar days across all countries</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-l-4 border-l-orange-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Slowest Country</CardTitle>
              <TrendingUp className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              {slowestCountry ? (
                <>
                  <div className="text-2xl font-bold font-display">{slowestCountry.country}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {slowestCountry.avgCalendar} calendar days avg
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No data available</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-base">Average Calendar Days by Country</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="country" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={80}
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
                    <Bar dataKey="avgCalendar" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.avgCalendar <= 10 ? 'hsl(var(--primary))' : entry.avgCalendar <= 20 ? '#f59e0b' : '#ef4444'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-base">Business Days vs Calendar Days</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="country" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={80}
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
                      dataKey="avgCalendar" 
                      stroke="hsl(var(--primary))" 
                      name="Calendar Days"
                      strokeWidth={2}
                      dot={{r: 4}}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="avgBusiness" 
                      stroke="#8b5cf6" 
                      name="Business Days"
                      strokeWidth={2}
                      dot={{r: 4}}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Country Breakdown */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Country Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {chartData.map((country) => (
                <div key={country.country} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="space-y-1 flex-1">
                    <h4 className="font-semibold">{country.country}</h4>
                    <p className="text-xs text-muted-foreground">{country.completed} screenings completed</p>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="flex gap-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-primary">{country.avgCalendar}</p>
                        <p className="text-xs text-muted-foreground">Avg Calendar Days</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-purple-500">{country.avgBusiness}</p>
                        <p className="text-xs text-muted-foreground">Avg Business Days</p>
                      </div>
                      <div className="text-center">
                        <div className="flex gap-1">
                          <Badge variant="outline">{country.minDays}d</Badge>
                          <Badge variant="outline">{country.maxDays}d</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Min - Max</p>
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
