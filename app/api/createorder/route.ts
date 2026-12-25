import Razorpay from "razorpay";
import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/prisma-db";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { getPincodeDistance, WAREHOUSE_PINCODE } from "@/app/utils/pincodeDistance";

export async function POST(req: NextRequest) {
    try {
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_SECRET_ID;

    if (!keyId || !keySecret) {
        return NextResponse.json(
            { message: "Razorpay credentials are not configured." },
            { status: 500 }
        );
    }
    const { getUser } = getKindeServerSession();
    const user = await getUser();
    if (!user || !user.id) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const dbuser = await prisma.user.findUnique({
        where: {
            kindeId: user.id
        },
    })

    if (!dbuser) {
        return NextResponse.json({ message: "User not found in database" }, { status: 404 });
    }


    console.log("Before the creation of order the data to make order in db", req);

    const { pickupOption, billingPincode, amount: requestedAmount } = await req.json();
    let amount = Number(requestedAmount);


    const razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
    });


    let couriersoption: string;
    if (pickupOption === "home") {
        if (typeof billingPincode !== "string" || !/^\d{6}$/.test(billingPincode)) {
            return NextResponse.json(
                { message: "A valid 6-digit pincode is required for home delivery." },
                { status: 400 }
            );
        }

        let distanceinkm: number;
        try {
            ({ distanceInKm: distanceinkm } = await getPincodeDistance(billingPincode, WAREHOUSE_PINCODE));
        } catch (error) {
            console.error(
                "Delivery distance lookup failed:",
                error instanceof Error ? error.message : "Unknown error"
            );
            return NextResponse.json(
                { message: "Could not verify delivery distance. Check the pincode or choose warehouse pickup." },
                { status: 502 }
            );
        }
        console.log("Distance in km between billing pincode and warehouse pincode:", distanceinkm);

        if (distanceinkm > 20) {
            amount += 100 * 100;
            couriersoption = "HOME";
        } else {
            couriersoption = "PAYALFABRICS";
        }
    } else if (pickupOption === "warehouse") {
        couriersoption = "WAREHOUSE";
    } else {
        return NextResponse.json(
            { message: "Invalid pickup option" },
            { status: 400 }
        );
    }


    const order = await razorpay.orders.create({
        amount,
        currency: "INR",
    });

    console.log("Created Razorpay order:", order);

    const firstcreationoforder = await prisma.order.create({
        data: {
            totalAmount: amount / 100,
            razorpayOrderId: order.id,
            userId: dbuser.id,
            orderedBy: user.given_name || "Unknown User",
            pickOption: couriersoption,
        },
    })
    if (!firstcreationoforder) {
        return NextResponse.json({ message: "Error creating order" }, { status: 500 });
    }

    return NextResponse.json({ order, couriersoption });
    } catch (error) {
        console.error(
                "Checkout order creation failed:",
                error instanceof Error ? error.name : "Unknown error"
        );
        return NextResponse.json(
                { message: "Unable to create checkout order. Please try again." },
                { status: 500 }
        );
    }
}