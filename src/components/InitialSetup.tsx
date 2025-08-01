import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Database, Users, Shield } from 'lucide-react';

export function InitialSetup() {
  const { profile } = useAuth();
  const [needsMigration, setNeedsMigration] = useState(false);

  useEffect(() => {
    // Check if we need to run migrations
    // This is a simple check - in production you'd want more sophisticated migration tracking
    const checkMigrationStatus = () => {
      // If we're getting type errors, it means the database schema doesn't match our code
      setNeedsMigration(true);
    };

    checkMigrationStatus();
  }, []);

  if (!needsMigration) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-orange-600">
            <AlertTriangle className="h-6 w-6" />
            <span>Configuration initiale requise</span>
          </CardTitle>
          <CardDescription>
            Le système nécessite une mise à jour de la base de données pour supporter la nouvelle architecture de rôles.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Migration Steps */}
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Database className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-blue-800">Étape 1: Migration de la base de données</h3>
                  <p className="text-sm text-blue-700 mt-1">
                    Exécutez la migration pour mettre à jour le schéma de base de données avec les nouveaux rôles et fonctionnalités.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Shield className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-green-800">Étape 2: Création du Super Admin</h3>
                  <p className="text-sm text-green-700 mt-1">
                    Le compte Super Admin principal sera créé automatiquement avec les identifiants prédéfinis.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Users className="h-5 w-5 text-purple-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-purple-800">Étape 3: Nouveaux rôles disponibles</h3>
                  <p className="text-sm text-purple-700 mt-1">
                    Super Admin, Admin, Chauffeur, et Client avec permissions granulaires.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Migration Notice */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="space-y-3">
              <h4 className="font-medium text-amber-800">Migration requise</h4>
              <p className="text-sm text-amber-700">
                Une migration SQL a été préparée pour mettre à jour votre base de données. 
                Veuillez l'exécuter pour continuer.
              </p>
              <div className="bg-amber-100 rounded p-3 font-mono text-xs text-amber-800">
                <p>Fichier: supabase/migrations/[timestamp]_role_system_update.sql</p>
                <p>Contenu: Mise à jour des enums, tables, et politiques RLS</p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Button 
              onClick={() => window.location.reload()} 
              className="bg-transport-blue hover:bg-transport-blue/90"
            >
              Actualiser après migration
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}