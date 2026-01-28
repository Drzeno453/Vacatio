'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Check, ArrowRight, Shield, Clock, Users, BarChart3, FileText, Calculator, Archive, GraduationCap, Building2, Star, Menu, X as CloseIcon } from 'lucide-react'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'

type View = 'landing' | 'dashboard' | 'login' | 'register'

export default function Home() {
  const [view, setView] = useState<View>('landing')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  if (view === 'dashboard') {
    return <DashboardLayout onLogout={() => setView('landing')} />
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('landing')}>
              <GraduationCap className="h-8 w-8 text-slate-900" />
              <span className="text-xl font-bold text-slate-900">Vacatio</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Fonctionnalités</a>
              <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Comment ça marche</a>
              <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Tarifs</a>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setView('dashboard')}
              >
                Démo
              </Button>
              <Button
                size="sm"
                className="bg-slate-900 text-white hover:bg-slate-800"
                onClick={() => setView('dashboard')}
              >
                Essai gratuit
              </Button>
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <CloseIcon className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-white">
            <div className="container mx-auto px-4 py-4 space-y-4">
              <a href="#features" className="block text-sm font-medium text-slate-600">Fonctionnalités</a>
              <a href="#how-it-works" className="block text-sm font-medium text-slate-600">Comment ça marche</a>
              <a href="#pricing" className="block text-sm font-medium text-slate-600">Tarifs</a>
              <Separator />
              <div className="flex flex-col gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setView('dashboard')
                    setMobileMenuOpen(false)
                  }}
                >
                  Démo
                </Button>
                <Button
                  size="sm"
                  className="w-full bg-slate-900 text-white hover:bg-slate-800"
                  onClick={() => {
                    setView('dashboard')
                    setMobileMenuOpen(false)
                  }}
                >
                  Essai gratuit
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white py-20 sm:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <Badge className="mb-6 bg-slate-100 text-slate-700 hover:bg-slate-100 border-slate-200">
              <Star className="h-3 w-3 mr-1 fill-current" />
              Solution premium pour établissements d'enseignement supérieur
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight mb-6">
              Automatisez la gestion de vos<br />
              <span className="text-slate-600">enseignants vacataires</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
              Zéro erreur, zéro retard de paiement. Une plateforme complète qui transforme la gestion administrative de vos vacataires en expérience fluide.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-slate-900 text-white hover:bg-slate-800 text-base px-8 py-6"
                onClick={() => setView('dashboard')}
              >
                Essayer la démo
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-base px-8 py-6 border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                <Building2 className="mr-2 h-5 w-5" />
                Demander une démo
              </Button>
            </div>
            <div className="mt-8 flex items-center justify-center gap-6 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600" />
                Essai 14 jours
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600" />
                Sans engagement
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600" />
                Support dédié
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="features" className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Pourquoi choisir Vacatio ?
            </h2>
            <p className="text-lg text-slate-600">
              Une solution pensée par des professionnels de l'enseignement supérieur pour répondre à vos défis quotidiens
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-emerald-100 flex items-center justify-center mb-4">
                  <Clock className="h-6 w-6 text-emerald-600" />
                </div>
                <CardTitle className="text-xl">Réduction de 80% du temps administratif</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base text-slate-600">
                  Automatisez les tâches répétitives : déclarations, validations, calculs. Gagnez des heures précieuses chaque semaine.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-red-100 flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-red-600" />
                </div>
                <CardTitle className="text-xl">Suppression des erreurs de paie</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base text-slate-600">
                  Calculs automatisés et vérifications en temps réel. Dites adieu aux erreurs manuelles et aux litiges de paiement.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
                  <Archive className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="text-xl">Traçabilité totale</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base text-slate-600">
                  Historique infalsifiable, audit complet, justificatifs générés automatiquement. Préparez-vous aux contrôles en toute sérénité.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Une suite complète de fonctionnalités
            </h2>
            <p className="text-lg text-slate-600">
              Tous les outils nécessaires pour gérer efficacement vos vacataires
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex gap-4 p-6 rounded-xl bg-white border border-slate-200">
              <Users className="h-8 w-8 text-slate-900 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Gestion des vacataires</h3>
                <p className="text-sm text-slate-600">Fiches complètes, historique, statuts</p>
              </div>
            </div>

            <div className="flex gap-4 p-6 rounded-xl bg-white border border-slate-200">
              <Clock className="h-8 w-8 text-slate-900 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Suivi des heures</h3>
                <p className="text-sm text-slate-600">Déclaration, validation, verrouillage</p>
              </div>
            </div>

            <div className="flex gap-4 p-6 rounded-xl bg-white border border-slate-200">
              <FileText className="h-8 w-8 text-slate-900 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Contrats automatiques</h3>
                <p className="text-sm text-slate-600">Modèles personnalisables, archivage</p>
              </div>
            </div>

            <div className="flex gap-4 p-6 rounded-xl bg-white border border-slate-200">
              <Calculator className="h-8 w-8 text-slate-900 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Calcul de paie</h3>
                <p className="text-sm text-slate-600">Automatique, export comptable</p>
              </div>
            </div>

            <div className="flex gap-4 p-6 rounded-xl bg-white border border-slate-200">
              <Shield className="h-8 w-8 text-slate-900 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Justificatifs & audits</h3>
                <p className="text-sm text-slate-600">Historique, rapports, traçabilité</p>
              </div>
            </div>

            <div className="flex gap-4 p-6 rounded-xl bg-white border border-slate-200">
              <BarChart3 className="h-8 w-8 text-slate-900 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Tableaux de bord</h3>
                <p className="text-sm text-slate-600">Budget, prévisions, analytics</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Fonctionnement en 3 étapes
            </h2>
            <p className="text-lg text-slate-600">
              Simple, rapide, efficace
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            <div className="text-center">
              <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-900 text-white text-2xl font-bold mb-6">
                1
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">Créez vos vacataires</h3>
              <p className="text-slate-600">
                Importez ou créez les fiches de vos enseignants vacataires avec leurs diplômes, RIB et taux horaires.
              </p>
            </div>

            <div className="text-center">
              <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-900 text-white text-2xl font-bold mb-6">
                2
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">Ils déclarent leurs heures</h3>
              <p className="text-slate-600">
                Chaque vacataire déclare ses heures en ligne. Vous validez et verrouillez en un clic.
              </p>
            </div>

            <div className="text-center">
              <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-900 text-white text-2xl font-bold mb-6">
                3
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">Vous payez sans erreurs</h3>
              <p className="text-slate-600">
                Les calculs sont automatiques, les justificatifs générés. Exportez pour votre comptabilité.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-slate-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Des tarifs adaptés à vos besoins
            </h2>
            <p className="text-lg text-slate-600">
              Commencez petit, évoluez à votre rythme
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Starter */}
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-xl">Starter</CardTitle>
                <CardDescription>Pour les petites structures</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-slate-900">149€</span>
                  <span className="text-slate-600">/mois</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Jusqu'à 20 vacataires</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Suivi des heures</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Support email</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  variant="outline"
                  className="w-full border-slate-300 text-slate-700"
                  onClick={() => setView('dashboard')}
                >
                  Choisir Starter
                </Button>
              </CardFooter>
            </Card>

            {/* Pro - Recommended */}
            <Card className="border-2 border-slate-900 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <Badge className="bg-slate-900 text-white">Recommandé</Badge>
              </div>
              <CardHeader>
                <CardTitle className="text-xl">Pro</CardTitle>
                <CardDescription>Pour les établissements en croissance</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-slate-900">299€</span>
                  <span className="text-slate-600">/mois</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Vacataires illimités</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Contrats automatiques</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Calcul de paie</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Export comptable</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Support prioritaire</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full bg-slate-900 text-white hover:bg-slate-800"
                  onClick={() => setView('dashboard')}
                >
                  Choisir Pro
                </Button>
              </CardFooter>
            </Card>

            {/* Enterprise */}
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-xl">Enterprise</CardTitle>
                <CardDescription>Pour les grandes organisations</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-slate-900">Sur devis</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Multi-campus</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Personnalisation avancée</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">API d'intégration</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Support dédié 24/7</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  variant="outline"
                  className="w-full border-slate-300 text-slate-700"
                  onClick={() => setView('dashboard')}
                >
                  <Building2 className="mr-2 h-4 w-4" />
                  Contacter l'équipe
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-slate-900">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
              Prêt à transformer votre gestion des vacataires ?
            </h2>
            <p className="text-lg text-slate-300 mb-8">
              Rejoignez les établissements qui font confiance à Vacatio pour automatiser leurs processus et éliminer les erreurs de paiement.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-white text-slate-900 hover:bg-slate-100 text-base px-8 py-6"
                onClick={() => setView('dashboard')}
              >
                Essai gratuit 14 jours
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-base px-8 py-6 border-slate-600 text-white hover:bg-slate-800"
                onClick={() => setView('dashboard')}
              >
                <Building2 className="mr-2 h-5 w-5" />
                Demander une démo
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 mt-auto">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <GraduationCap className="h-6 w-6 text-slate-900" />
                <span className="font-bold text-slate-900">Vacatio</span>
              </div>
              <p className="text-sm text-slate-600">
                La solution premium pour la gestion des enseignants vacataires.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Produit</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#features" className="hover:text-slate-900">Fonctionnalités</a></li>
                <li><a href="#pricing" className="hover:text-slate-900">Tarifs</a></li>
                <li><a href="#" className="hover:text-slate-900">Sécurité</a></li>
                <li><a href="#" className="hover:text-slate-900">API</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Entreprise</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#" className="hover:text-slate-900">À propos</a></li>
                <li><a href="#" className="hover:text-slate-900">Blog</a></li>
                <li><a href="#" className="hover:text-slate-900">Carrières</a></li>
                <li><a href="#" className="hover:text-slate-900">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Légal</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#" className="hover:text-slate-900">Confidentialité</a></li>
                <li><a href="#" className="hover:text-slate-900">CGU</a></li>
                <li><a href="#" className="hover:text-slate-900">Mentions légales</a></li>
              </ul>
            </div>
          </div>
          <Separator className="my-8" />
          <div className="text-sm text-slate-600 text-center">
            © 2025 Vacatio. Tous droits réservés.
          </div>
        </div>
      </footer>
    </div>
  )
}
