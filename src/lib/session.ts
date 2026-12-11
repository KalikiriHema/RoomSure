import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { authOptions } from "@/lib/auth";

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

export async function requireSession(): Promise<
  { user: AuthenticatedUser; error?: never } | { user?: never; error: NextResponse }
> {
  const session = await getServerSession(authOptions);
  const sessionUser = session?.user as { id?: string; role?: string } | undefined;

  if (!sessionUser?.id) {
    return {
      error: NextResponse.json(
        { error: "Authentication required. Please Sign In." },
        { status: 401 }
      ),
    };
  }

  const role = Object.values(UserRole).includes(sessionUser.role as UserRole)
    ? (sessionUser.role as UserRole)
    : UserRole.SEEKER;

  return {
    user: {
      id: sessionUser.id,
      role,
    },
  };
}
