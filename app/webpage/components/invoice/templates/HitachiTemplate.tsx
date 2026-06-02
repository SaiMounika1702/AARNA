"use client";

const HitachiTemplate = ({ data }: any) => {
  const subTotal = data.resources.reduce((s: number, r: any) => s + r.totalFee, 0);
  const gst = Math.round(subTotal * 0.18);
  const grandTotal = subTotal + gst;

  return (
    <div style={{ width: "800px", margin: "auto", fontFamily: "Arial", padding: 20 }}>
      <h2 style={{ textAlign: "center" }}>TAX INVOICE</h2>

      {/* BOX */}
      <div style={{ border: "1px solid black", display: "flex" }}>
        <div style={{ width: "50%", padding: 10 }}>
          <b>Customer :</b>
          <p>{data.client}</p>
          <p>{data.customerAddress}</p>
          <b>GSTIN :</b> {data.gstin || ""}
        </div>

        <div style={{ width: "50%", padding: 10 }}>
          <p><b>Invoice No :</b> {data.invoiceNo}</p>
          <p><b>Date :</b> {data.date}</p>
          <p><b>HSN/SAC :</b> 0</p>
          <p><b>PO No :</b> {data.project}</p>
          <p><b>Service Invoice for :</b> {data.startDate} to {data.endDate}</p>
        </div>
      </div>

      {/* TABLE */}
      <table border={1} style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Name of Resource</th>
            <th>Total Days/Hours</th>
            <th>Rate ($)</th>
            <th>Total Fee ($)</th>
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

      {/* TOTALS */}
      <div style={{ textAlign: "right", marginTop: 10 }}>
        <p><b>Sub Total Rs.</b> {subTotal}</p>
        <p><b>IGST 18%</b> {gst}</p>
        <p><b>Grand Total Rs.</b> {grandTotal}</p>
      </div>

      <p><b>Amount in Words:</b> {data.amountInWords}</p>

      <div>
        <p>Note : Cheque/DD to be issued in favour of “Adroitent ITES Pvt Ltd”.</p>
        <p>AXIS BANK A/C NO : 30010200028431</p>
        <p>IFSC : UTIB0000030</p>
        <p>PAN : AAFCA6824Q</p>
        <p>GSTIN : 36AAFCA6824Q1Z5</p>
        <p>LUT NO : AD3601240179561</p>
      </div>
    </div>
  );
};

export default HitachiTemplate;