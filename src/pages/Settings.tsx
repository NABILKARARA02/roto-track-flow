import { useAuth } from "@/hooks/useAuth";
import { Layout } from "@/components/Layout";
import { PersonalInfoSection } from "@/components/settings/PersonalInfoSection";
import { PasswordSection } from "@/components/settings/PasswordSection";
import { NotificationSection } from "@/components/settings/NotificationSection";
import { DisplaySection } from "@/components/settings/DisplaySection";
import { SessionSection } from "@/components/settings/SessionSection";
import { RoleSpecificSection } from "@/components/settings/RoleSpecificSection";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function Settings() {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Chargement...</div>
        </div>
      </Layout>
    );
  }

  if (!profile) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Veuillez vous connecter pour accéder aux paramètres.</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Paramètres</h1>
          <p className="text-muted-foreground">
            Gérez vos informations personnelles et préférences de compte.
          </p>
        </div>

        <div className="space-y-6">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle>🔐 Informations personnelles</CardTitle>
              <CardDescription>
                Modifiez votre nom, numéro de téléphone et email
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PersonalInfoSection />
            </CardContent>
          </Card>

          <Separator />

          {/* Password */}
          <Card>
            <CardHeader>
              <CardTitle>🔑 Changer le mot de passe</CardTitle>
              <CardDescription>
                Mettez à jour votre mot de passe pour sécuriser votre compte
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PasswordSection />
            </CardContent>
          </Card>

          <Separator />

          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle>🔔 Préférences de notification</CardTitle>
              <CardDescription>
                Gérez vos notifications email, push et SMS
              </CardDescription>
            </CardHeader>
            <CardContent>
              <NotificationSection />
            </CardContent>
          </Card>

          <Separator />

          {/* Display Preferences */}
          <Card>
            <CardHeader>
              <CardTitle>🌗 Préférences d'affichage</CardTitle>
              <CardDescription>
                Personnalisez l'apparence et la langue de l'application
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DisplaySection />
            </CardContent>
          </Card>

          <Separator />

          {/* Role-Specific Settings */}
          <Card>
            <CardHeader>
              <CardTitle>🧩 Paramètres spécifiques au rôle</CardTitle>
              <CardDescription>
                Options disponibles selon votre rôle ({profile.role})
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RoleSpecificSection />
            </CardContent>
          </Card>

          <Separator />

          {/* Session Management */}
          <Card>
            <CardHeader>
              <CardTitle>🔎 Gestion de session</CardTitle>
              <CardDescription>
                Gérez vos sessions et activités de connexion
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SessionSection />
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}