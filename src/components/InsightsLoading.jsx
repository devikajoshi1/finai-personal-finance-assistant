import "./InsightHero.css";

const LINES = [100, 85,70,90];

function InsightsLoading({ generating, monthName, count }){
    return(
        <div aria-label="Loading insights" aria-busy="true">
            {generating && (
                <section className="ins-hero ins-reading">
                    <span className="spinner spinner-light"/>
                    <h2 className="ins-headline">
                      AI is reviewing your {monthName}…
                    </h2>
                    <p className="ins-summary">
                        Reading {count} transactions, comparing with last month, and writing your tips.
                    </p>
                </section>
            )}
            <div className="ins-split">
                <section className="ins-card">
                    {LINES.map((w)=>(
                        <div 
                            className="sk sk-line ins-sk" 
                            style={{width: `${w}%`}} 
                            key={w}
                        />
                    ))}
                </section>
                <section className="ins-card">
                    <div className="sk ins-sk-box" />
                    <div className="sk ins-sk-box" />
                </section>
            </div>
        </div>
    );
}

export default InsightsLoading;