import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useGetAggregatedData, useGetTransactions } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TrendingUp, TrendingDown, Wallet, ArrowRight, Receipt } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { formatRupiah } from '../lib/utils';
import { TransactionType } from '../backend';

export default function Dashboard() {
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: aggregatedData, isLoading: aggregatedLoading } = useGetAggregatedData();
  const { data: transactions, isLoading: transactionsLoading } = useGetTransactions();
  const navigate = useNavigate();

  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return (
      <div className="container py-12">
        <div className="mx-auto max-w-4xl">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-background p-8 md:p-12">
            <img
              src="/assets/generated/finance-dashboard-hero.dim_800x400.png"
              alt="Finance Dashboard"
              className="absolute inset-0 h-full w-full object-cover opacity-10"
            />
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <img src="/assets/generated/rupiah-icon-transparent.dim_64x64.png" alt="" className="h-16 w-16" />
                <h1 className="text-4xl font-bold">Keuangan Pintar</h1>
              </div>
              <p className="text-xl text-muted-foreground max-w-2xl">
                Kelola keuangan pribadi Anda dengan mudah menggunakan AI. Lacak pengeluaran, dapatkan prediksi, dan
                wawasan keuangan yang cerdas.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <Button size="lg" onClick={() => identity || window.location.reload()}>
                  Mulai Sekarang
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-primary" />
                  Lacak Transaksi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Catat semua pemasukan dan pengeluaran Anda dengan mudah dan terorganisir.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Prediksi AI
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Dapatkan prediksi pengeluaran bulan depan berdasarkan pola keuangan Anda.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-primary" />
                  Wawasan Keuangan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Analisis mendalam tentang kebiasaan pengeluaran dan rekomendasi penghematan.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const totalIncome = aggregatedData ? Number(aggregatedData.totalIncome) : 0;
  const totalExpenses = aggregatedData ? Number(aggregatedData.totalExpenses) : 0;
  const netBalance = aggregatedData ? Number(aggregatedData.netBalance) : 0;

  const recentTransactions = transactions?.slice(0, 5) || [];

  const categoryData = aggregatedData?.expensesByCategory.map(([category, amount]) => ({
    name: category,
    value: Number(amount),
  })) || [];

  const COLORS = ['oklch(var(--chart-1))', 'oklch(var(--chart-2))', 'oklch(var(--chart-3))', 'oklch(var(--chart-4))', 'oklch(var(--chart-5))'];

  const monthlyData = [
    { name: 'Pemasukan', value: totalIncome },
    { name: 'Pengeluaran', value: totalExpenses },
  ];

  return (
    <div className="container py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Selamat datang kembali, {userProfile?.name || 'Pengguna'}!
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pemasukan</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatRupiah(totalIncome)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pengeluaran</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatRupiah(totalExpenses)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Bersih</CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatRupiah(netBalance)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pemasukan vs Pengeluaran</CardTitle>
          </CardHeader>
          <CardContent>
            {aggregatedLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                <p className="text-muted-foreground">Memuat data...</p>
              </div>
            ) : monthlyData.some(d => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    formatter={(value: number) => formatRupiah(value)}
                    contentStyle={{ backgroundColor: 'oklch(var(--card))', border: '1px solid oklch(var(--border))' }}
                  />
                  <Bar dataKey="value" fill="oklch(var(--primary))" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center">
                <p className="text-muted-foreground">Belum ada data transaksi</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pengeluaran per Kategori</CardTitle>
          </CardHeader>
          <CardContent>
            {aggregatedLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                <p className="text-muted-foreground">Memuat data...</p>
              </div>
            ) : categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="oklch(var(--primary))"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatRupiah(value)}
                    contentStyle={{ backgroundColor: 'oklch(var(--card))', border: '1px solid oklch(var(--border))' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center">
                <p className="text-muted-foreground">Belum ada data pengeluaran</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Transaksi Terbaru</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/transaksi' })}>
            Lihat Semua <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {transactionsLoading ? (
            <p className="text-center text-muted-foreground py-8">Memuat transaksi...</p>
          ) : recentTransactions.length > 0 ? (
            <div className="space-y-4">
              {recentTransactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                  <div>
                    <p className="font-medium">{tx.category}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(Number(tx.date) / 1000000).toLocaleDateString('id-ID')}
                    </p>
                    {tx.notes && <p className="text-sm text-muted-foreground">{tx.notes}</p>}
                  </div>
                  <div
                    className={`text-lg font-semibold ${
                      tx.transactionType === TransactionType.income ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {tx.transactionType === TransactionType.income ? '+' : '-'}
                    {formatRupiah(Number(tx.amount))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">Belum ada transaksi</p>
              <Button onClick={() => navigate({ to: '/transaksi' })}>Tambah Transaksi</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
