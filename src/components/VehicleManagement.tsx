import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/use-toast';
import { 
  Truck, 
  Search, 
  Filter, 
  MoreVertical, 
  Plus, 
  MapPin,
  Calendar,
  Weight,
  Settings as SettingsIcon,
  User
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Vehicle {
  id: string;
  plate_number: string;
  brand: string;
  model: string;
  year?: number | null;
  capacity_kg?: number | null;
  status: string;
  driver_id?: string | null;
  mileage?: number | null;
  last_maintenance_date?: string | null;
  next_maintenance_date?: string | null;
  created_at: string;
  updated_at?: string;
  current_location?: unknown;
}

interface Driver {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  ville_actuelle?: string;
  statut_disponibilite?: string;
}

export default function VehicleManagement() {
  const { profile } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [assignDialog, setAssignDialog] = useState<{
    open: boolean;
    vehicle: Vehicle | null;
  }>({ open: false, vehicle: null });
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    vehicle: Vehicle | null;
  }>({ open: false, vehicle: null });

  const [newVehicle, setNewVehicle] = useState({
    plate_number: '',
    brand: '',
    model: '',
    year: '',
    capacity_kg: '',
    status: 'available' as const,
    mileage: '',
    last_maintenance_date: '',
    next_maintenance_date: ''
  });

  useEffect(() => {
    if (profile?.role === 'super_admin' || profile?.role === 'admin') {
      fetchVehicles();
      fetchDrivers();
    }
  }, [profile]);

  const fetchVehicles = async () => {
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setVehicles(data || []);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les véhicules",
        variant: "destructive"
      });
    }
    setLoading(false);
  };

  const fetchDrivers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, phone, ville_actuelle, statut_disponibilite')
        .eq('role', 'driver');
      
      if (error) throw error;
      setDrivers(data || []);
    } catch (error) {
      console.error('Error fetching drivers:', error);
    }
  };

  const createVehicle = async () => {
    try {
      const vehicleData = {
        ...newVehicle,
        year: newVehicle.year ? parseInt(newVehicle.year) : null,
        capacity_kg: newVehicle.capacity_kg ? parseFloat(newVehicle.capacity_kg) : null,
        mileage: newVehicle.mileage ? parseFloat(newVehicle.mileage) : null,
        last_maintenance_date: newVehicle.last_maintenance_date || null,
        next_maintenance_date: newVehicle.next_maintenance_date || null
      };

      const { error } = await supabase.from('vehicles').insert(vehicleData);
      
      if (error) throw error;

      toast({
        title: "Succès",
        description: "Véhicule créé avec succès"
      });

      setShowCreateDialog(false);
      resetForm();
      fetchVehicles();
    } catch (error: any) {
      console.error('Error creating vehicle:', error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible de créer le véhicule",
        variant: "destructive"
      });
    }
  };

  const updateVehicle = async () => {
    if (!editingVehicle) return;

    try {
      const vehicleData = {
        ...newVehicle,
        year: newVehicle.year ? parseInt(newVehicle.year) : null,
        capacity_kg: newVehicle.capacity_kg ? parseFloat(newVehicle.capacity_kg) : null,
        mileage: newVehicle.mileage ? parseFloat(newVehicle.mileage) : null,
        last_maintenance_date: newVehicle.last_maintenance_date || null,
        next_maintenance_date: newVehicle.next_maintenance_date || null
      };

      const { error } = await supabase
        .from('vehicles')
        .update(vehicleData)
        .eq('id', editingVehicle.id);
      
      if (error) throw error;

      toast({
        title: "Succès",
        description: "Véhicule mis à jour avec succès"
      });

      setEditingVehicle(null);
      resetForm();
      fetchVehicles();
    } catch (error: any) {
      console.error('Error updating vehicle:', error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible de mettre à jour le véhicule",
        variant: "destructive"
      });
    }
  };

  const deleteVehicle = async (vehicleId: string) => {
    try {
      const { error } = await supabase
        .from('vehicles')
        .delete()
        .eq('id', vehicleId);
      
      if (error) throw error;

      toast({
        title: "Succès",
        description: "Véhicule supprimé avec succès"
      });

      fetchVehicles();
    } catch (error: any) {
      console.error('Error deleting vehicle:', error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible de supprimer le véhicule",
        variant: "destructive"
      });
    }
  };

  const assignDriver = async (vehicleId: string, driverId: string | null) => {
    try {
      const { error } = await supabase
        .from('vehicles')
        .update({ driver_id: driverId })
        .eq('id', vehicleId);
      
      if (error) throw error;

      toast({
        title: "Succès",
        description: driverId ? "Chauffeur assigné avec succès" : "Chauffeur désassigné avec succès"
      });

      fetchVehicles();
    } catch (error: any) {
      console.error('Error assigning driver:', error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible d'assigner le chauffeur",
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setNewVehicle({
      plate_number: '',
      brand: '',
      model: '',
      year: '',
      capacity_kg: '',
      status: 'available',
      mileage: '',
      last_maintenance_date: '',
      next_maintenance_date: ''
    });
  };

  const loadVehicleForEdit = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setNewVehicle({
      plate_number: vehicle.plate_number,
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year?.toString() || '',
      capacity_kg: vehicle.capacity_kg?.toString() || '',
      status: vehicle.status as any,
      mileage: vehicle.mileage?.toString() || '',
      last_maintenance_date: vehicle.last_maintenance_date || '',
      next_maintenance_date: vehicle.next_maintenance_date || ''
    });
    setShowCreateDialog(true);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      available: { label: 'Disponible', className: 'bg-green-100 text-green-800 border-green-200' },
      in_use: { label: 'En service', className: 'bg-blue-100 text-blue-800 border-blue-200' },
      maintenance: { label: 'Maintenance', className: 'bg-orange-100 text-orange-800 border-orange-200' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.available;
    
    return (
      <Badge variant="outline" className={config.className}>
        {config.label}
      </Badge>
    );
  };

  const getDriverName = (driverId: string | undefined) => {
    if (!driverId) return 'Non assigné';
    const driver = drivers.find(d => d.id === driverId);
    return driver?.full_name || 'Chauffeur inconnu';
  };

  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch = 
      vehicle.plate_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.model.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || vehicle.status === statusFilter;
    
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

  if (profile?.role !== 'super_admin' && profile?.role !== 'admin') {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="text-center py-12">
            <Truck className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">Accès Restreint</h3>
            <p className="text-muted-foreground">
              Vous n'avez pas les permissions nécessaires pour accéder à cette section.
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
          <h1 className="text-3xl font-bold">Gestion des Véhicules</h1>
          <p className="text-muted-foreground">
            Gérez votre flotte de véhicules et leurs affectations
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={(open) => {
          setShowCreateDialog(open);
          if (!open) {
            setEditingVehicle(null);
            resetForm();
          }
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouveau Véhicule
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingVehicle ? 'Modifier le véhicule' : 'Ajouter un nouveau véhicule'}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="plate">Immatriculation *</Label>
                  <Input
                    id="plate"
                    value={newVehicle.plate_number}
                    onChange={(e) => setNewVehicle({...newVehicle, plate_number: e.target.value})}
                    placeholder="123-A-45"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Statut</Label>
                  <Select 
                    value={newVehicle.status} 
                    onValueChange={(value: any) => setNewVehicle({...newVehicle, status: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Disponible</SelectItem>
                      <SelectItem value="in_use">En service</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="brand">Marque *</Label>
                  <Input
                    id="brand"
                    value={newVehicle.brand}
                    onChange={(e) => setNewVehicle({...newVehicle, brand: e.target.value})}
                    placeholder="Mercedes, Volvo, etc."
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model">Modèle *</Label>
                  <Input
                    id="model"
                    value={newVehicle.model}
                    onChange={(e) => setNewVehicle({...newVehicle, model: e.target.value})}
                    placeholder="Actros, FH, etc."
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="year">Année</Label>
                  <Input
                    id="year"
                    type="number"
                    value={newVehicle.year}
                    onChange={(e) => setNewVehicle({...newVehicle, year: e.target.value})}
                    placeholder="2020"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capacity">Capacité (kg)</Label>
                  <Input
                    id="capacity"
                    type="number"
                    value={newVehicle.capacity_kg}
                    onChange={(e) => setNewVehicle({...newVehicle, capacity_kg: e.target.value})}
                    placeholder="25000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mileage">Kilométrage</Label>
                  <Input
                    id="mileage"
                    type="number"
                    value={newVehicle.mileage}
                    onChange={(e) => setNewVehicle({...newVehicle, mileage: e.target.value})}
                    placeholder="150000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="last-maintenance">Dernière maintenance</Label>
                  <Input
                    id="last-maintenance"
                    type="date"
                    value={newVehicle.last_maintenance_date}
                    onChange={(e) => setNewVehicle({...newVehicle, last_maintenance_date: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="next-maintenance">Prochaine maintenance</Label>
                  <Input
                    id="next-maintenance"
                    type="date"
                    value={newVehicle.next_maintenance_date}
                    onChange={(e) => setNewVehicle({...newVehicle, next_maintenance_date: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => {
                  setShowCreateDialog(false);
                  setEditingVehicle(null);
                  resetForm();
                }}>
                  Annuler
                </Button>
                <Button onClick={editingVehicle ? updateVehicle : createVehicle}>
                  {editingVehicle ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistiques */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Véhicules</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vehicles.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Disponibles</CardTitle>
            <Truck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {vehicles.filter(v => v.status === 'available').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Service</CardTitle>
            <Truck className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {vehicles.filter(v => v.status === 'in_use').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
            <Truck className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {vehicles.filter(v => v.status === 'maintenance').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Rechercher par immatriculation, marque..."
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
            <SelectItem value="available">Disponible</SelectItem>
            <SelectItem value="in_use">En service</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Liste des véhicules */}
      <Card>
        <CardContent className="p-0">
          <div className="space-y-0">
            {filteredVehicles.map((vehicle) => (
              <div key={vehicle.id} className="flex items-center justify-between p-6 border-b last:border-b-0">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-muted rounded-lg">
                    <Truck className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <p className="font-medium">{vehicle.plate_number}</p>
                      {getStatusBadge(vehicle.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {vehicle.brand} {vehicle.model} {vehicle.year && `(${vehicle.year})`}
                    </p>
                    <div className="flex space-x-4 text-xs text-muted-foreground mt-1">
                      {vehicle.capacity_kg && (
                        <span className="flex items-center">
                          <Weight className="h-3 w-3 mr-1" />
                          {vehicle.capacity_kg.toLocaleString()} kg
                        </span>
                      )}
                      {vehicle.mileage && (
                        <span>🛣️ {vehicle.mileage.toLocaleString()} km</span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 mt-1">
                      <User className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {getDriverName(vehicle.driver_id)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setAssignDialog({ open: true, vehicle })}
                  >
                    <User className="h-4 w-4 mr-1" />
                    Assigner
                  </Button>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => loadVehicleForEdit(vehicle)}>
                        <SettingsIcon className="h-4 w-4 mr-2" />
                        Modifier
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => setDeleteDialog({ open: true, vehicle })}
                        className="text-destructive"
                      >
                        <Truck className="h-4 w-4 mr-2" />
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
          
          {filteredVehicles.length === 0 && (
            <div className="text-center py-12">
              <Truck className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Aucun véhicule trouvé</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog Assignation Chauffeur */}
      <Dialog 
        open={assignDialog.open} 
        onOpenChange={(open) => setAssignDialog({ open, vehicle: null })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assigner un chauffeur</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Véhicule: {assignDialog.vehicle?.plate_number} - {assignDialog.vehicle?.brand} {assignDialog.vehicle?.model}
            </p>
            <div className="space-y-2">
              <Label>Chauffeur</Label>
              <Select
                defaultValue={assignDialog.vehicle?.driver_id || ''}
                onValueChange={(value) => {
                  if (assignDialog.vehicle) {
                    assignDriver(assignDialog.vehicle.id, value || null);
                    setAssignDialog({ open: false, vehicle: null });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un chauffeur" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Aucun chauffeur</SelectItem>
                  {drivers.map((driver) => (
                    <SelectItem key={driver.id} value={driver.id}>
                      {driver.full_name} {driver.ville_actuelle && `(${driver.ville_actuelle})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Suppression */}
      <AlertDialog 
        open={deleteDialog.open} 
        onOpenChange={(open) => setDeleteDialog({ open, vehicle: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer le véhicule</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le véhicule {deleteDialog.vehicle?.plate_number} ?
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteDialog.vehicle) {
                  deleteVehicle(deleteDialog.vehicle.id);
                  setDeleteDialog({ open: false, vehicle: null });
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}