import "../styles/Pagination.css";

export function getPaginationData<T>(items: T[], currentPage: number, itemsPerPage: number) {
    let totalPages = Math.ceil(items.length / itemsPerPage);
    if (totalPages < 1) {
        totalPages = 1;
    }

    let safePage = currentPage;
    if (safePage > totalPages) {
        safePage = totalPages;
    }
    if (safePage < 1) {
        safePage = 1;
    }

    const startIndex = (safePage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageItems = items.slice(startIndex, endIndex);

    return {
        pageItems,
        safePage,
        totalPages
    };
}

type PaginationProps = {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemLabel: string;
    onPageChange: (page: number) => void;
};

export default function Pagination({
    currentPage,
    totalPages,
    totalItems,
    itemLabel,
    onPageChange
}: PaginationProps) {
    if (totalPages <= 1) {
        return null;
    }

    const pageNumbers: number[] = [];
    for (let p = 1; p <= totalPages; p++) {
        pageNumbers.push(p);
    }

    const handleClick = (nextPage: number) => {
        if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) {
            return;
        }
        onPageChange(nextPage);
    };

    return (
        <nav className="pagination-bar" aria-label="Phân trang">
            <div className="pagination-controls">
                <button
                    type="button"
                    className="pagination-btn"
                    disabled={currentPage === 1}
                    onClick={() => handleClick(currentPage - 1)}
                >
                    &laquo; Trước
                </button>

                {pageNumbers.map((page) => {
                    let btnClass = "pagination-btn";
                    if (page === currentPage) {
                        btnClass = "pagination-btn active";
                    }
                    return (
                        <button
                            key={page}
                            type="button"
                            className={btnClass}
                            onClick={() => handleClick(page)}
                        >
                            {page}
                        </button>
                    );
                })}

                <button
                    type="button"
                    className="pagination-btn"
                    disabled={currentPage === totalPages}
                    onClick={() => handleClick(currentPage + 1)}
                >
                    Sau &raquo;
                </button>
            </div>
            <p className="pagination-info">
                Trang {currentPage} / {totalPages} ({totalItems} {itemLabel})
            </p>
        </nav>
    );
}
