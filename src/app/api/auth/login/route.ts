import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email et mot de passe requis' },
        { status: 400 }
      )
    }

    // Find user by email (any tenant - we'll verify tenant via domain later)
    const user = await db.user.findFirst({
      where: {
        email,
        isActive: true
      },
      include: {
        tenant: {
          include: {
            subscription: true
          }
        },
        vacataireProfile: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Email ou mot de passe incorrect' },
        { status: 401 }
      )
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password)

    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Email ou mot de passe incorrect' },
        { status: 401 }
      )
    }

    // Check subscription status (not for demo purposes)
    if (user.tenant.subscription?.status === 'CANCELLED') {
      return NextResponse.json(
        { error: 'Abonnement annulé' },
        { status: 403 }
      )
    }

    // Return user data (in production, use proper session/JWT)
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      user: userWithoutPassword,
      tenant: user.tenant
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la connexion' },
      { status: 500 }
    )
  }
}
