import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";

interface NotificationPreferences {
  email_notifications: boolean;
  push_notifications: boolean;
  sms_notifications: boolean;
  order_tracking: boolean;
  maintenance_alerts: boolean;
  promotional_updates: boolean;
}

export function NotificationSection() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    email_notifications: true,
    push_notifications: true,
    sms_notifications: false,
    order_tracking: true,
    maintenance_alerts: profile?.role === 'driver',
    promotional_updates: false,
  });

  useEffect(() => {
    // Load preferences from localStorage or user profile
    const savedPreferences = localStorage.getItem(`notification_preferences_${user?.id}`);
    if (savedPreferences) {
      setPreferences(JSON.parse(savedPreferences));
    }
  }, [user?.id]);

  const updatePreference = (key: keyof NotificationPreferences, value: boolean) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  const savePreferences = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Save to localStorage (in a real app, this would be saved to the database)
      localStorage.setItem(`notification_preferences_${user.id}`, JSON.stringify(preferences));

      toast({
        title: "Succès",
        description: "Vos préférences de notification ont été sauvegardées.",
      });
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder les préférences.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Notification Methods */}
      <div className="space-y-4">
        <h4 className="font-medium">Méthodes de notification</h4>
        
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Notifications par email</Label>
            <div className="text-sm text-muted-foreground">
              Recevez des notifications importantes par email
            </div>
          </div>
          <Switch
            checked={preferences.email_notifications}
            onCheckedChange={(checked) => updatePreference('email_notifications', checked)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Notifications push</Label>
            <div className="text-sm text-muted-foreground">
              Notifications dans le navigateur
            </div>
          </div>
          <Switch
            checked={preferences.push_notifications}
            onCheckedChange={(checked) => updatePreference('push_notifications', checked)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Notifications SMS</Label>
            <div className="text-sm text-muted-foreground">
              Messages texte pour les alertes urgentes
            </div>
          </div>
          <Switch
            checked={preferences.sms_notifications}
            onCheckedChange={(checked) => updatePreference('sms_notifications', checked)}
          />
        </div>
      </div>

      <Separator />

      {/* Notification Types */}
      <div className="space-y-4">
        <h4 className="font-medium">Types de notifications</h4>
        
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Suivi des commandes</Label>
            <div className="text-sm text-muted-foreground">
              Mises à jour sur le statut de vos commandes
            </div>
          </div>
          <Switch
            checked={preferences.order_tracking}
            onCheckedChange={(checked) => updatePreference('order_tracking', checked)}
          />
        </div>

        {profile?.role === 'driver' && (
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Alertes de maintenance</Label>
              <div className="text-sm text-muted-foreground">
                Rappels pour la maintenance des véhicules
              </div>
            </div>
            <Switch
              checked={preferences.maintenance_alerts}
              onCheckedChange={(checked) => updatePreference('maintenance_alerts', checked)}
            />
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Mises à jour promotionnelles</Label>
            <div className="text-sm text-muted-foreground">
              Offres spéciales et nouveautés
            </div>
          </div>
          <Switch
            checked={preferences.promotional_updates}
            onCheckedChange={(checked) => updatePreference('promotional_updates', checked)}
          />
        </div>
      </div>

      <Button onClick={savePreferences} disabled={loading}>
        {loading ? "Sauvegarde..." : "Sauvegarder les préférences"}
      </Button>
    </div>
  );
}