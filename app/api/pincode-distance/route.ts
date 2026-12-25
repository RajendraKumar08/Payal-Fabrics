import { NextRequest, NextResponse } from "next/server";
import { getPincodeDistance } from "@/app/utils/pincodeDistance";

const isValidPincode = (value: unknown): value is string => {
  return typeof value === "string" && /^[0-9]{6}$/.test(value.trim());
};

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { pincode1, pincode2 } = body;

  if (!isValidPincode(pincode1) || !isValidPincode(pincode2)) {
    return NextResponse.json(
      { message: "Both pincode1 and pincode2 must be valid 6-digit pincodes." },
      { status: 400 }
    );
  }

  try {
    const { distanceInKm, from, to } = await getPincodeDistance(
      pincode1.trim(),
      pincode2.trim()
    );

    return NextResponse.json({
      pincode1: pincode1.trim(),
      pincode2: pincode2.trim(),
      distanceInKm: Number(distanceInKm.toFixed(3)),
      unit: "km",
      from,
      to,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to calculate distance.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
