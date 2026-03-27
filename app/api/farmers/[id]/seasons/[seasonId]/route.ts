import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; seasonId: string } }
) {
  try {
    await prisma.season.delete({
      where: { id: params.seasonId, farmerId: params.id }
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete season' }, { status: 500 })
  }
}