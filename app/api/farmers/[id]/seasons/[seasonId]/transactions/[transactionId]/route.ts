import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string; seasonId: string; transactionId: string } }
) {
  try {
    const { type, bags, payment, amount, note } = await request.json()
    const transaction = await prisma.transaction.update({
      where: { id: params.transactionId, seasonId: params.seasonId },
      data: {
        type,
        bags,
        payment,
        amount,
        note
      }
    })
    return NextResponse.json(transaction)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update transaction' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; seasonId: string; transactionId: string } }
) {
  try {
    await prisma.transaction.delete({
      where: { id: params.transactionId, seasonId: params.seasonId }
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete transaction' }, { status: 500 })
  }
}