import './TransactionTable.css';

const widths = [140, 170, 120, 150, 130];

function TransactionTableSkeleton() {
  return (
    <div className="table-card" aria-busy="true" aria-label="Loading transactions">
      <table className="table">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Category</th>
            <th>Date</th>
            <th>Payment</th>
            <th className="right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {widths.map((w) => (
            <tr key={w}>
              <td>
                <div className="tx-name">
                  <div className="sk sk-circle" />
                  <div className="sk-stack">
                    <div className="sk sk-line" style={{ width: w }} />
                    <div className="sk sk-line" style={{ width: w - 50 }} />
                  </div>
                </div>
              </td>
              <td><div className="sk sk-pill" /></td>
              <td><div className="sk sk-line" style={{ width: 90 }} /></td>
              <td><div className="sk sk-line" style={{ width: 60 }} /></td>
              <td><div className="sk sk-line sk-right" style={{ width: 80 }} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionTableSkeleton;