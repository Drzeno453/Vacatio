import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'

const hourDeclarationSchema = z.object({
  vacataireId: z.string(),
  contractId: z.string().optional(),
  periodStart: z.string(),
  periodEnd: z.string(),
  hours: z.array(z.object({
    date: z.string(),
    courseCode: z.string(),
    hours: z.number().min(0),
    subject: z.string(),
    location: z.string().optional()
  })),
  notes: z.string().optional()
})

// GET - List hour declarations
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const tenantId = searchParams.get('tenantId')
    const vacataireId = searchParams.get('vacataireId')
    const status = searchParams.get('status')

    if (!tenantId) {
      return NextResponse.json(
        { error: 'Tenant ID requis' },
        { status: 400 }
      )
    }

    const where: any = { tenantId }

    if (vacataireId) {
      where.vacataireId = vacataireId
    }

    if (status) {
      where.status = status
    }

    const declarations = await db.hourDeclaration.findMany({
      where,
      include: {
        vacataire: {
          include: {
            department: true
          }
        },
        contract: true,
        payment: true
      },
      orderBy: { periodStart: 'desc' }
    })

    return NextResponse.json({ declarations })
  } catch (error) {
    console.error('Error fetching hour declarations:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des déclarations d\'heures' },
      { status: 500 }
    )
  }
}

// POST - Create a new hour declaration
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { tenantId, ...declarationData } = body

    if (!tenantId) {
      return NextResponse.json(
        { error: 'Tenant ID requis' },
        { status: 400 }
      )
    }

    // Validate data
    const validatedData = hourDeclarationSchema.parse(declarationData)

    // Calculate total hours
    const totalHours = validatedData.hours.reduce((sum, h) => sum + h.hours, 0)

    // Get vacataire info for tenantId
    const vacataire = await db.vacataire.findUnique({
      where: { id: validatedData.vacataireId }
    })

    if (!vacataire) {
      return NextResponse.json(
        { error: 'Vacataire non trouvé' },
        { status: 404 }
      )
    }

    // Create hour declaration
    const declaration = await db.hourDeclaration.create({
      data: {
        tenantId,
        vacataireId: validatedData.vacataireId,
        contractId: validatedData.contractId,
        periodStart: new Date(validatedData.periodStart),
        periodEnd: new Date(validatedData.periodEnd),
        hours: JSON.stringify(validatedData.hours),
        totalHours,
        notes: validatedData.notes,
        status: 'DRAFT',
        submittedAt: null,
        validatedAt: null
      },
      include: {
        vacataire: true,
        contract: true
      }
    })

    // Log audit
    await db.auditLog.create({
      data: {
        tenantId,
        action: 'CREATE',
        entity: 'HOURS',
        entityId: declaration.id,
        entityType: 'HourDeclaration',
        changes: JSON.stringify({
          vacataireId: validatedData.vacataireId,
          totalHours,
          period: `${validatedData.periodStart} - ${validatedData.periodEnd}`
        })
      }
    })

    return NextResponse.json({ declaration }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating hour declaration:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de la déclaration d\'heures' },
      { status: 500 }
    )
  }
}
