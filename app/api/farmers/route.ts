import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const farmers = await prisma.farmer.findMany({
      include: {
        seasons: {
          include: {
            transactions: true
          }
        }
      }
    })
    return NextResponse.json(farmers)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch farmers' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, phone, village } = await request.json()
    const farmer = await prisma.farmer.create({
      data: {
        name,
        phone,
        village
      }
    })
    return NextResponse.json(farmer, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create farmer' }, { status: 500 })
  }
}