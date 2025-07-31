import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

const languages = [
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'ar', name: 'العربية', flag: '🇲🇦' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
];

export function DisplaySection() {
  const { theme, setTheme, systemTheme } = useTheme();
  const { toast } = useToast();
  const [language, setLanguage] = useState('fr');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load language from localStorage
    const savedLanguage = localStorage.getItem('app_language') || 'fr';
    setLanguage(savedLanguage);
  }, []);

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    localStorage.setItem('app_language', newLanguage);
    
    toast({
      title: "Langue mise à jour",
      description: `Interface changée en ${languages.find(l => l.code === newLanguage)?.name}`,
    });
  };

  const saveDisplaySettings = async () => {
    setLoading(true);
    try {
      // Save settings (theme is automatically saved by next-themes)
      localStorage.setItem('display_settings_saved', 'true');
      
      toast({
        title: "Succès",
        description: "Vos préférences d'affichage ont été sauvegardées.",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder les préférences.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getThemeIcon = () => {
    const currentTheme = theme === 'system' ? systemTheme : theme;
    switch (currentTheme) {
      case 'light':
        return <Sun className="h-4 w-4" />;
      case 'dark':
        return <Moon className="h-4 w-4" />;
      default:
        return <Monitor className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Theme Selection */}
      <div className="space-y-4">
        <div>
          <Label className="text-base font-medium">Mode d'affichage</Label>
          <p className="text-sm text-muted-foreground">
            Choisissez entre le mode clair, sombre ou automatique
          </p>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          <Button
            variant={theme === 'light' ? 'default' : 'outline'}
            onClick={() => setTheme('light')}
            className="flex items-center justify-center space-x-2 h-auto py-3"
          >
            <Sun className="h-4 w-4" />
            <span>Clair</span>
          </Button>
          
          <Button
            variant={theme === 'dark' ? 'default' : 'outline'}
            onClick={() => setTheme('dark')}
            className="flex items-center justify-center space-x-2 h-auto py-3"
          >
            <Moon className="h-4 w-4" />
            <span>Sombre</span>
          </Button>
          
          <Button
            variant={theme === 'system' ? 'default' : 'outline'}
            onClick={() => setTheme('system')}
            className="flex items-center justify-center space-x-2 h-auto py-3"
          >
            <Monitor className="h-4 w-4" />
            <span>Auto</span>
          </Button>
        </div>
        
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          {getThemeIcon()}
          <span>
            Mode actuel: {theme === 'system' 
              ? `Automatique (${systemTheme})` 
              : theme === 'light' ? 'Clair' : 'Sombre'
            }
          </span>
        </div>
      </div>

      {/* Language Selection */}
      <div className="space-y-4">
        <div>
          <Label className="text-base font-medium">Langue</Label>
          <p className="text-sm text-muted-foreground">
            Sélectionnez la langue de l'interface
          </p>
        </div>
        
        <Select value={language} onValueChange={handleLanguageChange}>
          <SelectTrigger className="w-full max-w-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languages.map((lang) => (
              <SelectItem key={lang.code} value={lang.code}>
                <div className="flex items-center space-x-2">
                  <span>{lang.flag}</span>
                  <span>{lang.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button onClick={saveDisplaySettings} disabled={loading}>
        {loading ? "Sauvegarde..." : "Sauvegarder les préférences"}
      </Button>
    </div>
  );
}