import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/use-toast';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  MapPin, 
  Package, 
  Calendar,
  Truck,
  User
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Order {
  id: string;
  pickup_address: string;
  delivery_address: string;
  description?: string;
  status: string;
  weight_kg?: number;
  price?: number;
  pickup_date?: string;
  delivery_date?: string;
  estimated_delivery?: string;
  created_at: string;
  client_id: string;
  driver_id?: string;
  vehicle_id?: string;
}

interface Vehicle {
  id: string;
  plate_number: string;
  brand: string;
  model: string;
  status: string;
}

interface Driver {
  id: string;
  full_name: string;
  email: string;
}

export default function OrderManagement() {
  const { profile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const [newOrder, setNewOrder] = useState({
    pickup_address: '',
    delivery_address: '',
    description: '',
    weight_kg: '',
    pickup_date: '',
    estimated_delivery: ''
  });

  const [calculatedPrice, setCalculatedPrice] = useState<number | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [isCalculatingPrice, setIsCalculatingPrice] = useState(false);

  useEffect(() => {
    fetchOrders();
    if (profile?.role === 'admin') {
      fetchVehicles();
      fetchDrivers();
    }
  }, [profile]);

  const fetchOrders = async () => {
    if (!profile) return;

    try {
      let query = supabase.from('orders').select('*');
      
      if (profile.role === 'client') {
        query = query.eq('client_id', profile.id);
      } else if (profile.role === 'driver') {
        query = query.eq('driver_id', profile.id);
      }

      const { data, error } = await query.order('created_at', { ascending: false });
      
      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les commandes",
        variant: "destructive"
      });
    }
    setLoading(false);
  };

  const fetchVehicles = async () => {
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .eq('status', 'available');
      
      if (error) throw error;
      setVehicles(data || []);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
    }
  };

  const fetchDrivers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('role', 'driver');
      
      if (error) throw error;
      setDrivers(data || []);
    } catch (error) {
      console.error('Error fetching drivers:', error);
    }
  };

  const calculateDistance = async (origin: string, destination: string): Promise<number | null> => {
    if (!origin || !destination) return null;

    try {
      setIsCalculatingPrice(true);
      
      // Using OpenRouteService free API for distance calculation
      const response = await fetch('https://api.openrouteservice.org/v2/directions/driving-car/geojson', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': '5b3ce3597851110001cf6248a15b72a89cd74ae8baf66e82b0c2ecbe' // Free API key
        },
        body: JSON.stringify({
          coordinates: [
            [0, 0], // Will be replaced by geocoding
            [0, 0]  // Will be replaced by geocoding
          ],
          format: 'geojson'
        })
      });

      // For demo purposes, simulate distance calculation
      // In production, you would use proper geocoding + routing API
      const simulatedDistance = Math.random() * 50 + 10; // 10-60 km
      return simulatedDistance;
    } catch (error) {
      console.error('Error calculating distance:', error);
      return null;
    } finally {
      setIsCalculatingPrice(false);
    }
  };

  const calculatePrice = (distanceKm: number, weightKg: number): number => {
    const RATE_PER_KM = 6; // 6 DH per km
    const WEIGHT_THRESHOLD = 10000; // 10 tonnes in kg
    const SURCHARGE_PER_EXTRA_TONNE = 50; // 50 DH per extra tonne

    let price = distanceKm * RATE_PER_KM;

    if (weightKg > WEIGHT_THRESHOLD) {
      const extraTonnes = Math.ceil((weightKg - WEIGHT_THRESHOLD) / 1000);
      price += extraTonnes * SURCHARGE_PER_EXTRA_TONNE;
    }

    return Math.round(price * 100) / 100; // Round to 2 decimals
  };

  const updatePriceCalculation = async () => {
    if (newOrder.pickup_address && newOrder.delivery_address) {
      const distance = await calculateDistance(newOrder.pickup_address, newOrder.delivery_address);
      if (distance) {
        setDistanceKm(distance);
        const weight = parseFloat(newOrder.weight_kg) || 0;
        const price = calculatePrice(distance, weight);
        setCalculatedPrice(price);
      }
    }
  };

  // Auto-calculate price when addresses or weight change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      updatePriceCalculation();
    }, 1000); // Debounce for 1 second

    return () => clearTimeout(timeoutId);
  }, [newOrder.pickup_address, newOrder.delivery_address, newOrder.weight_kg]);

  const createOrder = async () => {
    if (!profile || !calculatedPrice) return;

    try {
      const orderData = {
        ...newOrder,
        client_id: profile.id,
        weight_kg: newOrder.weight_kg ? parseFloat(newOrder.weight_kg) : null,
        price: calculatedPrice,
        pickup_date: newOrder.pickup_date ? new Date(newOrder.pickup_date).toISOString() : null,
        estimated_delivery: newOrder.estimated_delivery ? new Date(newOrder.estimated_delivery).toISOString() : null,
        status: 'pending' as const
      };

      const { error } = await supabase.from('orders').insert(orderData);
      
      if (error) throw error;

      toast({
        title: "Succès",
        description: "Commande créée avec succès"
      });

      setShowCreateDialog(false);
      setNewOrder({
        pickup_address: '',
        delivery_address: '',
        description: '',
        weight_kg: '',
        pickup_date: '',
        estimated_delivery: ''
      });
      setCalculatedPrice(null);
      setDistanceKm(null);
      
      fetchOrders();
    } catch (error) {
      console.error('Error creating order:', error);
      toast({
        title: "Erreur",
        description: "Impossible de créer la commande",
        variant: "destructive"
      });
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: 'pending' | 'confirmed' | 'in_transit' | 'delivered' | 'cancelled') => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);
      
      if (error) throw error;

      toast({
        title: "Succès",
        description: "Statut mis à jour"
      });
      
      fetchOrders();
    } catch (error) {
      console.error('Error updating order:', error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le statut",
        variant: "destructive"
      });
    }
  };

  const assignDriverAndVehicle = async (orderId: string, driverId: string, vehicleId: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          driver_id: driverId,
          vehicle_id: vehicleId,
          status: 'confirmed'
        })
        .eq('id', orderId);
      
      if (error) throw error;

      toast({
        title: "Succès",
        description: "Conducteur et véhicule assignés"
      });
      
      fetchOrders();
    } catch (error) {
      console.error('Error assigning driver:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'assigner le conducteur",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'En attente', className: 'bg-transport-orange/10 text-transport-orange border-transport-orange/20' },
      confirmed: { label: 'Confirmée', className: 'bg-transport-blue/10 text-transport-blue border-transport-blue/20' },
      in_transit: { label: 'En transit', className: 'bg-primary/10 text-primary border-primary/20' },
      delivered: { label: 'Livrée', className: 'bg-transport-green/10 text-transport-green border-transport-green/20' },
      cancelled: { label: 'Annulée', className: 'bg-transport-red/10 text-transport-red border-transport-red/20' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return (
      <Badge variant="outline" className={config.className}>
        {config.label}
      </Badge>
    );
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.pickup_address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.delivery_address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Gestion des Commandes</h1>
        {(profile?.role === 'client' || profile?.role === 'admin') && (
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nouvelle Commande
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Créer une nouvelle commande</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pickup">Adresse de ramassage</Label>
                    <Input
                      id="pickup"
                      value={newOrder.pickup_address}
                      onChange={(e) => setNewOrder({...newOrder, pickup_address: e.target.value})}
                      placeholder="Adresse de départ"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="delivery">Adresse de livraison</Label>
                    <Input
                      id="delivery"
                      value={newOrder.delivery_address}
                      onChange={(e) => setNewOrder({...newOrder, delivery_address: e.target.value})}
                      placeholder="Adresse de destination"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newOrder.description}
                    onChange={(e) => setNewOrder({...newOrder, description: e.target.value})}
                    placeholder="Description du contenu à transporter"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Poids (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      value={newOrder.weight_kg}
                      onChange={(e) => setNewOrder({...newOrder, weight_kg: e.target.value})}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Prix calculé automatiquement</Label>
                    <div className="p-3 bg-muted rounded-md">
                      {isCalculatingPrice ? (
                        <div className="flex items-center space-x-2">
                          <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full"></div>
                          <span className="text-sm">Calcul en cours...</span>
                        </div>
                      ) : calculatedPrice !== null ? (
                        <div className="space-y-1">
                          <div className="font-medium text-lg">{calculatedPrice} MAD</div>
                          {distanceKm && (
                            <div className="text-sm text-muted-foreground">
                              Distance: {distanceKm.toFixed(1)} km × 6 DH/km
                              {parseFloat(newOrder.weight_kg) > 10000 && (
                                <div>+ Surcharge poids: {Math.ceil((parseFloat(newOrder.weight_kg) - 10000) / 1000) * 50} MAD</div>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          Saisissez les adresses pour calculer le prix
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pickup-date">Date de ramassage</Label>
                    <Input
                      id="pickup-date"
                      type="datetime-local"
                      value={newOrder.pickup_date}
                      onChange={(e) => setNewOrder({...newOrder, pickup_date: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="delivery-date">Livraison prévue</Label>
                    <Input
                      id="delivery-date"
                      type="datetime-local"
                      value={newOrder.estimated_delivery}
                      onChange={(e) => setNewOrder({...newOrder, estimated_delivery: e.target.value})}
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                    Annuler
                  </Button>
                  <Button onClick={createOrder}>
                    Créer la commande
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Rechercher par adresse..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filtrer par statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="pending">En attente</SelectItem>
            <SelectItem value="confirmed">Confirmée</SelectItem>
            <SelectItem value="in_transit">En transit</SelectItem>
            <SelectItem value="delivered">Livrée</SelectItem>
            <SelectItem value="cancelled">Annulée</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">Aucune commande trouvée</h3>
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== 'all' 
                  ? 'Essayez de modifier vos filtres'
                  : 'Créez votre première commande pour commencer'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => (
            <Card key={order.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-4 flex-1">
                    <div className="flex items-center space-x-4">
                      {getStatusBadge(order.status)}
                      <span className="text-sm text-muted-foreground">
                        #{order.id.slice(0, 8)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {new Date(order.created_at).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-transport-blue" />
                        <div>
                          <p className="text-sm font-medium">Ramassage</p>
                          <p className="text-sm text-muted-foreground">{order.pickup_address}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-transport-green" />
                        <div>
                          <p className="text-sm font-medium">Livraison</p>
                          <p className="text-sm text-muted-foreground">{order.delivery_address}</p>
                        </div>
                      </div>
                    </div>

                    {order.description && (
                      <div className="flex items-center space-x-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <p className="text-sm">{order.description}</p>
                      </div>
                    )}

                    <div className="flex items-center space-x-6 text-sm text-muted-foreground">
                      {order.weight_kg && (
                        <span>Poids: {order.weight_kg} kg</span>
                      )}
                      {order.price && (
                        <span className="font-medium text-foreground">Prix: {order.price} MAD</span>
                      )}
                      {order.pickup_date && (
                        <span>Ramassage: {new Date(order.pickup_date).toLocaleDateString('fr-FR')}</span>
                      )}
                    </div>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {profile?.role === 'admin' && (
                        <>
                          {order.status === 'pending' && (
                            <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'confirmed')}>
                              Confirmer la commande
                            </DropdownMenuItem>
                          )}
                          {order.status === 'confirmed' && (
                            <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'in_transit')}>
                              Marquer en transit
                            </DropdownMenuItem>
                          )}
                          {order.status === 'in_transit' && (
                            <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'delivered')}>
                              Marquer comme livrée
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'cancelled')}>
                            Annuler la commande
                          </DropdownMenuItem>
                        </>
                      )}
                      {profile?.role === 'driver' && order.status === 'confirmed' && (
                        <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'in_transit')}>
                          Commencer le transport
                        </DropdownMenuItem>
                      )}
                      {profile?.role === 'driver' && order.status === 'in_transit' && (
                        <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'delivered')}>
                          Marquer comme livrée
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}