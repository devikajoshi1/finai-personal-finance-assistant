import "./EmptyState.css";

function EmptyState({icon: Icon, title, text, children }){
    return(
        <div className="empty-state">
            <div className="empty-icon">
                <Icon size={32}/>
            </div>
            <h2>{title}</h2>
            <p>{text}</p>
            {children && <div className="empty-actions">{children}</div>}
        </div>
    );
}

export default EmptyState;