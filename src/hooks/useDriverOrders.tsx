import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface DriverOrder {
  id: string;
  pickup_address: string;
  delivery_address: string;
  ville_depart: string;
  ville_destination: string;
  weight_kg: number;
  price: number;
  description: string;
  status: string;
  created_at: string;
  estimated_delivery: string;
}

interface DriverVehicle {
  id: string;
  brand: string;
  model: string;
  capacity_kg: number;
  status: string;
}

export function useDriverOrders() {
  const { profile, user } = useAuth();
  const [availableOrders, setAvailableOrders] = useState<DriverOrder[]>([]);
  const [assignedOrders, setAssignedOrders] = useState<DriverOrder[]>([]);
  const [driverVehicle, setDriverVehicle] = useState<DriverVehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.role === 'driver' && user) {
      fetchDriverData();
    }
  }, [profile, user]);

  const fetchDriverData = async () => {
    if (!user || !profile) return;

    try {
      setLoading(true);
      setError(null);

      // 1. Récupérer le véhicule assigné au chauffeur
      const { data: vehicle, error: vehicleError } = await supabase
        .from('vehicles')
        .select('*')
        .eq('driver_id', user.id)
        .maybeSingle();

      if (vehicleError && vehicleError.code !== 'PGRST116') {
        throw vehicleError;
      }

      setDriverVehicle(vehicle);

      // 2. Récupérer les commandes assignées au chauffeur
      const { data: assigned, error: assignedError } = await supabase
        .from('orders')
        .select('*')
        .eq('driver_id', user.id)
        .order('created_at', { ascending: false });

      if (assignedError) throw assignedError;
      setAssignedOrders(assigned || []);

      // 3. Si le chauffeur a un véhicule et est disponible, récupérer les commandes disponibles
      if (vehicle && profile.statut_disponibilite === 'disponible' && profile.ville_actuelle) {
        const { data: available, error: availableError } = await supabase
          .from('orders')
          .select('*')
          .eq('status', 'pending')
          .eq('ville_depart', profile.ville_actuelle)
          .is('driver_id', null)
          .lte('weight_kg', vehicle.capacity_kg)
          .order('created_at', { ascending: false });

        if (availableError) throw availableError;
        setAvailableOrders(available || []);
      } else {
        setAvailableOrders([]);
      }

    } catch (err) {
      console.error('Error fetching driver data:', err);
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const acceptOrder = async (orderId: string) => {
    if (!user || !driverVehicle) return { error: 'Données manquantes' };

    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          driver_id: user.id,
          vehicle_id: driverVehicle.id,
          status: 'confirmed'
        })
        .eq('id', orderId)
        .eq('status', 'pending')
        .is('driver_id', null);

      if (error) throw error;

      // Mettre à jour le statut du chauffeur
      await supabase
        .from('profiles')
        .update({ statut_disponibilite: 'en_livraison' })
        .eq('id', user.id);

      // Rafraîchir les données
      await fetchDriverData();
      
      return { error: null };
    } catch (err) {
      console.error('Error accepting order:', err);
      return { error: err instanceof Error ? err.message : 'Erreur lors de l\'acceptation' };
    }
  };

  const completeOrder = async (orderId: string) => {
    if (!user) return { error: 'Utilisateur non connecté' };

    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'delivered' })
        .eq('id', orderId)
        .eq('driver_id', user.id);

      if (error) throw error;

      // Remettre le chauffeur disponible
      await supabase
        .from('profiles')
        .update({ statut_disponibilite: 'disponible' })
        .eq('id', user.id);

      // Rafraîchir les données
      await fetchDriverData();
      
      return { error: null };
    } catch (err) {
      console.error('Error completing order:', err);
      return { error: err instanceof Error ? err.message : 'Erreur lors de la finalisation' };
    }
  };

  return {
    availableOrders,
    assignedOrders,
    driverVehicle,
    loading,
    error,
    acceptOrder,
    completeOrder,
    refresh: fetchDriverData
  };
}