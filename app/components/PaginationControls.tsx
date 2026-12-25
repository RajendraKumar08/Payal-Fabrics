"use client";

type PaginationControlsProps = {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
};

export default function PaginationControls({
    currentPage,
    totalPages,
    onPageChange,
}: PaginationControlsProps) {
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
            <button
                type="button"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Previous
            </button>
            {pages.map((page) =>
                typeof page === "number" ? (
                    <button
                        key={page}
                        type="button"
                        onClick={() => onPageChange(page)}
                        aria-current={page === currentPage ? "page" : undefined}
                        className={`min-w-10 rounded-lg border px-3 py-2 text-sm font-semibold ${
                            page === currentPage
                                ? "border-[#4d243d] bg-[#4d243d] text-white"
                                : "border-slate-200 bg-white text-slate-700 hover:border-[#4d243d]"
                        }`}
                    >
                        {page}
                    </button>
                ) : (
                    <span key={page} className="px-1 text-slate-500" aria-hidden="true">
                        …
                    </span>
                )
            )}
            <button
                type="button"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Next
            </button>
        </nav>
    );
}
