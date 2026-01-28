import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const registerSchema = z.object({
  tenantName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
  plan: z.enum(['STARTER', 'PRO', 'ENTERPRISE']).default('STARTER')
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input
    const validatedData = registerSchema.parse(body)
    const { tenantName, email, password, name, plan } = validatedData

    // Check if email already exists
    const existingUser = await db.user.findFirst({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Un compte avec cet email existe déjà' },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create tenant slug
    const slug = tenantName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')

    // Create tenant with subscription
    const tenant = await db.tenant.create({
      data: {
        name: tenantName,
        slug: `${slug}-${Date.now()}`,
        subscription: {
          create: {
            plan,
            status: 'TRIAL',
            maxVacataires: plan === 'STARTER' ? 20 : 999999,
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days trial
          }
        }
      }
    })

    // Create admin user
    const user = await db.user.create({
      data: {
        tenantId: tenant.id,
        email,
        password: hashedPassword,
        name,
        role: 'ADMIN',
        isActive: true
      },
      include: {
        tenant: {
          include: {
            subscription: true
          }
        }
      }
    })

    // Log audit
    await db.auditLog.create({
      data: {
        tenantId: tenant.id,
        userId: user.id,
        action: 'CREATE',
        entity: 'USER',
        entityId: user.id,
        entityType: 'User',
        changes: JSON.stringify({ email, name, role: 'ADMIN' })
      }
    })

    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      user: userWithoutPassword,
      tenant: user.tenant
    }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Register error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de l\'inscription' },
      { status: 500 }
    )
  }
}
