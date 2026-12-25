import { NextResponse } from "next/server";
import { prisma } from "@/prisma-db";
import { getAdminAuthorizationError } from "@/app/utils/requireAdmin";





export async function GET(){
    const authorizationError = await getAdminAuthorizationError();
    if (authorizationError) return authorizationError;

    try{
        const response = await prisma.order.findMany({
            orderBy: {
                updatedAt: 'desc'
            }
        });
        console.log("Responses in gerallorder page", response);
        return NextResponse.json(response);
    }
    catch(error){
        console.log("Error fetching order in admin", error);
        return NextResponse.json({message: "Error fetching order in admin", status: 500});
    }
}