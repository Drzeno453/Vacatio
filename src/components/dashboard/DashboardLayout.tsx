'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { GraduationCap, Users, Clock, FileText, Calculator, Shield, BarChart3, Home, Plus, Search, MoreVertical, Check, X as CloseIcon, Eye, LogOut, Menu } from 'lucide-react'
import { motion } from 'framer-motion'

interface Vacataire {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  specialty?: string
  hourlyRate: number
  status: string
  department?: { name: string }
  createdAt: string
}

interface DashboardStats {
  vacataires: {
    total: number
    active: number
    pending: number
    inactive: number
  }
  hours: {
    total: number
    draft: number
    submitted: number
    validated: number
    locked: number
    totalHours: number
  }
  payments: {
    count: number
    totalAmount: number
    taxAmount: number
  }
  departments: Array<{
    id: string
    name: string
    budget?: number
    _count: { vacataires: number }
  }>
  recentActivity: Array<{
    id: string
    action: string
    entity: string
    createdAt: string
    user?: { name: string }
  }>
  topVacataires: Array<Vacataire & { totalHours: number }>
  subscription?: {
    plan: string
    status: string
    maxVacataires?: number
  }
}

interface DashboardLayoutProps {
  onLogout: () => void
}

export function DashboardLayout({ onLogout }: DashboardLayoutProps) {
  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [vacataires, setVacataires] = useState<Vacataire[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [showAddVacataire, setShowAddVacataire] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Mock data for demo
  const mockStats: DashboardStats = {
    vacataires: {
      total: 24,
      active: 18,
      pending: 3,
      inactive: 3
    },
    hours: {
      total: 156,
      draft: 12,
      submitted: 8,
      validated: 25,
      locked: 111,
      totalHours: 1248
    },
    payments: {
      count: 142,
      totalAmount: 124800,
      taxAmount: 0
    },
    departments: [
      { id: '1', name: 'Informatique', budget: 50000, _count: { vacataires: 8 } },
      { id: '2', name: 'Mathématiques', budget: 35000, _count: { vacataires: 6 } },
      { id: '3', name: 'Économie', budget: 28000, _count: { vacataires: 5 } },
      { id: '4', name: 'Langues', budget: 22000, _count: { vacataires: 5 } }
    ],
    recentActivity: [
      { id: '1', action: 'CREATE', entity: 'VACATAIRE', createdAt: '2025-01-15T10:30:00Z', user: { name: 'Marie Dupont' } },
      { id: '2', action: 'VALIDATE', entity: 'HOURS', createdAt: '2025-01-15T09:15:00Z', user: { name: 'Jean Martin' } },
      { id: '3', action: 'CREATE', entity: 'CONTRACT', createdAt: '2025-01-14T16:45:00Z', user: { name: 'Sophie Bernard' } },
      { id: '4', action: 'PAYMENT', entity: 'PAYMENT', createdAt: '2025-01-14T14:20:00Z', user: { name: 'Pierre Leroy' } },
      { id: '5', action: 'UPDATE', entity: 'VACATAIRE', createdAt: '2025-01-14T11:00:00Z', user: { name: 'Marie Dupont' } }
    ],
    topVacataires: [
      { id: '1', firstName: 'Pierre', lastName: 'Dubois', email: 'pierre.dubois@email.com', hourlyRate: 65, status: 'ACTIVE', totalHours: 156, createdAt: '2024-01-15' },
      { id: '2', firstName: 'Marie', lastName: 'Lambert', email: 'marie.lambert@email.com', hourlyRate: 70, status: 'ACTIVE', totalHours: 142, createdAt: '2024-02-20' },
      { id: '3', firstName: 'Jean', lastName: 'Moreau', email: 'jean.moreau@email.com', hourlyRate: 60, status: 'ACTIVE', totalHours: 128, createdAt: '2024-03-10' },
      { id: '4', firstName: 'Sophie', lastName: 'Garcia', email: 'sophie.garcia@email.com', hourlyRate: 68, status: 'ACTIVE', totalHours: 115, createdAt: '2024-04-05' },
      { id: '5', firstName: 'Luc', lastName: 'Fournier', email: 'luc.fournier@email.com', hourlyRate: 62, status: 'ACTIVE', totalHours: 98, createdAt: '2024-05-12' }
    ],
    subscription: {
      plan: 'PRO',
      status: 'ACTIVE',
      maxVacataires: 999999
    }
  }

  const mockVacataires: Vacataire[] = [
    { id: '1', firstName: 'Pierre', lastName: 'Dubois', email: 'pierre.dubois@email.com', phone: '+33 6 12 34 56 78', specialty: 'Intelligence Artificielle', hourlyRate: 65, status: 'ACTIVE', department: { name: 'Informatique' }, createdAt: '2024-01-15' },
    { id: '2', firstName: 'Marie', lastName: 'Lambert', email: 'marie.lambert@email.com', phone: '+33 6 23 45 67 89', specialty: 'Algèbre linéaire', hourlyRate: 70, status: 'ACTIVE', department: { name: 'Mathématiques' }, createdAt: '2024-02-20' },
    { id: '3', firstName: 'Jean', lastName: 'Moreau', email: 'jean.moreau@email.com', phone: '+33 6 34 56 78 90', specialty: 'Statistiques', hourlyRate: 60, status: 'ACTIVE', department: { name: 'Mathématiques' }, createdAt: '2024-03-10' },
    { id: '4', firstName: 'Sophie', lastName: 'Garcia', email: 'sophie.garcia@email.com', phone: '+33 6 45 67 89 01', specialty: 'Macroéconomie', hourlyRate: 68, status: 'ACTIVE', department: { name: 'Économie' }, createdAt: '2024-04-05' },
    { id: '5', firstName: 'Luc', lastName: 'Fournier', email: 'luc.fournier@email.com', phone: '+33 6 56 78 90 12', specialty: 'Anglais des affaires', hourlyRate: 62, status: 'ACTIVE', department: { name: 'Langues' }, createdAt: '2024-05-12' },
    { id: '6', firstName: 'Emma', lastName: 'Lefebvre', email: 'emma.lefebvre@email.com', phone: '+33 6 67 89 01 23', specialty: 'Droit du travail', hourlyRate: 72, status: 'PENDING', department: { name: 'Économie' }, createdAt: '2024-06-08' },
    { id: '7', firstName: 'Thomas', lastName: 'Martinez', email: 'thomas.martinez@email.com', phone: '+33 6 78 90 12 34', specialty: 'Base de données', hourlyRate: 64, status: 'INACTIVE', department: { name: 'Informatique' }, createdAt: '2024-07-15' }
  ]

  const navigationItems = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: BarChart3 },
    { id: 'vacataires', label: 'Vacataires', icon: Users },
    { id: 'hours', label: 'Heures', icon: Clock },
    { id: 'contracts', label: 'Contrats', icon: FileText },
    { id: 'payments', label: 'Paie', icon: Calculator },
    { id: 'audit', label: 'Audit', icon: Shield }
  ]

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { color: string; label: string }> = {
      ACTIVE: { color: 'bg-green-100 text-green-800', label: 'Actif' },
      INACTIVE: { color: 'bg-slate-100 text-slate-800', label: 'Inactif' },
      PENDING: { color: 'bg-yellow-100 text-yellow-800', label: 'En attente' },
      ARCHIVED: { color: 'bg-slate-100 text-slate-800', label: 'Archivé' }
    }
    const variant = variants[status] || { color: 'bg-slate-100 text-slate-800', label: status }
    return <Badge className={variant.color}>{variant.label}</Badge>
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <CloseIcon className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <div className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-slate-900" />
              <span className="font-bold text-slate-900">Vacatio</span>
            </div>
            {stats?.subscription && (
              <Badge variant="outline" className="hidden sm:inline-flex">
                {stats.subscription.plan} {stats.subscription.status === 'ACTIVE' && '●'}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="hidden sm:flex"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Sidebar */}
        <aside className={`
          fixed inset-y-0 left-0 z-40 w-64 bg-white border-r transform transition-transform duration-200 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0
          pt-16 md:pt-0
        `}>
          <ScrollArea className="h-[calc(100vh-4rem)] py-6 px-3">
            <nav className="space-y-1">
              {navigationItems.map((item) => {
                const Icon = item.icon
                return (
                  <Button
                    key={item.id}
                    variant={activeTab === item.id ? 'default' : 'ghost'}
                    className={`w-full justify-start mb-1 ${
                      activeTab === item.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    onClick={() => {
                      setActiveTab(item.id)
                      setSidebarOpen(false)
                    }}
                  >
                    <Icon className="h-4 w-4 mr-3" />
                    {item.label}
                  </Button>
                )
              })}
            </nav>

            <Separator className="my-6" />

            <div className="px-3">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Support</p>
              <Button variant="ghost" className="w-full justify-start text-slate-600 hover:text-slate-900" onClick={onLogout}>
                <Home className="h-4 w-4 mr-3" />
                Retour accueil
              </Button>
            </div>
          </ScrollArea>
        </aside>

        {/* Main Area */}
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto px-4 py-8">
            {activeTab === 'overview' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-8">
                  <h1 className="text-3xl font-bold text-slate-900">Tableau de bord</h1>
                  <p className="text-slate-600 mt-2">Vue d'ensemble de votre gestion des vacataires</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription className="text-slate-600">Vacataires actifs</CardDescription>
                      <CardTitle className="text-3xl text-slate-900">{stats?.vacataires.active || 0}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center text-sm text-slate-600">
                        <Users className="h-4 w-4 mr-1" />
                        {stats?.vacataires.total || 0} au total
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription className="text-slate-600">Heures ce mois</CardDescription>
                      <CardTitle className="text-3xl text-slate-900">{stats?.hours.totalHours || 0}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center text-sm text-slate-600">
                        <Clock className="h-4 w-4 mr-1" />
                        {stats?.hours.total || 0} déclarations
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription className="text-slate-600">Paie du mois</CardDescription>
                      <CardTitle className="text-3xl text-slate-900">
                        {((stats?.payments.totalAmount || 0) / 1000).toFixed(1)}k€
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center text-sm text-slate-600">
                        <Calculator className="h-4 w-4 mr-1" />
                        {stats?.payments.count || 0} paiements
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription className="text-slate-600">Départements</CardDescription>
                      <CardTitle className="text-3xl text-slate-900">{stats?.departments.length || 0}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center text-sm text-slate-600">
                        <BarChart3 className="h-4 w-4 mr-1" />
                        Budget alloué
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Charts and Lists */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Top Vacataires */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Vacataires les plus actifs</CardTitle>
                      <CardDescription>Cette année</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        <div className="space-y-4">
                          {stats?.topVacataires.map((vacataire, index) => (
                            <div key={vacataire.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50">
                              <div className="flex items-center gap-3">
                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold text-sm">
                                  {index + 1}
                                </div>
                                <div>
                                  <p className="font-medium text-slate-900">
                                    {vacataire.firstName} {vacataire.lastName}
                                  </p>
                                  <p className="text-sm text-slate-600">{vacataire.specialty}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-slate-900">{vacataire.totalHours}h</p>
                                <p className="text-sm text-slate-600">
                                  {(vacataire.totalHours * vacataire.hourlyRate).toLocaleString()}€
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>

                  {/* Recent Activity */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Activité récente</CardTitle>
                      <CardDescription>Dernières actions</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        <div className="space-y-4">
                          {stats?.recentActivity.map((activity) => (
                            <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50">
                              <div className="mt-1">
                                {activity.action === 'CREATE' && <Check className="h-4 w-4 text-green-600" />}
                                {activity.action === 'UPDATE' && <Eye className="h-4 w-4 text-blue-600" />}
                                {activity.action === 'VALIDATE' && <Shield className="h-4 w-4 text-purple-600" />}
                                {activity.action === 'PAYMENT' && <Calculator className="h-4 w-4 text-emerald-600" />}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-slate-900">
                                  {activity.user?.name} - {activity.action} {activity.entity}
                                </p>
                                <p className="text-xs text-slate-600">
                                  {new Date(activity.createdAt).toLocaleString('fr-FR')}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeTab === 'vacataires' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-bold text-slate-900">Vacataires</h1>
                    <p className="text-slate-600 mt-2">Gérez vos enseignants vacataires</p>
                  </div>
                  <Dialog open={showAddVacataire} onOpenChange={setShowAddVacataire}>
                    <DialogTrigger asChild>
                      <Button className="bg-slate-900 text-white hover:bg-slate-800">
                        <Plus className="h-4 w-4 mr-2" />
                        Nouveau vacataire
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Ajouter un nouveau vacataire</DialogTitle>
                        <DialogDescription>
                          Remplissez les informations pour créer un nouveau profil de vacataire
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="firstName">Prénom *</Label>
                            <Input id="firstName" placeholder="Pierre" />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="lastName">Nom *</Label>
                            <Input id="lastName" placeholder="Dubois" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email *</Label>
                          <Input id="email" type="email" placeholder="pierre.dubois@email.com" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Téléphone</Label>
                          <Input id="phone" placeholder="+33 6 12 34 56 78" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="specialty">Spécialité</Label>
                          <Input id="specialty" placeholder="Intelligence Artificielle" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="hourlyRate">Taux horaire (€) *</Label>
                          <Input id="hourlyRate" type="number" placeholder="65" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="bankAccountIban">IBAN</Label>
                            <Input id="bankAccountIban" placeholder="FR76..." />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="bankAccountBic">BIC</Label>
                            <Input id="bankAccountBic" placeholder="XXXXXXXX" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="notes">Notes</Label>
                          <Textarea id="notes" placeholder="Informations supplémentaires..." rows={3} />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setShowAddVacataire(false)}>
                          Annuler
                        </Button>
                        <Button className="bg-slate-900 text-white hover:bg-slate-800">
                          Créer le vacataire
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                {/* Search and Filter */}
                <div className="mb-6 flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      placeholder="Rechercher un vacataire..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select defaultValue="all">
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Statut" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les statuts</SelectItem>
                      <SelectItem value="ACTIVE">Actif</SelectItem>
                      <SelectItem value="PENDING">En attente</SelectItem>
                      <SelectItem value="INACTIVE">Inactif</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Vacataires Table */}
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nom</TableHead>
                          <TableHead className="hidden md:table-cell">Email</TableHead>
                          <TableHead className="hidden lg:table-cell">Spécialité</TableHead>
                          <TableHead>Taux horaire</TableHead>
                          <TableHead>Statut</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {mockVacataires.map((vacataire) => (
                          <TableRow key={vacataire.id} className="hover:bg-slate-50">
                            <TableCell>
                              <div className="font-medium text-slate-900">
                                {vacataire.firstName} {vacataire.lastName}
                              </div>
                              <div className="text-sm text-slate-600 sm:hidden">
                                {vacataire.email}
                              </div>
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-slate-600">
                              {vacataire.email}
                            </TableCell>
                            <TableCell className="hidden lg:table-cell text-slate-600">
                              {vacataire.specialty}
                            </TableCell>
                            <TableCell className="font-medium text-slate-900">
                              {vacataire.hourlyRate}€/h
                            </TableCell>
                            <TableCell>{getStatusBadge(vacataire.status)}</TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem>
                                    <Eye className="h-4 w-4 mr-2" />
                                    Voir
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <FileText className="h-4 w-4 mr-2" />
                                    Contrats
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Clock className="h-4 w-4 mr-2" />
                                    Heures
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === 'hours' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-8">
                  <h1 className="text-3xl font-bold text-slate-900">Gestion des heures</h1>
                  <p className="text-slate-600 mt-2">Déclaration et validation des heures travaillées</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                  <Card className="border-yellow-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-600">Brouillons</p>
                          <p className="text-2xl font-bold text-slate-900">{stats?.hours.draft || 0}</p>
                        </div>
                        <Clock className="h-8 w-8 text-yellow-600" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-blue-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-600">Soumises</p>
                          <p className="text-2xl font-bold text-slate-900">{stats?.hours.submitted || 0}</p>
                        </div>
                        <Clock className="h-8 w-8 text-blue-600" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-purple-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-600">Validées</p>
                          <p className="text-2xl font-bold text-slate-900">{stats?.hours.validated || 0}</p>
                        </div>
                        <Check className="h-8 w-8 text-purple-600" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-green-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-600">Verrouillées</p>
                          <p className="text-2xl font-bold text-slate-900">{stats?.hours.locked || 0}</p>
                        </div>
                        <Shield className="h-8 w-8 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Dernières déclarations</CardTitle>
                    <CardDescription>À valider ou en attente de paiement</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12 text-slate-600">
                      <Clock className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                      <p>Sélectionnez un vacataire pour voir ses déclarations d'heures</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === 'contracts' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-8">
                  <h1 className="text-3xl font-bold text-slate-900">Contrats</h1>
                  <p className="text-slate-600 mt-2">Génération et gestion des contrats</p>
                </div>

                <Card>
                  <CardContent className="p-12 text-center">
                    <FileText className="h-16 w-16 mx-auto mb-4 text-slate-300" />
                    <h3 className="text-lg font-medium text-slate-900 mb-2">Module Contrats</h3>
                    <p className="text-slate-600 mb-6">
                      Générez automatiquement des contrats personnalisés pour vos vacataires.
                      Signatures électroniques et archivage automatique disponibles.
                    </p>
                    <Button className="bg-slate-900 text-white hover:bg-slate-800">
                      <FileText className="h-4 w-4 mr-2" />
                      Créer un contrat
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === 'payments' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-8">
                  <h1 className="text-3xl font-bold text-slate-900">Paie</h1>
                  <p className="text-slate-600 mt-2">Calcul automatique et export comptable</p>
                </div>

                <Card>
                  <CardContent className="p-12 text-center">
                    <Calculator className="h-16 w-16 mx-auto mb-4 text-slate-300" />
                    <h3 className="text-lg font-medium text-slate-900 mb-2">Module Paie</h3>
                    <p className="text-slate-600 mb-6">
                      Calcul automatique des paiements basé sur les heures validées.
                      Export Excel et PDF pour votre comptabilité.
                    </p>
                    <Button className="bg-slate-900 text-white hover:bg-slate-800">
                      <Calculator className="h-4 w-4 mr-2" />
                      Calculer la paie
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === 'audit' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-8">
                  <h1 className="text-3xl font-bold text-slate-900">Audit et justificatifs</h1>
                  <p className="text-slate-600 mt-2">Historique infalsifiable et rapports de contrôle</p>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Journal d'audit</CardTitle>
                    <CardDescription>Historique complet des actions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[500px]">
                      <div className="space-y-3">
                        {stats?.recentActivity.map((activity) => (
                          <div key={activity.id} className="flex items-start gap-3 p-4 rounded-lg bg-slate-50">
                            <div className="mt-1">
                              {activity.action === 'CREATE' && <Check className="h-5 w-5 text-green-600" />}
                              {activity.action === 'UPDATE' && <Eye className="h-5 w-5 text-blue-600" />}
                              {activity.action === 'VALIDATE' && <Shield className="h-5 w-5 text-purple-600" />}
                              {activity.action === 'PAYMENT' && <Calculator className="h-5 w-5 text-emerald-600" />}
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-slate-900">
                                {activity.user?.name}
                              </p>
                              <p className="text-sm text-slate-600">
                                {activity.action} - {activity.entity}
                              </p>
                              <p className="text-xs text-slate-500 mt-1">
                                {new Date(activity.createdAt).toLocaleString('fr-FR')}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
