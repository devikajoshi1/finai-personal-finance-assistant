import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Pagination.css';

function Pagination({page, totalPages, totalItems, pageSize, onChange}){
    const first = (page - 1) * pageSize + 1;
    const last = Math.min(page * pageSize, totalItems );
    const pages = Array.from({length : totalPages},(_,i)=>i+1);

    return(
        <nav className="pager" aria-label="pagination">
            <span className="page-info">Showing {first}–{last} of {totalItems}</span>
            <button 
               
                className="pager-btn"
                type="button"
                aria-label="Previous page"
                disabled={page === 1}
                onClick={()=>onChange(page - 1)}
            >
                <ChevronLeft size={16} />
            </button>

        {pages.map((p)=>(
            <button
                key={p}
                type="button"
                className={p === page ? 'pager-btn active' : 'pager-btn'}
                aria-current={p === page ? 'page' : undefined}
                onClick={()=> onChange(p)}
            >
                {p}
            </button>
        ))}

        <button
            type="button"
            className="pager-btn"
            aria-label="Next page"
            disabled ={page === totalPages}
            onClick={()=> onChange(page + 1)}
        >
            <ChevronRight size={16} />
        </button>

        </nav>
    );
}

export default Pagination;