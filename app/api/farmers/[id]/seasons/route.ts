import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const seasons = await prisma.season.findMany({
      where: { farmerId: params.id },
      include: {
        transactions: true
      }
    })
    return NextResponse.json(seasons)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch seasons' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { seasonName, rentPerBag } = await request.json()
    const season = await prisma.season.create({
      data: {
        seasonName,
        rentPerBag,
        farmerId: params.id
      }
    })
    return NextResponse.json(season, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create season' }, { status: 500 })
  }
}