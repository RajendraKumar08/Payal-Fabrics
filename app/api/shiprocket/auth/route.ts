// import axios from "axios";
import { NextResponse } from "next/server";
import {cookies} from "next/headers";
import { getAdminAuthorizationError } from "@/app/utils/requireAdmin";

export async function POST() {
    const authorizationError = await getAdminAuthorizationError();
    if (authorizationError) return authorizationError;

    const cookieStore = await cookies();
    const token = cookieStore.get("shiprocket_token")?.value;
    if(token){
        return NextResponse.json({token});
    }
    try {
        const response = await fetch(`${process.env.SHIPROCKET_API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email: process.env.SHIPROCKET_API_EMAIL,
                password: process.env.SHIPROCKET_API_PASSWORD,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            return NextResponse.json(
                {
                    message: "ShipRocket authentication failed",
                    error: data,    
                    
                    
                },
                { status: response.status }
            );
        }

        if (!data?.token) {
            return NextResponse.json(
                {
                    message: "ShipRocket authentication returned no token",
                    error: data,
                },
                { status: 500 }
            );
        }

        cookieStore.set("shiprocket_token", data.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60 * 24, // 1 hour
            path: "/",
        });

        return NextResponse.json({
            token: data.token,
        });
    } catch (error: unknown) {
        return NextResponse.json(
            {
                message: "Authentication failed",
                error: error instanceof Error ? error.message : String(error),
            },
            { status: 500 }
        );
    }
}