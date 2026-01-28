import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const tenantId = searchParams.get('tenantId')

    if (!tenantId) {
      return NextResponse.json(
        { error: 'Tenant ID requis' },
        { status: 400 }
      )
    }

    // Get current month start and end
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    // Vacataire counts by status
    const vacataireStats = await db.vacataire.groupBy({
      by: ['status'],
      where: { tenantId },
      _count: true
    })

    const vacataireCounts = {
      total: 0,
      active: 0,
      pending: 0,
      inactive: 0
    }

    vacataireStats.forEach(stat => {
      vacataireCounts.total += stat._count
      if (stat.status === 'ACTIVE') vacataireCounts.active = stat._count
      if (stat.status === 'PENDING') vacataireCounts.pending = stat._count
      if (stat.status === 'INACTIVE') vacataireCounts.inactive = stat._count
    })

    // Hours declarations by status (current month)
    const hoursStats = await db.hourDeclaration.groupBy({
      by: ['status'],
      where: {
        tenantId,
        periodStart: {
          gte: monthStart,
          lte: monthEnd
        }
      },
      _count: true,
      _sum: {
        totalHours: true
      }
    })

    const hoursStatsFormatted = {
      total: 0,
      draft: 0,
      submitted: 0,
      validated: 0,
      locked: 0,
      totalHours: 0
    }

    hoursStats.forEach(stat => {
      hoursStatsFormatted.total += stat._count
      if (stat.status === 'DRAFT') hoursStatsFormatted.draft = stat._count
      if (stat.status === 'SUBMITTED') hoursStatsFormatted.submitted = stat._count
      if (stat.status === 'VALIDATED') hoursStatsFormatted.validated = stat._count
      if (stat.status === 'LOCKED') hoursStatsFormatted.locked = stat._count
      hoursStatsFormatted.totalHours += stat._sum.totalHours || 0
    })

    // Payment stats (current month)
    const paymentStats = await db.payment.aggregate({
      where: {
        tenantId,
        paidAt: {
          gte: monthStart,
          lte: monthEnd
        }
      },
      _count: true,
      _sum: {
        amount: true,
        totalAmount: true
      }
    })

    // Budget by department
    const departmentStats = await db.department.findMany({
      where: { tenantId, isActive: true },
      include: {
        _count: {
          select: { vacataires: true }
        }
      }
    })

    // Recent activity (audit logs)
    const recentActivity = await db.auditLog.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    // Vacataires with most hours (current year)
    const yearStart = new Date(now.getFullYear(), 0, 1)
    const topVacataires = await db.hourDeclaration.groupBy({
      by: ['vacataireId'],
      where: {
        tenantId,
        periodStart: { gte: yearStart },
        status: { in: ['VALIDATED', 'LOCKED'] }
      },
      _sum: {
        totalHours: true
      },
      orderBy: {
        _sum: {
          totalHours: 'desc'
        }
      },
      take: 5
    })

    const topVacatairesWithDetails = await Promise.all(
      topVacataires.map(async (stat) => {
        const vacataire = await db.vacataire.findUnique({
          where: { id: stat.vacataireId }
        })
        return {
          ...vacataire,
          totalHours: stat._sum.totalHours || 0
        }
      })
    )

    // Get subscription info
    const subscription = await db.subscription.findUnique({
      where: { tenantId }
    })

    return NextResponse.json({
      vacataires: vacataireCounts,
      hours: hoursStatsFormatted,
      payments: {
        count: paymentStats._count,
        totalAmount: paymentStats._sum.totalAmount || 0,
        taxAmount: paymentStats._sum.amount || 0
      },
      departments: departmentStats,
      recentActivity,
      topVacataires: topVacatairesWithDetails,
      subscription
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des statistiques' },
      { status: 500 }
    )
  }
}
