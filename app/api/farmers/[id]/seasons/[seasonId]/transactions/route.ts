import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string; seasonId: string } }
) {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { seasonId: params.seasonId },
      orderBy: { date: 'desc' }
    })
    return NextResponse.json(transactions)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string; seasonId: string } }
) {
  try {
    const { type, bags, payment, amount, note } = await request.json()
    const transaction = await prisma.transaction.create({
      data: {
        type,
        bags,
        payment,
        amount,
        note,
        seasonId: params.seasonId
      }
    })
    return NextResponse.json(transaction, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create transaction' }, { status: 500 })
  }
}