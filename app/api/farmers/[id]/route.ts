import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const farmer = await prisma.farmer.findUnique({
      where: { id: params.id },
      include: {
        seasons: {
          include: {
            transactions: true
          }
        }
      }
    })
    if (!farmer) {
      return NextResponse.json({ error: 'Farmer not found' }, { status: 404 })
    }
    return NextResponse.json(farmer)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch farmer' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { name, phone, village } = await request.json()
    const farmer = await prisma.farmer.update({
      where: { id: params.id },
      data: {
        name,
        phone,
        village
      }
    })
    return NextResponse.json(farmer)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update farmer' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.farmer.delete({
      where: { id: params.id }
    })
    return NextResponse.json({ message: 'Farmer deleted' })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete farmer' }, { status: 500 })
  }
}