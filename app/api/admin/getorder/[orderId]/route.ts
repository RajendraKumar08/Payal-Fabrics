import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/prisma-db";
import { getAdminAuthorizationError } from "@/app/utils/requireAdmin";

export async function GET(request: NextRequest){
    const authorizationError = await getAdminAuthorizationError();
    if (authorizationError) return authorizationError;

    const orderId = request.nextUrl.pathname.split("/").pop();
    const response = await prisma.orderItem.findMany({
        where: {
            orderId: orderId as string
        }
    })
    return NextResponse.json(response);
}