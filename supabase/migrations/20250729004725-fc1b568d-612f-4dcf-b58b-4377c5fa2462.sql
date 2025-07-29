-- Ajouter les champs manquants pour la localisation et la gestion des zones
-- Ajouter ville_actuelle aux profils des chauffeurs
ALTER TABLE public.profiles 
ADD COLUMN ville_actuelle TEXT;

-- Ajouter ville_depart et ville_destination aux commandes
ALTER TABLE public.orders 
ADD COLUMN ville_depart TEXT,
ADD COLUMN ville_destination TEXT;

-- Ajouter un statut de disponibilité pour les chauffeurs
ALTER TABLE public.profiles 
ADD COLUMN statut_disponibilite TEXT DEFAULT 'disponible' CHECK (statut_disponibilite IN ('disponible', 'en_livraison', 'hors_service'));

-- Mettre à jour quelques données de test pour simuler les zones
UPDATE public.profiles 
SET ville_actuelle = 'Casablanca', statut_disponibilite = 'disponible' 
WHERE role = 'driver';

-- Ajouter des villes par défaut aux commandes existantes pour les tests
UPDATE public.orders 
SET ville_depart = 'Casablanca', ville_destination = 'Rabat' 
WHERE ville_depart IS NULL;