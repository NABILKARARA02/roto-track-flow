import { useAuth } from '@/hooks/useAuth';
import { useDriverOrders } from '@/hooks/useDriverOrders';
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
  MapPin,
  Car
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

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
  const driverData = useDriverOrders();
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
      if (profile.role === 'driver') {
        // Pour les chauffeurs, utiliser les données du hook useDriverOrders
        const orders = driverData.assignedOrders;
        setStats({
          totalOrders: orders.length,
          activeOrders: orders.filter(o => ['confirmed', 'in_transit'].includes(o.status)).length,
          totalVehicles: 0,
          activeVehicles: 0,
          totalUsers: 0,
          pendingOrders: driverData.availableOrders.length,
          deliveredOrders: orders.filter(o => o.status === 'delivered').length,
          inTransitOrders: orders.filter(o => o.status === 'in_transit').length
        });
        setRecentOrders(orders.slice(0, 5));
        setLoading(driverData.loading);
        return;
      }

      let ordersQuery = supabase.from('orders').select('*');
      
      if (profile.role === 'client') {
        ordersQuery = ordersQuery.eq('client_id', profile.id);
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

      {/* Section spéciale pour les chauffeurs */}
      {profile?.role === 'driver' && (
        <>
          {/* Informations du véhicule */}
          {driverData.driverVehicle && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Car className="h-5 w-5" />
                  <span>Mon Véhicule</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{driverData.driverVehicle.brand} {driverData.driverVehicle.model}</p>
                    <p className="text-sm text-muted-foreground">
                      Capacité: {driverData.driverVehicle.capacity_kg} kg
                    </p>
                  </div>
                  <Badge variant={driverData.driverVehicle.status === 'available' ? 'default' : 'secondary'}>
                    {driverData.driverVehicle.status === 'available' ? 'Disponible' : 'En service'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Localisation actuelle */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>Ma Zone Actuelle</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="font-medium">{profile.ville_actuelle || 'Non définie'}</p>
                <Badge variant={profile.statut_disponibilite === 'disponible' ? 'default' : 'secondary'}>
                  {profile.statut_disponibilite === 'disponible' ? 'Disponible' : 
                   profile.statut_disponibilite === 'en_livraison' ? 'En livraison' : 'Hors service'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Commandes disponibles dans la zone */}
          {driverData.availableOrders.length > 0 && profile.statut_disponibilite === 'disponible' && (
            <Card>
              <CardHeader>
                <CardTitle>Commandes Disponibles dans {profile.ville_actuelle}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Commandes compatibles avec votre véhicule ({driverData.driverVehicle?.capacity_kg}kg max)
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {driverData.availableOrders.map((order) => (
                    <div key={order.id} className="p-4 border rounded-lg space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <p className="font-medium">
                            {order.pickup_address} → {order.delivery_address}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {order.description || 'Aucune description'}
                          </p>
                          <div className="flex space-x-4 text-xs text-muted-foreground">
                            <span>Poids: {order.weight_kg}kg</span>
                            <span>Prix: {order.price} MAD</span>
                          </div>
                        </div>
                        <Button 
                          size="sm"
                          onClick={async () => {
                            const { error } = await driverData.acceptOrder(order.id);
                            if (error) {
                              toast({
                                title: "Erreur",
                                description: error,
                                variant: "destructive",
                              });
                            } else {
                              toast({
                                title: "Commande acceptée",
                                description: "La commande a été assignée avec succès.",
                              });
                            }
                          }}
                        >
                          Accepter
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            {profile?.role === 'driver' ? 'Mes Commandes Assignées' : 'Commandes Récentes'}
            <Button variant="outline" size="sm">
              Voir tout
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{profile?.role === 'driver' ? 'Aucune commande assignée' : 'Aucune commande récente'}</p>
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
                    <div className="flex space-x-4 text-xs text-muted-foreground">
                      <span>{new Date(order.created_at).toLocaleDateString('fr-FR')}</span>
                      {order.weight_kg && <span>Poids: {order.weight_kg}kg</span>}
                    </div>
                  </div>
                  <div className="text-right space-y-2">
                    {getStatusBadge(order.status)}
                    {order.price && (
                      <p className="text-sm font-medium">
                        {order.price} MAD
                      </p>
                    )}
                    {profile?.role === 'driver' && order.status === 'in_transit' && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={async () => {
                          const { error } = await driverData.completeOrder(order.id);
                          if (error) {
                            toast({
                              title: "Erreur",
                              description: error,
                              variant: "destructive",
                            });
                          } else {
                            toast({
                              title: "Livraison terminée",
                              description: "La commande a été marquée comme livrée.",
                            });
                          }
                        }}
                      >
                        Marquer livrée
                      </Button>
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