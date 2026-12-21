
import { Check } from "lucide-react";
import "./ImportSteps.css";

const STEPS =['Paste text', 'AI reads it','Review & save'];
function ImportSteps({ current }){
    return(
        <ol className="steps">
            {STEPS.map((label,i)=>{
                const number = i+1;
                let status = '';
                if(number < current) status = 'done';
                if(number === current) status = 'on';

                return(
                    <li className={`step ${status}`} key={label} aria-current={status === 'on' ? 'step' : undefined}>
                        <span className="step-num">
                            {status === 'done' ? <Check size={14}/> : number}
                        </span>
                        {label}
                    </li>
                );
            })}
        </ol>
    );
}

export default ImportSteps;