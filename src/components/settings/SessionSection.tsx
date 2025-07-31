import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { LogOut, Monitor, Smartphone, Tablet } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface LoginActivity {
  id: string;
  created_at: string;
  action_type: string;
  ip_address: string | null;
  user_agent: string | null;
  details: any;
}

export function SessionSection() {
  const { signOut, profile, user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activities, setActivities] = useState<LoginActivity[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(false);

  useEffect(() => {
    if (profile?.role === 'admin' || profile?.role === 'driver') {
      loadRecentActivity();
    }
  }, [profile?.role]);

  const loadRecentActivity = async () => {
    if (!user) return;

    setLoadingActivities(true);
    try {
      const { data, error } = await supabase
        .from('user_activity_logs')
        .select('*')
        .eq('user_id', user.id)
        .in('action_type', ['login', 'logout', 'password_change'])
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setActivities((data || []).map(item => ({
        ...item,
        ip_address: item.ip_address as string | null,
        user_agent: item.user_agent as string | null,
      })));
    } catch (error: any) {
      console.error('Error loading activity:', error);
    } finally {
      setLoadingActivities(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    try {
      const { error } = await signOut();
      if (error) throw error;

      toast({
        title: "Déconnecté",
        description: "Vous avez été déconnecté avec succès.",
      });
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la déconnexion.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getDeviceIcon = (userAgent: string | null) => {
    if (!userAgent) return <Monitor className="h-4 w-4" />;
    
    const ua = userAgent.toLowerCase();
    if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
      return <Smartphone className="h-4 w-4" />;
    }
    if (ua.includes('tablet') || ua.includes('ipad')) {
      return <Tablet className="h-4 w-4" />;
    }
    return <Monitor className="h-4 w-4" />;
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'login':
        return <Badge variant="default">Connexion</Badge>;
      case 'logout':
        return <Badge variant="secondary">Déconnexion</Badge>;
      case 'password_change':
        return <Badge variant="outline">Mot de passe</Badge>;
      default:
        return <Badge variant="outline">{action}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Current Session */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Monitor className="h-4 w-4" />
            <span>Session actuelle</span>
          </CardTitle>
          <CardDescription>
            Vous êtes connecté depuis ce navigateur
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">Navigateur actuel</p>
              <p className="text-sm text-muted-foreground">
                Dernière activité: {format(new Date(), "dd MMMM yyyy 'à' HH:mm", { locale: fr })}
              </p>
            </div>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <LogOut className="h-4 w-4 mr-2" />
                  Se déconnecter
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirmer la déconnexion</AlertDialogTitle>
                  <AlertDialogDescription>
                    Êtes-vous sûr de vouloir vous déconnecter? Vous devrez vous reconnecter pour accéder à votre compte.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={handleSignOut} disabled={loading}>
                    {loading ? "Déconnexion..." : "Se déconnecter"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity (for admin and drivers) */}
      {(profile?.role === 'admin' || profile?.role === 'driver') && (
        <Card>
          <CardHeader>
            <CardTitle>Activité récente</CardTitle>
            <CardDescription>
              Historique de vos dernières connexions et activités
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadingActivities ? (
              <div className="text-center py-4">
                <div className="text-muted-foreground">Chargement...</div>
              </div>
            ) : activities.length === 0 ? (
              <div className="text-center py-4">
                <div className="text-muted-foreground">Aucune activité récente</div>
              </div>
            ) : (
              <div className="space-y-3">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getDeviceIcon(activity.user_agent)}
                      <div>
                        <div className="flex items-center space-x-2">
                          {getActionBadge(activity.action_type)}
                          <span className="text-sm text-muted-foreground">
                            {activity.ip_address}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(new Date(activity.created_at), "dd MMMM yyyy 'à' HH:mm", { locale: fr })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {activities.length > 0 && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={loadRecentActivity}
                disabled={loadingActivities}
                className="mt-4"
              >
                Actualiser
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}