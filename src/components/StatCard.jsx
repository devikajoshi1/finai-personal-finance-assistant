import "./StatCard.css";

function StatCard({label, value, icon: Icon, iconClass, sub, subClass,}){

    return(
        <div className="stat-card">
            <div className="stat-head">
                <span className="stat-label">{label}</span>
                <span className={`stat-icon ${iconClass}`}>
                    <Icon size={18} />
                </span>
            </div>

            <p className="stat-value">{value}</p>
            {sub &&(
                <p className={`stat-sub ${subClass ?? ''}`}>
                    {sub}
                </p>
            )}
        </div>
    );
}

export default StatCard;
