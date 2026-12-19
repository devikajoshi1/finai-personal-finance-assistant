import { useState } from "react";
import { parseTransaction } from "../services/aiService";
import { Check, Sparkles } from "lucide-react";
import "./QuickAdd.css";
import { formatCurrency, formatDate } from "../utils/format";
import { getBadgeClass } from "../utils/categories";

function QuickAdd({onParsed}){

    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    async function handleFill(){
        if(!text.trim() || loading) return;
        setError('');
            setLoading(true);
             try {
                const data = await parseTransaction(text);
                setResult(data);
                onParsed(data);
            }catch{
                setResult(null);
                setError('AI could not read that. Try something like "Swiggy 450 dinner".')
            } 
            finally{
                setLoading(false);
            }
    }

    function handleKeyDown(e){
        if(e.key === 'Enter'){
            e.preventDefault();
            handleFill();
        }
    }

    return(
        <div className="quick-add">
            <label htmlFor="quick-text" className="quick-label" >
                <Sparkles size={16} /> Quick add with AI
            </label>

            <div className="input quick-input">
                <input 
                    id="quick-text"
                    autoComplete="off"
                    placeholder='e.g. "Swiggy 450 dinner yesterday"'
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                />

                <button className="btn quick-btn" type="button" onClick={handleFill} disabled={loading}>
                    {loading ? 'Reading...' : 'Fill'}
                </button>
            </div>

            {result && (
                <div className="quick-result">
                    <span className="quick-result-label">AI understood:</span>
                    <span className="badge b-neutral">{result.title}</span>
                    <span className="badge b-neutral">{formatCurrency(result.amount)}</span>
                    <span className={`badge ${getBadgeClass(result.category, result.type)}`}>
                        {result.category}
                    </span>
                    <span className="badge b-neutral">{formatDate(result.date)}</span>
                    <span className="quick-done"><Check size={16} />Filled below</span>
                </div>
            )}

            {error && <p className="quick-error" role="alert">{error}</p>}

        </div>
    );
}

export default QuickAdd;