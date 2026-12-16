import { X } from "lucide-react";
import { useEffect } from "react";
import "./Modal.css";

function Modal({title, subtitle, onClose, children}){
    useEffect(() => {
        function handleKey(e){
            if(e.key === 'Escape') onClose();
        }
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);        
    }, [onClose]);

    return(
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" role="dialog"
                aria-modal="true" aria-labelledby="modal-title"
                 onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-head">
                    <div>
                        <h2 id="modal-title">{title}</h2>
                        {subtitle && <p className="modal-sub">{subtitle}</p>}
                    </div>
                    <button className="icon-btn" type="button" onClick={onClose} aria-label="Close">
                        <X size={20}/>
                    </button>
                </div>
                {children}
             </div>
        </div>
    );
}

export default Modal;