import {
  Page,
  Text,
  View,
  Document,
  StyleSheet
} from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 10
  },

  header: {
    marginBottom: 20
  },

  table: {
    width: "100%",
    marginTop: 10
  },

  row: {
    flexDirection: "row",
    borderBottom: 1,
    padding: 5
  },

  cell: {
    flex: 1
  },

  bold: {
    fontWeight: "bold"
  }
});

interface Resource {
  name: string;
  days: number;
  rate: number;
  total: number;
}

interface InvoicePDFProps {
  invoiceNumber: string;
  invoiceDate: string;
  resources: Resource[];
  grandTotal: number;
}

export function InvoicePDF({
  invoiceNumber,
  invoiceDate,
  resources,
  grandTotal
}: InvoicePDFProps): JSX.Element {

  return (
    <Document>
      <Page size="A4" style={styles.page}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.bold}>INVOICE</Text>
          <Text>Invoice Number: {invoiceNumber}</Text>
          <Text>Invoice Date: {invoiceDate}</Text>
        </View>

        {/* Table Header */}
        <View style={[styles.row, styles.bold]}>
          <Text style={styles.cell}>Resource</Text>
          <Text style={styles.cell}>Days</Text>
          <Text style={styles.cell}>Rate</Text>
          <Text style={styles.cell}>Total</Text>
        </View>

        {/* Table Body */}
        {resources.map((r, i) => (
          <View style={styles.row} key={i}>
            <Text style={styles.cell}>{r.name}</Text>
            <Text style={styles.cell}>{r.days}</Text>
            <Text style={styles.cell}>{r.rate}</Text>
            <Text style={styles.cell}>{r.total}</Text>
          </View>
        ))}

        {/* Grand Total */}
        <View style={[styles.row, styles.bold]}>
          <Text style={styles.cell}></Text>
          <Text style={styles.cell}></Text>
          <Text style={styles.cell}>Grand Total</Text>
          <Text style={styles.cell}>{grandTotal}</Text>
        </View>

      </Page>
    </Document>
  );
}