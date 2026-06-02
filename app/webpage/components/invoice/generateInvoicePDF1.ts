import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export const generateInvoicePDF = async (
  element: HTMLElement,
  setPdfUrl: (url: string) => void
) => {
  try {
    if (!element) return;

    // ✅ capture element
    const canvas = await html2canvas(element, {
      scale: 2, // better quality
      useCORS: true,
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const imgWidth = 210; // A4 width
    const pageHeight = 297; // A4 height
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let position = 0;

    // ✅ handle multi-page (important improvement)
    if (imgHeight < pageHeight) {
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    } else {
      let heightLeft = imgHeight;

      while (heightLeft > 0) {
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
        position -= pageHeight;

        if (heightLeft > 0) {
          pdf.addPage();
        }
      }
    }

    // ✅ generate blob
    const blob = pdf.output("blob");

    // cleanup old URLs
    const url = URL.createObjectURL(blob);

    setPdfUrl(url);
  } catch (error) {
    console.error("PDF generation error:", error);
  }
};