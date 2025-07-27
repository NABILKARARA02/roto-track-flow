import { useAuth } from '@/hooks/useAuth';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Package, 
  Truck, 
  Users, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  MapPin
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface DashboardStats {
  totalOrders: number;
  activeOrders: number;
  totalVehicles: number;
  activeVehicles: number;
  totalUsers: number;
  pendingOrders: number;
  deliveredOrders: number;
  inTransitOrders: number;
}

export default function Dashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    activeOrders: 0,
    totalVehicles: 0,
    activeVehicles: 0,
    totalUsers: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    inTransitOrders: 0
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [profile]);

  const fetchDashboardData = async () => {
    if (!profile) return;

    try {
      // Fetch orders based on user role
      let ordersQuery = supabase.from('orders').select('*');
      
      if (profile.role === 'client') {
        ordersQuery = ordersQuery.eq('client_id', profile.id);
      } else if (profile.role === 'driver') {
        ordersQuery = ordersQuery.eq('driver_id', profile.id);
      }

      const { data: orders } = await ordersQuery.order('created_at', { ascending: false });

      // Calculate stats based on role
      if (profile.role === 'admin') {
        const [
          { count: totalOrders },
          { count: totalVehicles },
          { count: totalUsers }
        ] = await Promise.all([
          supabase.from('orders').select('*', { count: 'exact', head: true }),
          supabase.from('vehicles').select('*', { count: 'exact', head: true }),
          supabase.from('profiles').select('*', { count: 'exact', head: true })
        ]);

        setStats({
          totalOrders: totalOrders || 0,
          activeOrders: orders?.filter(o => ['pending', 'confirmed', 'in_transit'].includes(o.status)).length || 0,
          totalVehicles: totalVehicles || 0,
          activeVehicles: orders?.filter(o => o.status === 'in_transit').length || 0,
          totalUsers: totalUsers || 0,
          pendingOrders: orders?.filter(o => o.status === 'pending').length || 0,
          deliveredOrders: orders?.filter(o => o.status === 'delivered').length || 0,
          inTransitOrders: orders?.filter(o => o.status === 'in_transit').length || 0
        });
      } else {
        setStats({
          totalOrders: orders?.length || 0,
          activeOrders: orders?.filter(o => ['pending', 'confirmed', 'in_transit'].includes(o.status)).length || 0,
          totalVehicles: 0,
          activeVehicles: 0,
          totalUsers: 0,
          pendingOrders: orders?.filter(o => o.status === 'pending').length || 0,
          deliveredOrders: orders?.filter(o => o.status === 'delivered').length || 0,
          inTransitOrders: orders?.filter(o => o.status === 'in_transit').length || 0
        });
      }

      setRecentOrders(orders?.slice(0, 5) || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
    
    setLoading(false);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'En attente', variant: 'secondary' as const, icon: Clock },
      confirmed: { label: 'Confirmée', variant: 'default' as const, icon: CheckCircle },
      in_transit: { label: 'En transit', variant: 'default' as const, icon: MapPin },
      delivered: { label: 'Livrée', variant: 'default' as const, icon: CheckCircle },
      cancelled: { label: 'Annulée', variant: 'destructive' as const, icon: AlertCircle }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center space-x-1">
        <Icon className="h-3 w-3" />
        <span>{config.label}</span>
      </Badge>
    );
  };

  const getRoleBasedGreeting = () => {
    const greetings = {
      admin: "Tableau de bord administrateur",
      driver: "Tableau de bord conducteur", 
      client: "Tableau de bord client"
    };
    return greetings[profile?.role || 'client'];
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{getRoleBasedGreeting()}</h1>
        <p className="text-muted-foreground">
          Bienvenue, {profile?.full_name}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {profile?.role === 'admin' ? 'Total Commandes' : 'Mes Commandes'}
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeOrders} actives
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Transit</CardTitle>
            <MapPin className="h-4 w-4 text-transport-blue" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-transport-blue">{stats.inTransitOrders}</div>
            <p className="text-xs text-muted-foreground">
              En cours de livraison
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Livrées</CardTitle>
            <CheckCircle className="h-4 w-4 text-transport-green" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-transport-green">{stats.deliveredOrders}</div>
            <p className="text-xs text-muted-foreground">
              Terminées avec succès
            </p>
          </CardContent>
        </Card>

        {profile?.role === 'admin' && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Utilisateurs</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                Actifs dans le système
              </p>
            </CardContent>
          </Card>
        )}

        {profile?.role !== 'admin' && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Attente</CardTitle>
              <Clock className="h-4 w-4 text-transport-orange" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-transport-orange">{stats.pendingOrders}</div>
              <p className="text-xs text-muted-foreground">
                En attente de traitement
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Commandes Récentes
            <Button variant="outline" size="sm">
              Voir tout
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucune commande récente</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">
                      {order.pickup_address} → {order.delivery_address}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {order.description || 'Aucune description'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div className="text-right space-y-2">
                    {getStatusBadge(order.status)}
                    {order.price && (
                      <p className="text-sm font-medium">
                        {order.price} MAD
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}