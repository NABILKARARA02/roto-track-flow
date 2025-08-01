import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertTriangle, Database, Users, Shield, Settings } from 'lucide-react';

export function MigrationStatus() {
  return (
    <div className="space-y-6">
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-green-700">
            <CheckCircle className="h-5 w-5" />
            <span>Phase A - Migration Prête</span>
          </CardTitle>
          <CardDescription className="text-green-600">
            La migration de base de données a été préparée et est prête à être exécutée.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-green-100">
                <Database className="h-3 w-3 mr-1" />
                Base de données
              </Badge>
              <span className="text-sm text-green-700">Migration SQL créée</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-blue-100">
                <Users className="h-3 w-3 mr-1" />
                Rôles utilisateur
              </Badge>
              <span className="text-sm text-blue-700">Super Admin, Admin, Chauffeur, Client</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-purple-100">
                <Shield className="h-3 w-3 mr-1" />
                Sécurité
              </Badge>
              <span className="text-sm text-purple-700">RLS, Protection super admin, Audit logs</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-orange-100">
                <Settings className="h-3 w-3 mr-1" />
                Authentification
              </Badge>
              <span className="text-sm text-orange-700">Hooks mis à jour</span>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-amber-800">Prochaines étapes:</p>
                <ol className="text-amber-700 mt-1 space-y-1 list-decimal list-inside">
                  <li>Exécuter la migration SQL</li>
                  <li>Créer le compte Super Admin</li>
                  <li>Implémenter les tableaux de bord par rôle</li>
                  <li>Ajouter la gestion des camions</li>
                  <li>Finaliser les analytics</li>
                </ol>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Architecture du système</CardTitle>
          <CardDescription>
            Aperçu des fonctionnalités qui seront disponibles après migration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium text-red-600">👑 Super Admin</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Email: nabilkarara2002@gmail.com</li>
                <li>• Mot de passe: 123456</li>
                <li>• Compte protégé (non supprimable)</li>
                <li>• Accès complet au système</li>
                <li>• Gestion des rôles utilisateur</li>
                <li>• Assignation des camions</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-blue-600">🧑‍💼 Admin</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Gestion des utilisateurs</li>
                <li>• Assignation des chauffeurs</li>
                <li>• Assignation des camions</li>
                <li>• Modification des statuts de commandes</li>
                <li>• Accès aux analytics</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-green-600">🚚 Chauffeur</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Voir les détails du camion assigné</li>
                <li>• Mettre à jour le statut de livraison</li>
                <li>• Pas d'accès aux données utilisateur</li>
                <li>• Interface simplifiée</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-purple-600">👤 Client</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Voir ses propres commandes</li>
                <li>• Historique de statut</li>
                <li>• Timeline visuelle</li>
                <li>• Profil personnel</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}