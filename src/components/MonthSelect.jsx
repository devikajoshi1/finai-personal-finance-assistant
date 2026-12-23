import { Calendar } from 'lucide-react';
import { formatMonth } from '../utils/format';
import './MonthSelect.css';

function MonthSelect({ value, months, onChange }) {
    return (
        <div className="input month-select">
            <Calendar size={18} />
            <select
                aria-label="Month"
                value={value}
                onChange={(e) => onChange(e.target.value)}
            >
                {months.map((m) => (
                    <option key={m} value={m}>
                        {formatMonth(m)}
                    </option>
                ))}
            </select>
        </div>
    );
}

export default MonthSelect;
