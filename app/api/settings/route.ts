import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    let settings = await prisma.settings.findUnique({
      where: { id: 'settings' }
    })
    if (!settings) {
      settings = await prisma.settings.create({
        data: {
          totalCapacity: 1000,
          rentPerBag: 10.0
        }
      })
    }
    return NextResponse.json(settings)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { totalCapacity, rentPerBag } = await request.json()
    const settings = await prisma.settings.upsert({
      where: { id: 'settings' },
      update: {
        totalCapacity,
        rentPerBag
      },
      create: {
        totalCapacity,
        rentPerBag
      }
    })
    return NextResponse.json(settings)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }
}