import { User } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { prisma } from './prisma';

const JWT_SECRET = process.env.JWT_SECRET!;

export async function getCurrentUser(): Promise<User | null | undefined> {
  const token = (await cookies()).get('auth_token')?.value;
  console.log('token  ' + token);

  if (!token) return null;

  const currentUser = jwt.verify(token, JWT_SECRET) as {
    id: number;
    email: string;
    name: string;
  };

  const user = await prisma.user.findUnique({
    where: {
      id: currentUser.id,
      email: currentUser.email,
    },
  });

  return user;
}
