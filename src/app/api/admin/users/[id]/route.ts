import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/db';
import { verifyToken, TokenPayload } from '@/lib/jwt';

async function getLoggedUser(): Promise<TokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const loggedUser = await getLoggedUser();
    if (!loggedUser || loggedUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const { name, email, phone, role } = body;

    if (!name || !email || !role) {
      return NextResponse.json({ error: 'Name, email, and role are required' }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Lockout protection: Cannot change the role of the last administrator
    if (targetUser.role === 'ADMIN' && role !== 'ADMIN') {
      const adminCount = await prisma.user.count({
        where: { role: 'ADMIN' }
      });
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: 'Cannot demote the last administrator. There must be at least one administrator.' },
          { status: 400 }
        );
      }
    }

    const emailNormalized = email.trim().toLowerCase();

    // Check if another user already has this email
    const existingUser = await prisma.user.findUnique({
      where: { email: emailNormalized }
    });

    if (existingUser && existingUser.id !== id) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        name: name.trim(),
        email: emailNormalized,
        phone: phone ? phone.trim() : null,
        role: role as any
      }
    });

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error: any) {
    console.error('Update user error:', error);
    return NextResponse.json({ error: 'Failed to update user: ' + error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const loggedUser = await getLoggedUser();
    if (!loggedUser || loggedUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id } = await params;

    // Self-deletion check
    if (id === loggedUser.userId) {
      return NextResponse.json({ error: 'You cannot delete your own administrator account' }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Last admin protection
    if (targetUser.role === 'ADMIN') {
      const adminCount = await prisma.user.count({
        where: { role: 'ADMIN' }
      });
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: 'Cannot delete the last administrator account. There must be at least one administrator.' },
          { status: 400 }
        );
      }
    }

    // Check relations that might prevent deletion
    // e.g., if customer has orders, block it gracefully
    const ordersCount = await prisma.order.count({
      where: { userId: id }
    });

    if (ordersCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete this user because they have active purchase or service orders.' },
        { status: 400 }
      );
    }

    await prisma.user.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: 'User deleted successfully' });
  } catch (error: any) {
    console.error('Delete user error:', error);
    return NextResponse.json({ error: 'Failed to delete user: ' + error.message }, { status: 500 });
  }
}
