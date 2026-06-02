"use client";

const HitachiHydTemplate = ({ data }: any) => {
  return (
    <div style={{ width: "900px", margin: "auto", fontFamily: "Arial", padding: 20 }}>
      <h2 style={{ textAlign: "center" }}>TAX INVOICE</h2>

      <div style={{ border: "1px solid black", display: "flex" }}>
        <div style={{ width: "50%", padding: 10 }}>
          <b>Customer :</b>
          <p>{data.client}</p>
        </div>

        <div style={{ width: "50%", padding: 10 }}>
          <p><b>Invoice No :</b> {data.invoiceNo}</p>
          <p><b>Date :</b> {data.date}</p>
          <p><b>Service Invoice for :</b> {data.startDate} to {data.endDate}</p>
        </div>
      </div>

      <table border={1} style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Days</th>
            <th>Monthly Rate (₹)</th>
            <th>Total Fee (₹)</th>
          </tr>
        </thead>
        <tbody>
          {data.resources.map((r: any, i: number) => (
            <tr key={i}>
              <td>{r.name}</td>
              <td>{r.totalDays}</td>
              <td>{r.rate}</td>
              <td>{r.totalFee}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Grand Total Rs. {data.grandTotal}</h3>
      <p><b>Amount in Words:</b> {data.amountInWords}</p>
    </div>
  );
};

export default HitachiHydTemplate;