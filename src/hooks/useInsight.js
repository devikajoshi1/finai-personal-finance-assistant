import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { getSavedInsight, saveInsight } from '../services/insights';
import { generateInsights } from '../services/aiService';

export function useInsight(month) {
  const { user } = useAuth();
  const [result, setResult] = useState({
    month: '',
    status: 'loading',
    insight: null,
  });

  useEffect(() => {
    let ignore = false;
    getSavedInsight(user.uid, month)
      .then((insight) => {
        if (ignore) return;
        setResult({ month, status: insight ? 'ready' : 'empty', insight });
      })
      .catch(() => {
        if (!ignore) setResult({ month, status: 'error', insight: null });
      });
    return () => {
      ignore = true;
    };
  }, [user.uid, month]);

  async function generate(report){
    setResult({month, status:'generating', insight: null});
    try{
      const data = await generateInsights(report, user.displayName);
      const insight = {...data, count: report.count};
      await saveInsight(user.uid, month, insight);

      setResult({
        month,
        status: 'ready',
        insight:{...insight, createdAt: new Date()},
      });
    }catch{
      setResult({ month , status:'error', insight: null});
    }
  }

  const status = result.month === month ? result.status : 'loading';
  return { status, insight: result.insight , generate};
}