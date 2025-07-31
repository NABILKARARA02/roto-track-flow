import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus, MapPin, Truck, Users, Settings, Lock } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface SavedAddress {
  id: string;
  label: string;
  address: string;
  city: string;
}

export function RoleSpecificSection() {
  const { profile, user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  // Client-specific state
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [newAddress, setNewAddress] = useState({ label: "", address: "", city: "" });

  // Driver-specific state
  const [driverStatus, setDriverStatus] = useState(profile?.statut_disponibilite || 'disponible');
  const [currentCity, setCurrentCity] = useState(profile?.ville_actuelle || '');

  // Admin-specific state
  const [adminStats, setAdminStats] = useState({
    totalUsers: 0,
    activeOrders: 0,
    vehiclesInUse: 0,
  });

  useEffect(() => {
    if (profile?.role === 'client') {
      loadSavedAddresses();
    } else if (profile?.role === 'admin') {
      loadAdminStats();
    }
  }, [profile?.role]);

  const loadSavedAddresses = async () => {
    // In a real app, this would load from database
    const saved = localStorage.getItem(`saved_addresses_${user?.id}`);
    if (saved) {
      setSavedAddresses(JSON.parse(saved));
    }
  };

  const loadAdminStats = async () => {
    try {
      const [usersCount, ordersCount, vehiclesCount] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('id', { count: 'exact', head: true }).in('status', ['pending', 'confirmed', 'in_transit']),
        supabase.from('vehicles').select('id', { count: 'exact', head: true }).eq('status', 'in_use'),
      ]);

      setAdminStats({
        totalUsers: usersCount.count || 0,
        activeOrders: ordersCount.count || 0,
        vehiclesInUse: vehiclesCount.count || 0,
      });
    } catch (error) {
      console.error('Error loading admin stats:', error);
    }
  };

  const addSavedAddress = () => {
    if (!newAddress.label || !newAddress.address || !newAddress.city) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs.",
        variant: "destructive",
      });
      return;
    }

    const address: SavedAddress = {
      id: Date.now().toString(),
      ...newAddress,
    };

    const updated = [...savedAddresses, address];
    setSavedAddresses(updated);
    localStorage.setItem(`saved_addresses_${user?.id}`, JSON.stringify(updated));
    
    setNewAddress({ label: "", address: "", city: "" });
    toast({
      title: "Succès",
      description: "Adresse ajoutée avec succès.",
    });
  };

  const removeSavedAddress = (id: string) => {
    const updated = savedAddresses.filter(addr => addr.id !== id);
    setSavedAddresses(updated);
    localStorage.setItem(`saved_addresses_${user?.id}`, JSON.stringify(updated));
    
    toast({
      title: "Succès",
      description: "Adresse supprimée.",
    });
  };

  const updateDriverStatus = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          statut_disponibilite: driverStatus,
          ville_actuelle: currentCity,
        })
        .eq('id', user.id);

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Votre statut a été mis à jour.",
      });
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la mise à jour.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (profile?.role === 'client') {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MapPin className="h-4 w-4" />
              <span>Adresses sauvegardées</span>
            </CardTitle>
            <CardDescription>
              Gérez vos adresses de livraison fréquentes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Add new address */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Input
                placeholder="Nom (ex: Maison)"
                value={newAddress.label}
                onChange={(e) => setNewAddress({...newAddress, label: e.target.value})}
              />
              <Input
                placeholder="Adresse complète"
                value={newAddress.address}
                onChange={(e) => setNewAddress({...newAddress, address: e.target.value})}
              />
              <div className="flex space-x-2">
                <Input
                  placeholder="Ville"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                />
                <Button onClick={addSavedAddress} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Saved addresses list */}
            <div className="space-y-2">
              {savedAddresses.map((address) => (
                <div key={address.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">{address.label}</div>
                    <div className="text-sm text-muted-foreground">
                      {address.address}, {address.city}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeSavedAddress(address.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              
              {savedAddresses.length === 0 && (
                <div className="text-center py-4 text-muted-foreground">
                  Aucune adresse sauvegardée
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (profile?.role === 'driver') {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Truck className="h-4 w-4" />
              <span>Statut du chauffeur</span>
            </CardTitle>
            <CardDescription>
              Mettez à jour votre disponibilité et votre localisation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Statut de disponibilité</Label>
                <Select value={driverStatus} onValueChange={setDriverStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="disponible">
                      <Badge variant="default" className="mr-2">●</Badge>
                      Disponible
                    </SelectItem>
                    <SelectItem value="en_livraison">
                      <Badge variant="secondary" className="mr-2">●</Badge>
                      En livraison
                    </SelectItem>
                    <SelectItem value="pause">
                      <Badge variant="outline" className="mr-2">●</Badge>
                      En pause
                    </SelectItem>
                    <SelectItem value="hors_service">
                      <Badge variant="destructive" className="mr-2">●</Badge>
                      Hors service
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Ville actuelle</Label>
                <Input
                  placeholder="Votre ville actuelle"
                  value={currentCity}
                  onChange={(e) => setCurrentCity(e.target.value)}
                />
              </div>
            </div>

            <Button onClick={updateDriverStatus} disabled={loading}>
              {loading ? "Mise à jour..." : "Mettre à jour le statut"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (profile?.role === 'admin') {
    return (
      <div className="space-y-6">
        {/* Admin Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Utilisateurs</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{adminStats.totalUsers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Commandes Actives</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{adminStats.activeOrders}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Véhicules en Service</CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{adminStats.vehiclesInUse}</div>
            </CardContent>
          </Card>
        </div>

        {/* Admin Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Lock className="h-4 w-4" />
              <span>Actions administratives</span>
            </CardTitle>
            <CardDescription>
              Accès aux fonctionnalités d'administration système
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button variant="outline" onClick={loadAdminStats}>
                <Settings className="h-4 w-4 mr-2" />
                Actualiser les statistiques
              </Button>
              
              <Button variant="outline" disabled>
                <Users className="h-4 w-4 mr-2" />
                Gérer les utilisateurs
              </Button>
            </div>
            
            <div className="text-sm text-muted-foreground">
              <p>🔒 <strong>Restrictions de sécurité actives:</strong></p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Impossibilité de modifier son propre rôle</li>
                <li>Suppression de compte via support uniquement</li>
                <li>Accès aux données utilisateur strictement contrôlé</li>
                <li>Audit de toutes les actions administratives</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="text-center py-8 text-muted-foreground">
      Aucun paramètre spécifique disponible pour votre rôle.
    </div>
  );
}