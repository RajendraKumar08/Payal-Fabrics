import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/prisma-db";

export async function getAdminAccessStatus(): Promise<"unauthenticated" | "forbidden" | "authorized"> {
    const { getUser } = getKindeServerSession();
    const user = await getUser();

    if (!user?.id) {
        return "unauthenticated";
    }

    const dbUser = await prisma.user.findUnique({
        where: { kindeId: user.id },
        select: { role: true },
    });

    if (dbUser?.role !== "ADMIN") {
        return "forbidden";
    }

    return "authorized";
}

export async function getAdminAuthorizationError(): Promise<NextResponse | null> {
    const status = await getAdminAccessStatus();

    if (status === "unauthenticated") {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (status === "forbidden") {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    return null;
}