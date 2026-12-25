export const WAREHOUSE_PINCODE = "396360";

const warehouseCoordinates = {
    lat: 20.8219484,
    lng: 72.9945472,
};

interface Coordinates {
    lat: number;
    lng: number;
}

interface NominatimResult {
    lat?: string;
    lon?: string;
}

interface OpenCageResponse {
    results?: Array<{
        geometry?: {
            lat?: number;
            lng?: number;
        };
    }>;
}

const coordinateCache = new Map<string, Coordinates>();
const coordinatesInFlight = new Map<string, Promise<Coordinates>>();
let nominatimQueue: Promise<void> = Promise.resolve();
let lastNominatimRequestAt = 0;

async function getNominatimCoordinates(pincode: string): Promise<Coordinates> {
    const request = nominatimQueue.then(async () => {
        const waitMs = Math.max(0, 1000 - (Date.now() - lastNominatimRequestAt));
        if (waitMs > 0) {
            await new Promise((resolve) => setTimeout(resolve, waitMs));
        }

        lastNominatimRequestAt = Date.now();
        const url = new URL("https://nominatim.openstreetmap.org/search");
        url.searchParams.set("postalcode", pincode);
        url.searchParams.set("country", "India");
        url.searchParams.set("format", "jsonv2");
        url.searchParams.set("limit", "1");

        const response = await fetch(url, {
            headers: { "User-Agent": "PayalFabricsCheckout/1.0" },
        });

        if (!response.ok) {
            throw new Error(`Postcode lookup returned status ${response.status}.`);
        }

        const results = (await response.json()) as NominatimResult[];
        const latitude = Number(results[0]?.lat);
        const longitude = Number(results[0]?.lon);

        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
            throw new Error(`Coordinates not found for pincode ${pincode}.`);
        }

        return { lat: latitude, lng: longitude };
    });

    nominatimQueue = request.then(() => undefined, () => undefined);
    return request;
}

async function getCoordinates(pincode: string): Promise<Coordinates> {
    if (pincode === WAREHOUSE_PINCODE) {
        return warehouseCoordinates;
    }

    const cached = coordinateCache.get(pincode);
    if (cached) {
        return cached;
    }

    const pending = coordinatesInFlight.get(pincode);
    if (pending) {
        return pending;
    }

    const lookup = (async () => {
        const apiKey = process.env.OPENCAGE_API_KEY;
        if (!apiKey || process.env.GEOCODING_PROVIDER !== "opencage") {
            return getNominatimCoordinates(pincode);
        }

        try {
            const response = await fetch(
                `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(`${pincode}, India`)}&key=${apiKey}&limit=1`
            );

            if (!response.ok) {
                throw new Error(`OpenCage returned status ${response.status}.`);
            }

            const data = (await response.json()) as OpenCageResponse;
            const geometry = data.results?.[0]?.geometry;

            if (typeof geometry?.lat !== "number" || typeof geometry.lng !== "number") {
                throw new Error(`Coordinates not found for pincode ${pincode}.`);
            }

            return { lat: geometry.lat, lng: geometry.lng };
        } catch {
            return getNominatimCoordinates(pincode);
        }
    })();

    coordinatesInFlight.set(pincode, lookup);

    try {
        const coordinates = await lookup;
        coordinateCache.set(pincode, coordinates);
        return coordinates;
    } finally {
        coordinatesInFlight.delete(pincode);
    }
}

export async function getPincodeDistance(pincode1: string, pincode2: string) {
    const [from, to] = await Promise.all([
        getCoordinates(pincode1),
        getCoordinates(pincode2),
    ]);

    const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
    const earthRadiusKm = 6371;
    const latitudeDelta = toRadians(to.lat - from.lat);
    const longitudeDelta = toRadians(to.lng - from.lng);
    const haversineTerm =
        Math.sin(latitudeDelta / 2) ** 2 +
        Math.cos(toRadians(from.lat)) *
            Math.cos(toRadians(to.lat)) *
            Math.sin(longitudeDelta / 2) ** 2;
    const centralAngle = 2 * Math.atan2(Math.sqrt(haversineTerm), Math.sqrt(1 - haversineTerm));

    return {
        distanceInKm: earthRadiusKm * centralAngle,
        from,
        to,
    };
}