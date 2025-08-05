import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Users, 
  Search, 
  Filter, 
  MoreVertical, 
  Shield, 
  Lock, 
  Unlock,
  UserCheck,
  UserX,
  Eye,
  Settings
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  role: string;
  account_status?: string;
  created_at: string;
  ville_actuelle?: string | null;
  statut_disponibilite?: string | null;
  company_id?: string | null;
  updated_at?: string;
}

interface ActivityLog {
  id: string;
  user_id?: string | null;
  action_type: string;
  details?: any;
  created_at: string;
  user_agent?: string | null;
  ip_address?: unknown;
}

export default function UserManagement() {
  const { profile } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showActivityDialog, setShowActivityDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: 'role' | 'status' | null;
    user: UserProfile | null;
  }>({ open: false, type: null, user: null });

  useEffect(() => {
    if (profile?.role === 'super_admin' || profile?.role === 'admin') {
      fetchUsers();
      fetchActivityLogs();
    }
  }, [profile]);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les utilisateurs",
        variant: "destructive"
      });
    }
    setLoading(false);
  };

  const fetchActivityLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('user_activity_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      
      if (error) throw error;
      setActivityLogs(data || []);
    } catch (error) {
      console.error('Error fetching activity logs:', error);
    }
  };

  const updateUserRole = async (userId: string, newRole: string) => {
    try {
      // Vérifier les permissions
      if (newRole === 'super_admin' && profile?.role !== 'super_admin') {
        toast({
          title: "Accès refusé",
          description: "Seul le Super Admin peut promouvoir au rôle Super Admin",
          variant: "destructive"
        });
        return;
      }

      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole as any })
        .eq('id', userId);
      
      if (error) throw error;

      // Log l'activité
      await supabase.from('user_activity_logs').insert({
        user_id: profile?.id,
        action_type: 'role_change',
        details: { target_user: userId, new_role: newRole }
      });

      toast({
        title: "Succès",
        description: "Rôle utilisateur mis à jour"
      });
      
      fetchUsers();
      fetchActivityLogs();
    } catch (error: any) {
      console.error('Error updating role:', error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible de changer le rôle",
        variant: "destructive"
      });
    }
  };

  const toggleUserStatus = async (userId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'locked' : 'active';
      
      const { error } = await supabase
        .from('profiles')
        .update({ account_status: newStatus })
        .eq('id', userId);
      
      if (error) throw error;

      // Log l'activité
      await supabase.from('user_activity_logs').insert({
        user_id: profile?.id,
        action_type: 'account_status_change',
        details: { target_user: userId, new_status: newStatus }
      });

      toast({
        title: "Succès",
        description: `Compte ${newStatus === 'locked' ? 'verrouillé' : 'déverrouillé'}`
      });
      
      fetchUsers();
      fetchActivityLogs();
    } catch (error) {
      console.error('Error toggling status:', error);
      toast({
        title: "Erreur",
        description: "Impossible de modifier le statut",
        variant: "destructive"
      });
    }
  };

  const getRoleBadge = (role: string) => {
    const roleConfig = {
      super_admin: { label: 'Super Admin', className: 'bg-purple-100 text-purple-800 border-purple-200' },
      admin: { label: 'Admin', className: 'bg-blue-100 text-blue-800 border-blue-200' },
      driver: { label: 'Chauffeur', className: 'bg-green-100 text-green-800 border-green-200' },
      chauffeur: { label: 'Chauffeur', className: 'bg-green-100 text-green-800 border-green-200' },
      client: { label: 'Client', className: 'bg-gray-100 text-gray-800 border-gray-200' }
    };
    
    const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.client;
    
    return (
      <Badge variant="outline" className={config.className}>
        {config.label}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    return (
      <Badge variant={status === 'active' ? 'default' : 'destructive'}>
        {status === 'active' ? 'Actif' : 'Verrouillé'}
      </Badge>
    );
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.account_status === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const canModifyUser = (targetUser: UserProfile) => {
    if (profile?.role === 'super_admin') return true;
    if (profile?.role === 'admin' && targetUser.role !== 'super_admin') return true;
    return false;
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (profile?.role !== 'super_admin' && profile?.role !== 'admin') {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="text-center py-12">
            <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">Accès Restreint</h3>
            <p className="text-muted-foreground">
              Vous n'avez pas les permissions nécessaires pour accéder à cette section.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Utilisateurs</h1>
          <p className="text-muted-foreground">
            Gérez les rôles, permissions et activités des utilisateurs
          </p>
        </div>
        <Button onClick={() => setShowActivityDialog(true)} variant="outline">
          <Eye className="h-4 w-4 mr-2" />
          Logs d'activité
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Utilisateurs</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Admins</CardTitle>
            <Shield className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {users.filter(u => u.role === 'admin' || u.role === 'super_admin').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chauffeurs</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {users.filter(u => u.role === 'driver' || u.role === 'chauffeur').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Comptes Verrouillés</CardTitle>
            <Lock className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {users.filter(u => u.account_status === 'locked').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Rechercher par nom ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filtrer par rôle" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les rôles</SelectItem>
            <SelectItem value="super_admin">Super Admin</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="driver">Chauffeur</SelectItem>
            <SelectItem value="client">Client</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filtrer par statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="active">Actifs</SelectItem>
            <SelectItem value="locked">Verrouillés</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Liste des utilisateurs */}
      <Card>
        <CardContent className="p-0">
          <div className="space-y-0">
            {filteredUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-6 border-b last:border-b-0">
                <div className="flex items-center space-x-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>
                      {getInitials(user.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center space-x-2">
                      <p className="font-medium">{user.full_name}</p>
                      {user.role === 'super_admin' && (
                        <Shield className="h-4 w-4 text-purple-600" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    {user.phone && (
                      <p className="text-sm text-muted-foreground">{user.phone}</p>
                    )}
                    {user.ville_actuelle && (
                      <p className="text-xs text-muted-foreground">📍 {user.ville_actuelle}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  {getRoleBadge(user.role)}
                  {getStatusBadge(user.account_status)}
                  
                  {canModifyUser(user) && user.role !== 'super_admin' && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => setActionDialog({
                            open: true,
                            type: 'role',
                            user
                          })}
                        >
                          <Settings className="h-4 w-4 mr-2" />
                          Changer le rôle
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setActionDialog({
                            open: true,
                            type: 'status',
                            user
                          })}
                        >
                          {user.account_status === 'active' ? (
                            <>
                              <Lock className="h-4 w-4 mr-2" />
                              Verrouiller le compte
                            </>
                          ) : (
                            <>
                              <Unlock className="h-4 w-4 mr-2" />
                              Déverrouiller le compte
                            </>
                          )}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Aucun utilisateur trouvé</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog Changement de Rôle */}
      <AlertDialog 
        open={actionDialog.open && actionDialog.type === 'role'} 
        onOpenChange={(open) => !open && setActionDialog({ open: false, type: null, user: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Changer le rôle utilisateur</AlertDialogTitle>
            <AlertDialogDescription>
              Sélectionnez le nouveau rôle pour {actionDialog.user?.full_name}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Select
              value={selectedUser?.role || actionDialog.user?.role}
              onValueChange={(value) => setSelectedUser({ ...actionDialog.user!, role: value as any })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="client">Client</SelectItem>
                <SelectItem value="driver">Chauffeur</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                {profile?.role === 'super_admin' && (
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (actionDialog.user && selectedUser) {
                  updateUserRole(actionDialog.user.id, selectedUser.role);
                  setActionDialog({ open: false, type: null, user: null });
                  setSelectedUser(null);
                }
              }}
            >
              Confirmer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog Changement de Statut */}
      <AlertDialog 
        open={actionDialog.open && actionDialog.type === 'status'} 
        onOpenChange={(open) => !open && setActionDialog({ open: false, type: null, user: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionDialog.user?.account_status === 'active' ? 'Verrouiller' : 'Déverrouiller'} le compte
            </AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir {actionDialog.user?.account_status === 'active' ? 'verrouiller' : 'déverrouiller'} le compte de {actionDialog.user?.full_name} ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (actionDialog.user) {
                  toggleUserStatus(actionDialog.user.id, actionDialog.user.account_status);
                  setActionDialog({ open: false, type: null, user: null });
                }
              }}
            >
              Confirmer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog Logs d'Activité */}
      <Dialog open={showActivityDialog} onOpenChange={setShowActivityDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Logs d'Activité Récents</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {activityLogs.map((log) => (
              <div key={log.id} className="p-4 border rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{log.action_type}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(log.created_at).toLocaleString('fr-FR')}
                    </p>
                    {log.details && (
                      <pre className="text-xs mt-2 bg-muted p-2 rounded overflow-x-auto">
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    )}
                  </div>
                  <Badge variant="outline">
                    {log.user_id === profile?.id ? 'Vous' : 'Utilisateur'}
                  </Badge>
                </div>
              </div>
            ))}
            
            {activityLogs.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Aucun log d'activité</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}