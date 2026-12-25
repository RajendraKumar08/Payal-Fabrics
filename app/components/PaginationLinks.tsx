import Link from "next/link";

type PaginationLinksProps = {
    currentPage: number;
    totalPages: number;
    hrefBase: string;
};

export default function PaginationLinks({
    currentPage,
    totalPages,
    hrefBase,
}: PaginationLinksProps) {
    if (totalPages <= 1) return null;

    const pages: Array<number | "left-ellipsis" | "right-ellipsis"> =
        totalPages <= 7
            ? Array.from({ length: totalPages }, (_, index) => index + 1)
            : currentPage <= 4
              ? [1, 2, 3, 4, 5, "right-ellipsis", totalPages]
              : currentPage >= totalPages - 3
                ? [1, "left-ellipsis", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
                : [1, "left-ellipsis", currentPage - 1, currentPage, currentPage + 1, "right-ellipsis", totalPages];

    return (
        <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {currentPage > 1 ? (
                <Link
                    href={`${hrefBase}?page=${currentPage - 1}`}
                    prefetch={false}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
                >
                    Previous
                </Link>
            ) : (
                <span aria-disabled="true" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-400">
                    Previous
                </span>
            )}
            {pages.map((page) =>
                typeof page === "number" ? (
                    <Link
                        key={page}
                        href={`${hrefBase}?page=${page}`}
                        prefetch={false}
                        aria-current={page === currentPage ? "page" : undefined}
                        className={`min-w-10 rounded-lg border px-3 py-2 text-center text-sm font-semibold ${
                            page === currentPage
                                ? "border-[#4d243d] bg-[#4d243d] text-white"
                                : "border-slate-200 bg-white text-slate-700 hover:border-[#4d243d]"
                        }`}
                    >
                        {page}
                    </Link>
                ) : (
                    <span key={page} className="px-1 text-slate-500" aria-hidden="true">
                        …
                    </span>
                )
            )}
            {currentPage < totalPages ? (
                <Link
                    href={`${hrefBase}?page=${currentPage + 1}`}
                    prefetch={false}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
                >
                    Next
                </Link>
            ) : (
                <span aria-disabled="true" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-400">
                    Next
                </span>
            )}
        </nav>
    );
}
