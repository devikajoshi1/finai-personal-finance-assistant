import { useState } from "react";
import Modal from "./Modal";
import { AlertCircle, Trash2 } from "lucide-react";
import "./ConfirmDelete.css";

function ConfirmDelete({title, message, onConfirm, onCancel }){
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState('');

    async function handleConfirm(){
        setError('');
        setDeleting(true);

        try {
            await onConfirm();
        } catch{
            setError('Could not delete. Please try again.');
            setDeleting(false);
        }
    }

    return(
        <Modal title={title} subtitle={message} onClose={onCancel}>
            <div className="confirm-body">
                {error &&(
                    <div className="alert-error" role="alert">
                        <AlertCircle size={18}/>
                        {error}
                    </div>
                )}
                <div className="confirm-actions">
                    <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
                    <button className="btn btn-danger" onClick={handleConfirm} disabled={deleting}>
                        <Trash2 size={18} />{deleting ? 'Deleting...' : 'Delete'}
                    </button>
                </div>
            </div>
        </Modal>
    );
}

export default ConfirmDelete;