import Link from "next/link";
import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAdminAccessStatus } from "@/app/utils/requireAdmin";

interface AdminLayoutProps {
    children: ReactNode;
}

const AdminLayout = async ({
    children,
}: AdminLayoutProps) => {
    const accessStatus = await getAdminAccessStatus();
    if (accessStatus !== "authorized") redirect("/");

    return (
        <>

            <nav className="flex justify-center gap-6 py-4 bg-pink-100">

                <Link
                    className="bg-pink-500 text-white px-4 py-2 rounded-xl hover:bg-pink-600 transition-all"
                    href="/admin/createitem"
                >
                    Create Product
                </Link>

                <Link
                    className="bg-pink-500 text-white px-4 py-2 rounded-xl hover:bg-pink-600 transition-all"
                    href="/admin/updateitem"
                >
                    Update Product
                </Link>
                <Link
                    className="bg-pink-500 text-white px-4 py-2 rounded-xl hover:bg-pink-600 transition-all"
                    href="/admin/orderspage"
                >
                    Orders
                </Link>

            </nav>

            <div>
                {children}
            </div>

        </>
    );
};

export default AdminLayout;