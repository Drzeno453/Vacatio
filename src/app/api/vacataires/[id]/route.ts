import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'

const vacataireUpdateSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
  specialty: z.string().optional(),
  education: z.string().optional(),
  birthDate: z.string().optional(),
  socialSecurityNumber: z.string().optional(),
  bankAccountOwner: z.string().optional(),
  bankAccountIban: z.string().optional(),
  bankAccountBic: z.string().optional(),
  hourlyRate: z.number().min(0).optional(),
  contractType: z.enum(['CDI', 'CDD', 'FREELANCE']).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING', 'ARCHIVED']).optional(),
  departmentId: z.string().optional(),
  notes: z.string().optional()
})

// GET - Get a single vacataire
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const vacataire = await db.vacataire.findUnique({
      where: { id: params.id },
      include: {
        department: true,
        contracts: {
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        hoursDeclarations: {
          orderBy: { createdAt: 'desc' },
          take: 20
        },
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 20
        }
      }
    })

    if (!vacataire) {
      return NextResponse.json(
        { error: 'Vacataire non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json({ vacataire })
  } catch (error) {
    console.error('Error fetching vacataire:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du vacataire' },
      { status: 500 }
    )
  }
}

// PATCH - Update a vacataire
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validatedData = vacataireUpdateSchema.parse(body)

    // Check if vacataire exists
    const existingVacataire = await db.vacataire.findUnique({
      where: { id: params.id }
    })

    if (!existingVacataire) {
      return NextResponse.json(
        { error: 'Vacataire non trouvé' },
        { status: 404 }
      )
    }

    // If email is being changed, check for duplicates
    if (validatedData.email && validatedData.email !== existingVacataire.email) {
      const duplicateVacataire = await db.vacataire.findFirst({
        where: {
          tenantId: existingVacataire.tenantId,
          email: validatedData.email,
          id: { not: params.id }
        }
      })

      if (duplicateVacataire) {
        return NextResponse.json(
          { error: 'Un vacataire avec cet email existe déjà' },
          { status: 409 }
        )
      }
    }

    // Update vacataire
    const vacataire = await db.vacataire.update({
      where: { id: params.id },
      data: {
        ...validatedData,
        birthDate: validatedData.birthDate ? new Date(validatedData.birthDate) : undefined
      },
      include: {
        department: true
      }
    })

    // Log audit
    await db.auditLog.create({
      data: {
        tenantId: existingVacataire.tenantId,
        action: 'UPDATE',
        entity: 'VACATAIRE',
        entityId: vacataire.id,
        entityType: 'Vacataire',
        changes: JSON.stringify(validatedData)
      }
    })

    return NextResponse.json({ vacataire })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error updating vacataire:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du vacataire' },
      { status: 500 }
    )
  }
}

// DELETE - Delete a vacataire
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if vacataire exists
    const vacataire = await db.vacataire.findUnique({
      where: { id: params.id }
    })

    if (!vacataire) {
      return NextResponse.json(
        { error: 'Vacataire non trouvé' },
        { status: 404 }
      )
    }

    // Check if vacataire has active contracts or unpaid hours
    const activeContracts = await db.contract.count({
      where: {
        vacataireId: params.id,
        status: 'ACTIVE'
      }
    })

    const pendingHours = await db.hourDeclaration.count({
      where: {
        vacataireId: params.id,
        status: { in: ['SUBMITTED', 'VALIDATED', 'LOCKED'] }
      }
    })

    if (activeContracts > 0 || pendingHours > 0) {
      return NextResponse.json(
        { error: 'Impossible de supprimer un vacataire avec des contrats actifs ou des heures en cours' },
        { status: 409 }
      )
    }

    // Archive instead of delete
    const archivedVacataire = await db.vacataire.update({
      where: { id: params.id },
      data: { status: 'ARCHIVED' }
    })

    // Log audit
    await db.auditLog.create({
      data: {
        tenantId: vacataire.tenantId,
        action: 'ARCHIVE',
        entity: 'VACATAIRE',
        entityId: vacataire.id,
        entityType: 'Vacataire',
        changes: JSON.stringify({ email: vacataire.email })
      }
    })

    return NextResponse.json({ vacataire: archivedVacataire })
  } catch (error) {
    console.error('Error deleting vacataire:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du vacataire' },
      { status: 500 }
    )
  }
}
