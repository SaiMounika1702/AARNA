"use client";

const TradePendingTemplate = ({ data }: any) => {
  return (
    <div style={{ width: "800px", margin: "auto", fontFamily: "Arial", padding: 20 }}>
      <h3>Adroitent, Inc.</h3>

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div>
          <p>INVOICE NO: {data.invoiceNo}</p>
          <p>DATE: {data.date}</p>
          <p>Period: {data.startDate} to {data.endDate}</p>
        </div>

        <div>
          <p><b>Attn:</b> {data.client}</p>
        </div>
      </div>

      <table border={1} style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Sno</th>
            <th>Description</th>
            <th>Days</th>
            <th>Rate</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {data.resources.map((r: any, i: number) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td>{r.name}</td>
              <td>{r.totalDays}</td>
              <td>{r.rate}</td>
              <td>{r.totalFee}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Total Amount Payable: {data.grandTotal}</h3>
    </div>
  );
};

export default TradePendingTemplate;