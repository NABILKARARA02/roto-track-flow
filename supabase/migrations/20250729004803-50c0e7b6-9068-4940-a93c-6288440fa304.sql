-- Ajouter les champs manquants pour la gestion des zones et disponibilité
-- Vérifier et ajouter ville_depart et ville_destination aux commandes si elles n'existent pas
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'ville_depart') THEN
        ALTER TABLE public.orders ADD COLUMN ville_depart TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'ville_destination') THEN
        ALTER TABLE public.orders ADD COLUMN ville_destination TEXT;
    END IF;
    
    -- Ajouter statut de disponibilité pour les chauffeurs s'il n'existe pas
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'statut_disponibilite') THEN
        ALTER TABLE public.profiles ADD COLUMN statut_disponibilite TEXT DEFAULT 'disponible' CHECK (statut_disponibilite IN ('disponible', 'en_livraison', 'hors_service'));
    END IF;
END $$;

-- Mettre à jour quelques données de test pour simuler les zones
UPDATE public.profiles 
SET ville_actuelle = 'Casablanca', statut_disponibilite = 'disponible' 
WHERE role = 'driver' AND ville_actuelle IS NULL;

-- Ajouter des villes par défaut aux commandes existantes pour les tests
UPDATE public.orders 
SET ville_depart = 'Casablanca', ville_destination = 'Rabat' 
WHERE ville_depart IS NULL;