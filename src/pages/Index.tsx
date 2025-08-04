import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import Dashboard from '@/components/Dashboard';
import OrderManagement from '@/components/OrderManagement';
import { ProfileRefresh } from '@/components/ProfileRefresh';
import { Card, CardContent } from '@/components/ui/card';
import { Truck, MapPin, Users, BarChart3, Settings, Package } from 'lucide-react';

const Index = () => {
  const { user, profile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="bg-transport-blue p-4 rounded-full inline-block">
            <Truck className="h-8 w-8 text-white animate-pulse" />
          </div>
          <p className="text-lg text-muted-foreground">Chargement de Trans Roto...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'orders':
        return <OrderManagement />;
      case 'vehicles':
        return <VehicleManagement />;
      case 'tracking':
        return <GPSTracking />;
      case 'users':
        return <UserManagement />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      <ProfileRefresh />
      {renderContent()}
    </Layout>
  );
};

// Placeholder components for future implementation
const VehicleManagement = () => (
  <div className="p-6">
    <Card>
      <CardContent className="text-center py-12">
        <Truck className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-medium mb-2">Gestion des Véhicules</h3>
        <p className="text-muted-foreground">Module en cours de développement</p>
      </CardContent>
    </Card>
  </div>
);

const GPSTracking = () => (
  <div className="p-6">
    <Card>
      <CardContent className="text-center py-12">
        <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-medium mb-2">Suivi GPS</h3>
        <p className="text-muted-foreground">Carte de suivi en temps réel en cours de développement</p>
      </CardContent>
    </Card>
  </div>
);

const UserManagement = () => (
  <div className="p-6">
    <Card>
      <CardContent className="text-center py-12">
        <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-medium mb-2">Gestion des Utilisateurs</h3>
        <p className="text-muted-foreground">Module en cours de développement</p>
      </CardContent>
    </Card>
  </div>
);

const Reports = () => (
  <div className="p-6">
    <Card>
      <CardContent className="text-center py-12">
        <BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-medium mb-2">Rapports et Statistiques</h3>
        <p className="text-muted-foreground">Génération de rapports en cours de développement</p>
      </CardContent>
    </Card>
  </div>
);

export default Index;
