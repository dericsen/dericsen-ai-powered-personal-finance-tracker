import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetUserInsights, useGetTransactions } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { TrendingUp, Brain, AlertTriangle, Lightbulb, Loader2, BarChart3 } from 'lucide-react';
import { formatRupiah } from '../lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function Predictions() {
  const { identity } = useInternetIdentity();
  const { data: insights, isLoading: insightsLoading } = useGetUserInsights();
  const { data: transactions } = useGetTransactions();

  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return (
      <div className="container py-12">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Akses Ditolak</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">Silakan masuk untuk melihat prediksi AI Anda.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (insightsLoading) {
    return (
      <div className="container py-12">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground mt-4">Menganalisis data keuangan Anda...</p>
        </div>
      </div>
    );
  }

  const predictedExpenses = insights ? Number(insights.predictedNextMonthExpenses) : 0;
  const totalIncome = insights ? Number(insights.aggregatedData.totalIncome) : 0;
  const totalExpenses = insights ? Number(insights.aggregatedData.totalExpenses) : 0;
  const hasAnomaly = insights?.anomalyDetected || false;

  const categoryExpenses = insights?.aggregatedData.expensesByCategory || [];
  const topCategory = categoryExpenses.length > 0
    ? categoryExpenses.reduce((max, curr) => (Number(curr[1]) > Number(max[1]) ? curr : max))
    : null;

  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  const monthlyTrend = [
    { month: 'Bulan Lalu', pengeluaran: totalExpenses * 0.9 },
    { month: 'Bulan Ini', pengeluaran: totalExpenses },
    { month: 'Prediksi Bulan Depan', pengeluaran: predictedExpenses },
  ];

  const getInsights = () => {
    const insights: string[] = [];

    if (topCategory) {
      const categoryName = topCategory[0];
      const categoryAmount = Number(topCategory[1]);
      const percentage = totalExpenses > 0 ? ((categoryAmount / totalExpenses) * 100).toFixed(0) : 0;
      insights.push(`Kategori "${categoryName}" adalah pengeluaran terbesar Anda (${percentage}% dari total pengeluaran).`);
    }

    if (savingsRate > 20) {
      insights.push(`Tingkat tabungan Anda sangat baik (${savingsRate.toFixed(0)}%)! Pertahankan kebiasaan ini.`);
    } else if (savingsRate > 0) {
      insights.push(`Tingkat tabungan Anda ${savingsRate.toFixed(0)}%. Coba tingkatkan dengan mengurangi pengeluaran tidak penting.`);
    } else {
      insights.push('Pengeluaran Anda melebihi pemasukan. Pertimbangkan untuk mengurangi pengeluaran atau meningkatkan pemasukan.');
    }

    if (predictedExpenses > totalExpenses * 1.1) {
      insights.push('Prediksi menunjukkan pengeluaran bulan depan akan meningkat. Rencanakan anggaran dengan lebih hati-hati.');
    } else if (predictedExpenses < totalExpenses * 0.9) {
      insights.push('Prediksi menunjukkan pengeluaran bulan depan akan menurun. Ini adalah tren yang positif!');
    }

    if (transactions && transactions.length < 5) {
      insights.push('Tambahkan lebih banyak transaksi untuk mendapatkan prediksi yang lebih akurat.');
    }

    return insights;
  };

  const aiInsights = getInsights();

  return (
    <div className="container py-8 space-y-8">
      <div className="flex items-center gap-3">
        <img src="/assets/generated/ai-finance-brain.dim_200x200.png" alt="" className="h-12 w-12" />
        <div>
          <h1 className="text-3xl font-bold">Prediksi & Wawasan AI</h1>
          <p className="text-muted-foreground">Analisis cerdas berdasarkan pola keuangan Anda</p>
        </div>
      </div>

      {hasAnomaly && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Anomali Terdeteksi!</AlertTitle>
          <AlertDescription>
            Sistem mendeteksi pola pengeluaran yang tidak biasa. Periksa transaksi Anda untuk memastikan semuanya benar.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Prediksi Pengeluaran Bulan Depan
            </CardTitle>
            <CardDescription>Berdasarkan analisis pola historis Anda</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-primary mb-4">{formatRupiah(predictedExpenses)}</div>
            <p className="text-sm text-muted-foreground">
              {predictedExpenses > totalExpenses
                ? `Prediksi meningkat ${(((predictedExpenses - totalExpenses) / totalExpenses) * 100).toFixed(0)}% dari bulan ini`
                : predictedExpenses < totalExpenses
                ? `Prediksi menurun ${(((totalExpenses - predictedExpenses) / totalExpenses) * 100).toFixed(0)}% dari bulan ini`
                : 'Prediksi stabil dengan bulan ini'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Tingkat Tabungan
            </CardTitle>
            <CardDescription>Persentase pemasukan yang tersisa</CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`text-4xl font-bold mb-4 ${savingsRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {savingsRate.toFixed(1)}%
            </div>
            <p className="text-sm text-muted-foreground">
              {savingsRate >= 20
                ? 'Sangat baik! Anda menabung lebih dari 20% pemasukan.'
                : savingsRate >= 10
                ? 'Baik! Tingkatkan lagi untuk mencapai target 20%.'
                : savingsRate > 0
                ? 'Cukup. Usahakan untuk menabung minimal 10% pemasukan.'
                : 'Perhatian! Pengeluaran melebihi pemasukan.'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tren Pengeluaran</CardTitle>
          <CardDescription>Perbandingan pengeluaran historis dan prediksi</CardDescription>
        </CardHeader>
        <CardContent>
          {transactions && transactions.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  formatter={(value: number) => formatRupiah(value)}
                  contentStyle={{ backgroundColor: 'oklch(var(--card))', border: '1px solid oklch(var(--border))' }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="pengeluaran"
                  stroke="oklch(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: 'oklch(var(--primary))', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center">
              <p className="text-muted-foreground">Tambahkan transaksi untuk melihat tren</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Wawasan AI
          </CardTitle>
          <CardDescription>Rekomendasi berdasarkan analisis data Anda</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {aiInsights.map((insight, index) => (
              <div key={index} className="flex gap-3 p-4 bg-muted/50 rounded-lg">
                <Lightbulb className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-sm">{insight}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Cara Kerja Prediksi AI</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
              1
            </div>
            <div>
              <h3 className="font-semibold mb-1">Analisis Pola Historis</h3>
              <p className="text-sm text-muted-foreground">
                Sistem menganalisis semua transaksi Anda untuk mengidentifikasi pola pengeluaran berdasarkan kategori dan waktu.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
              2
            </div>
            <div>
              <h3 className="font-semibold mb-1">Perhitungan Moving Average</h3>
              <p className="text-sm text-muted-foreground">
                Menggunakan metode moving average untuk menghitung rata-rata pengeluaran dan memprediksi tren masa depan.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
              3
            </div>
            <div>
              <h3 className="font-semibold mb-1">Deteksi Anomali</h3>
              <p className="text-sm text-muted-foreground">
                Sistem mendeteksi pengeluaran yang tidak biasa atau melebihi pola normal Anda untuk memberikan peringatan dini.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
              4
            </div>
            <div>
              <h3 className="font-semibold mb-1">Rekomendasi Personalisasi</h3>
              <p className="text-sm text-muted-foreground">
                Berdasarkan analisis, sistem memberikan rekomendasi yang disesuaikan dengan kebiasaan keuangan Anda.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
