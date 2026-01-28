import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'

const vacataireSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().default('France'),
  specialty: z.string().optional(),
  education: z.string().optional(),
  birthDate: z.string().optional(),
  socialSecurityNumber: z.string().optional(),
  bankAccountOwner: z.string().optional(),
  bankAccountIban: z.string().optional(),
  bankAccountBic: z.string().optional(),
  hourlyRate: z.number().min(0),
  contractType: z.enum(['CDI', 'CDD', 'FREELANCE']).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING', 'ARCHIVED']).default('ACTIVE'),
  notes: z.string().optional()
})

// GET - List all vacataires for a tenant
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const tenantId = searchParams.get('tenantId')
    const status = searchParams.get('status')
    const departmentId = searchParams.get('departmentId')

    if (!tenantId) {
      return NextResponse.json(
        { error: 'Tenant ID requis' },
        { status: 400 }
      )
    }

    const where: any = { tenantId }

    if (status) {
      where.status = status
    }

    if (departmentId) {
      where.departmentId = departmentId
    }

    const vacataires = await db.vacataire.findMany({
      where,
      include: {
        department: true,
        contracts: {
          where: { status: 'ACTIVE' },
          take: 1
        },
        hoursDeclarations: {
          orderBy: { createdAt: 'desc' },
          take: 5
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ vacataires })
  } catch (error) {
    console.error('Error fetching vacataires:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des vacataires' },
      { status: 500 }
    )
  }
}

// POST - Create a new vacataire
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { tenantId, ...vacataireData } = body

    if (!tenantId) {
      return NextResponse.json(
        { error: 'Tenant ID requis' },
        { status: 400 }
      )
    }

    // Check if vacataire with same email exists in this tenant
    const existingVacataire = await db.vacataire.findFirst({
      where: {
        tenantId,
        email: vacataireData.email
      }
    })

    if (existingVacataire) {
      return NextResponse.json(
        { error: 'Un vacataire avec cet email existe déjà' },
        { status: 409 }
      )
    }

    // Check subscription limit
    const subscription = await db.subscription.findUnique({
      where: { tenantId }
    })

    if (subscription && subscription.maxVacataires) {
      const currentCount = await db.vacataire.count({
        where: { tenantId }
      })

      if (currentCount >= subscription.maxVacataires) {
        return NextResponse.json(
          { error: `Limite de ${subscription.maxVacataires} vacataires atteinte. Veuillez passer à un plan supérieur.` },
          { status: 403 }
        )
      }
    }

    // Validate data
    const validatedData = vacataireSchema.parse(vacataireData)

    // Create vacataire
    const vacataire = await db.vacataire.create({
      data: {
        tenantId,
        ...validatedData,
        birthDate: validatedData.birthDate ? new Date(validatedData.birthDate) : null
      },
      include: {
        department: true
      }
    })

    // Log audit
    await db.auditLog.create({
      data: {
        tenantId,
        action: 'CREATE',
        entity: 'VACATAIRE',
        entityId: vacataire.id,
        entityType: 'Vacataire',
        changes: JSON.stringify({ email: vacataire.email, name: `${vacataire.firstName} ${vacataire.lastName}` })
      }
    })

    return NextResponse.json({ vacataire }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating vacataire:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du vacataire' },
      { status: 500 }
    )
  }
}
