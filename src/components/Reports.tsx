import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart3, 
  TrendingUp, 
  Package, 
  Users, 
  Truck, 
  Calendar,
  Download,
  Eye,
  DollarSign,
  MapPin,
  Clock
} from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { fr } from 'date-fns/locale';

interface OrderStats {
  total: number;
  pending: number;
  confirmed: number;
  in_transit: number;
  delivered: number;
  cancelled: number;
  totalRevenue: number;
}

interface DailyStats {
  date: string;
  orders: number;
  revenue: number;
}

interface MonthlyStats {
  month: string;
  orders: number;
  revenue: number;
}

interface UserStats {
  total: number;
  clients: number;
  drivers: number;
  admins: number;
  active: number;
  locked: number;
}

interface VehicleStats {
  total: number;
  available: number;
  in_use: number;
  maintenance: number;
}

export default function Reports() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month');
  const [orderStats, setOrderStats] = useState<OrderStats>({
    total: 0,
    pending: 0,
    confirmed: 0,
    in_transit: 0,
    delivered: 0,
    cancelled: 0,
    totalRevenue: 0
  });
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    total: 0,
    clients: 0,
    drivers: 0,
    admins: 0,
    active: 0,
    locked: 0
  });
  const [vehicleStats, setVehicleStats] = useState<VehicleStats>({
    total: 0,
    available: 0,
    in_use: 0,
    maintenance: 0
  });

  useEffect(() => {
    if (profile?.role === 'super_admin' || profile?.role === 'admin') {
      fetchAllStats();
    }
  }, [profile, timeRange]);

  const fetchAllStats = async () => {
    setLoading(true);
    await Promise.all([
      fetchOrderStats(),
      fetchDailyStats(),
      fetchMonthlyStats(),
      fetchUserStats(),
      fetchVehicleStats()
    ]);
    setLoading(false);
  };

  const getDateRange = () => {
    const now = new Date();
    switch (timeRange) {
      case 'week':
        return { start: subDays(now, 7), end: now };
      case 'month':
        return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'year':
        return { start: startOfYear(now), end: endOfYear(now) };
      default:
        return { start: startOfMonth(now), end: endOfMonth(now) };
    }
  };

  const fetchOrderStats = async () => {
    try {
      const { start, end } = getDateRange();
      
      const { data: orders, error } = await supabase
        .from('orders')
        .select('status, price, created_at')
        .gte('created_at', start.toISOString())
        .lte('created_at', end.toISOString());

      if (error) throw error;

      const stats = orders?.reduce((acc, order) => {
        acc.total++;
        acc[order.status as keyof typeof acc]++;
        if (order.price) {
          acc.totalRevenue += order.price;
        }
        return acc;
      }, {
        total: 0,
        pending: 0,
        confirmed: 0,
        in_transit: 0,
        delivered: 0,
        cancelled: 0,
        totalRevenue: 0
      }) || {
        total: 0,
        pending: 0,
        confirmed: 0,
        in_transit: 0,
        delivered: 0,
        cancelled: 0,
        totalRevenue: 0
      };

      setOrderStats(stats);
    } catch (error) {
      console.error('Error fetching order stats:', error);
    }
  };

  const fetchDailyStats = async () => {
    try {
      const { start, end } = getDateRange();
      
      const { data: orders, error } = await supabase
        .from('orders')
        .select('created_at, price')
        .gte('created_at', start.toISOString())
        .lte('created_at', end.toISOString())
        .order('created_at');

      if (error) throw error;

      // Grouper par jour
      const dailyData: { [key: string]: { orders: number; revenue: number } } = {};
      
      orders?.forEach(order => {
        const day = format(new Date(order.created_at), 'yyyy-MM-dd');
        if (!dailyData[day]) {
          dailyData[day] = { orders: 0, revenue: 0 };
        }
        dailyData[day].orders++;
        if (order.price) {
          dailyData[day].revenue += order.price;
        }
      });

      const dailyStatsArray = Object.entries(dailyData).map(([date, stats]) => ({
        date: format(new Date(date), 'dd MMM', { locale: fr }),
        orders: stats.orders,
        revenue: stats.revenue
      }));

      setDailyStats(dailyStatsArray);
    } catch (error) {
      console.error('Error fetching daily stats:', error);
    }
  };

  const fetchMonthlyStats = async () => {
    try {
      const { data: orders, error } = await supabase
        .from('orders')
        .select('created_at, price')
        .gte('created_at', startOfYear(new Date()).toISOString())
        .order('created_at');

      if (error) throw error;

      // Grouper par mois
      const monthlyData: { [key: string]: { orders: number; revenue: number } } = {};
      
      orders?.forEach(order => {
        const month = format(new Date(order.created_at), 'yyyy-MM');
        if (!monthlyData[month]) {
          monthlyData[month] = { orders: 0, revenue: 0 };
        }
        monthlyData[month].orders++;
        if (order.price) {
          monthlyData[month].revenue += order.price;
        }
      });

      const monthlyStatsArray = Object.entries(monthlyData).map(([month, stats]) => ({
        month: format(new Date(month + '-01'), 'MMM yyyy', { locale: fr }),
        orders: stats.orders,
        revenue: stats.revenue
      }));

      setMonthlyStats(monthlyStatsArray);
    } catch (error) {
      console.error('Error fetching monthly stats:', error);
    }
  };

  const fetchUserStats = async () => {
    try {
      const { data: users, error } = await supabase
        .from('profiles')
        .select('role, account_status');

      if (error) throw error;

      const stats = users?.reduce((acc, user) => {
        acc.total++;
        if (user.role === 'client') acc.clients++;
        else if (user.role === 'driver' || user.role === 'chauffeur') acc.drivers++;
        else if (user.role === 'admin' || user.role === 'super_admin') acc.admins++;
        
        if (user.account_status === 'active') acc.active++;
        else if (user.account_status === 'locked') acc.locked++;
        
        return acc;
      }, {
        total: 0,
        clients: 0,
        drivers: 0,
        admins: 0,
        active: 0,
        locked: 0
      }) || {
        total: 0,
        clients: 0,
        drivers: 0,
        admins: 0,
        active: 0,
        locked: 0
      };

      setUserStats(stats);
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const fetchVehicleStats = async () => {
    try {
      const { data: vehicles, error } = await supabase
        .from('vehicles')
        .select('status');

      if (error) throw error;

      const stats = vehicles?.reduce((acc, vehicle) => {
        acc.total++;
        acc[vehicle.status as keyof typeof acc]++;
        return acc;
      }, {
        total: 0,
        available: 0,
        in_use: 0,
        maintenance: 0
      }) || {
        total: 0,
        available: 0,
        in_use: 0,
        maintenance: 0
      };

      setVehicleStats(stats);
    } catch (error) {
      console.error('Error fetching vehicle stats:', error);
    }
  };

  const exportData = async () => {
    // Simple export functionality - can be enhanced
    const data = {
      period: timeRange,
      generated_at: new Date().toISOString(),
      orders: orderStats,
      users: userStats,
      vehicles: vehicleStats,
      daily_breakdown: dailyStats,
      monthly_breakdown: monthlyStats
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport-${timeRange}-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid gap-6 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (profile?.role !== 'super_admin' && profile?.role !== 'admin') {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="text-center py-12">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">Accès Restreint</h3>
            <p className="text-muted-foreground">
              Vous n'avez pas les permissions nécessaires pour accéder aux rapports.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Rapports et Statistiques</h1>
          <p className="text-muted-foreground">
            Analysez les performances de votre activité de transport
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-48">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">7 derniers jours</SelectItem>
              <SelectItem value="month">Ce mois</SelectItem>
              <SelectItem value="year">Cette année</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={exportData} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        </div>
      </div>

      {/* Statistiques des Commandes */}
      <div>
        <h2 className="text-xl font-semibold mb-4">📦 Commandes</h2>
        <div className="grid gap-6 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Commandes</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orderStats.total}</div>
              <p className="text-xs text-muted-foreground">
                {timeRange === 'week' ? '7 derniers jours' : 
                 timeRange === 'month' ? 'Ce mois' : 'Cette année'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Livrées</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{orderStats.delivered}</div>
              <p className="text-xs text-muted-foreground">
                {orderStats.total > 0 ? Math.round((orderStats.delivered / orderStats.total) * 100) : 0}% du total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Transit</CardTitle>
              <MapPin className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{orderStats.in_transit}</div>
              <p className="text-xs text-muted-foreground">
                Actuellement en livraison
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Chiffre d'Affaires</CardTitle>
              <DollarSign className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {orderStats.totalRevenue.toLocaleString()} MAD
              </div>
              <p className="text-xs text-muted-foreground">
                Revenue généré
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Répartition des Statuts */}
      <Card>
        <CardHeader>
          <CardTitle>Répartition des Commandes par Statut</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-5">
            <div className="text-center">
              <Badge variant="outline" className="mb-2">En Attente</Badge>
              <div className="text-2xl font-bold text-orange-600">{orderStats.pending}</div>
            </div>
            <div className="text-center">
              <Badge variant="outline" className="mb-2">Confirmées</Badge>
              <div className="text-2xl font-bold text-blue-600">{orderStats.confirmed}</div>
            </div>
            <div className="text-center">
              <Badge variant="outline" className="mb-2">En Transit</Badge>
              <div className="text-2xl font-bold text-purple-600">{orderStats.in_transit}</div>
            </div>
            <div className="text-center">
              <Badge variant="outline" className="mb-2">Livrées</Badge>
              <div className="text-2xl font-bold text-green-600">{orderStats.delivered}</div>
            </div>
            <div className="text-center">
              <Badge variant="outline" className="mb-2">Annulées</Badge>
              <div className="text-2xl font-bold text-red-600">{orderStats.cancelled}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistiques des Utilisateurs */}
      <div>
        <h2 className="text-xl font-semibold mb-4">👥 Utilisateurs</h2>
        <div className="grid gap-6 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Utilisateurs</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userStats.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clients</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{userStats.clients}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Chauffeurs</CardTitle>
              <Truck className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{userStats.drivers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Administrateurs</CardTitle>
              <Users className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{userStats.admins}</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Statistiques des Véhicules */}
      <div>
        <h2 className="text-xl font-semibold mb-4">🚚 Véhicules</h2>
        <div className="grid gap-6 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Véhicules</CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vehicleStats.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Disponibles</CardTitle>
              <Truck className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{vehicleStats.available}</div>
              <p className="text-xs text-muted-foreground">
                {vehicleStats.total > 0 ? Math.round((vehicleStats.available / vehicleStats.total) * 100) : 0}% de la flotte
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Service</CardTitle>
              <Truck className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{vehicleStats.in_use}</div>
              <p className="text-xs text-muted-foreground">
                Actuellement utilisés
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
              <Truck className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{vehicleStats.maintenance}</div>
              <p className="text-xs text-muted-foreground">
                En maintenance
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Évolution Quotidienne */}
      {dailyStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Évolution Quotidienne</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dailyStats.map((day, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="font-medium">{day.date}</span>
                  <div className="flex space-x-4 text-sm">
                    <span className="flex items-center">
                      <Package className="h-4 w-4 mr-1 text-blue-600" />
                      {day.orders} commandes
                    </span>
                    <span className="flex items-center">
                      <DollarSign className="h-4 w-4 mr-1 text-green-600" />
                      {day.revenue.toLocaleString()} MAD
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Évolution Mensuelle */}
      {monthlyStats.length > 0 && timeRange === 'year' && (
        <Card>
          <CardHeader>
            <CardTitle>Évolution Mensuelle</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {monthlyStats.map((month, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="font-medium">{month.month}</span>
                  <div className="flex space-x-4 text-sm">
                    <span className="flex items-center">
                      <Package className="h-4 w-4 mr-1 text-blue-600" />
                      {month.orders} commandes
                    </span>
                    <span className="flex items-center">
                      <DollarSign className="h-4 w-4 mr-1 text-green-600" />
                      {month.revenue.toLocaleString()} MAD
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}