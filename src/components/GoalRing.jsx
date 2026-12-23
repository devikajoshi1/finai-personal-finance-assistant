const SIZE = 120;
const STROKE = 12;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCLE = 2 * Math.PI * RADIUS;

// A donut ring drawn with SVG. The coloured part is the dash length.
function GoalRing({ percent, color }) {
    const dash = (percent / 100) * CIRCLE;

    return (
        <div className="goal-ring">
            <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
                <circle
                    cx={SIZE / 2} cy={SIZE / 2} r={RADIUS}
                    fill="none" stroke="var(--bg-subtle)" strokeWidth={STROKE}
                />
                <circle
                    cx={SIZE / 2} cy={SIZE / 2} r={RADIUS}
                    fill="none" stroke={color} strokeWidth={STROKE}
                    strokeLinecap="round"
                    strokeDasharray={`${dash} ${CIRCLE}`}
                    transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                />
            </svg>
            <div className="goal-ring-text">
                <strong>{percent}%</strong>
                <span className="muted">saved</span>
            </div>
        </div>
    );
}

export default GoalRing;
