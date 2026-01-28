import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PATCH - Update hour declaration (submit, validate, etc.)
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { status, validatedBy, rejectionReason } = body

    // Check if declaration exists
    const declaration = await db.hourDeclaration.findUnique({
      where: { id: params.id },
      include: {
        vacataire: true
      }
    })

    if (!declaration) {
      return NextResponse.json(
        { error: 'Déclaration non trouvée' },
        { status: 404 }
      )
    }

    // Validate status transitions
    const validTransitions: Record<string, string[]> = {
      'DRAFT': ['SUBMITTED', 'DELETED'],
      'SUBMITTED': ['VALIDATED', 'REJECTED'],
      'VALIDATED': ['LOCKED'],
      'REJECTED': ['SUBMITTED'],
      'LOCKED': []
    }

    if (!validTransitions[declaration.status]?.includes(status)) {
      return NextResponse.json(
        { error: 'Transition de statut invalide' },
        { status: 400 }
      )
    }

    // Update declaration
    const updateData: any = { status }

    if (status === 'SUBMITTED' && !declaration.submittedAt) {
      updateData.submittedAt = new Date()
    }

    if (status === 'VALIDATED' || status === 'LOCKED') {
      updateData.validatedAt = new Date()
      updateData.validatedBy = validatedBy
    }

    if (status === 'REJECTED') {
      updateData.rejectionReason = rejectionReason
    }

    const updatedDeclaration = await db.hourDeclaration.update({
      where: { id: params.id },
      data: updateData,
      include: {
        vacataire: true,
        contract: true,
        payment: true
      }
    })

    // Log audit
    await db.auditLog.create({
      data: {
        tenantId: declaration.tenantId,
        action: 'UPDATE',
        entity: 'HOURS',
        entityId: declaration.id,
        entityType: 'HourDeclaration',
        changes: JSON.stringify({ status, rejectionReason })
      }
    })

    return NextResponse.json({ declaration: updatedDeclaration })
  } catch (error) {
    console.error('Error updating hour declaration:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la déclaration d\'heures' },
      { status: 500 }
    )
  }
}
