import PDFDocument from 'pdfkit';
import type { DiagnosticReport } from '../src/types';

export function buildReportPdfBuffer(report: DiagnosticReport): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const primary = '#16A085';
    const darkGreen = '#117864';
    const navy = '#263746';
    const muted = '#5E7282';
    const lightBg = '#F4FAF7';
    const border = '#DCEBE4';

    // Header band
    doc.rect(0, 0, doc.page.width, 92).fill(darkGreen);
    doc.fillColor('#FFFFFF').fontSize(22).font('Helvetica-Bold').text('DIAGOCARE', 48, 28);
    doc.fontSize(9.5).font('Helvetica').fillColor('#D5F5E3').text('Accredited Online Diagnostic Laboratory · Clinical Pathology Report', 48, 56);
    doc.fontSize(10).font('Helvetica-Bold').fillColor('#FFFFFF').text(`Report ID: ${report.reportCode}`, 360, 32, { width: 187, align: 'right' });
    doc.fontSize(9).font('Helvetica').fillColor('#D5F5E3').text(`Issued: ${report.reportDate}`, 360, 50, { width: 187, align: 'right' });

    // Patient & Order Metadata Box
    const metaTop = 114;
    doc.roundedRect(48, metaTop, doc.page.width - 96, 86, 6).fillAndStroke(lightBg, border);
    doc.fillColor(navy).fontSize(10).font('Helvetica-Bold').text('PATIENT INFORMATION', 64, metaTop + 14);

    doc.fontSize(9.5).font('Helvetica').fillColor(muted);
    doc.text('Patient Name:', 64, metaTop + 34);
    doc.text('Patient ID:', 64, metaTop + 50);
    doc.text('Gender / DOB:', 64, metaTop + 66);

    doc.font('Helvetica-Bold').fillColor(navy);
    doc.text(report.patientName || 'Patient', 148, metaTop + 34);
    doc.text(report.patientCode || 'N/A', 148, metaTop + 50);
    doc.text(`${report.patientGender || 'N/A'}  ·  ${report.patientDob || 'N/A'}`, 148, metaTop + 66);

    doc.font('Helvetica').fillColor(muted);
    doc.text('Booking ID:', 318, metaTop + 34);
    doc.text('Diagnostic Test:', 318, metaTop + 50);
    doc.text('Reviewed By:', 318, metaTop + 66);

    doc.font('Helvetica-Bold').fillColor(navy);
    doc.text(report.bookingId || 'N/A', 402, metaTop + 34);
    doc.text(report.testName || 'Lab Test', 402, metaTop + 50, { width: 145 });
    doc.text(report.pathologistName || 'DIAGOCARE Pathology', 402, metaTop + 66, { width: 145 });

    // Section title
    let y = metaTop + 114;
    doc.fillColor(primary).fontSize(11).font('Helvetica-Bold').text('Clinical Investigation Results', 48, y);
    y += 22;

    // Table header
    doc.rect(48, y, doc.page.width - 96, 26).fill(navy);
    doc.fillColor('#FFFFFF').fontSize(9).font('Helvetica-Bold');
    doc.text('Parameter', 60, y + 8, { width: 165 });
    doc.text('Observed Value', 228, y + 8, { width: 85, align: 'right' });
    doc.text('Unit', 322, y + 8, { width: 65 });
    doc.text('Reference Range', 392, y + 8, { width: 95 });
    doc.text('Flag', 490, y + 8, { width: 52, align: 'right' });
    y += 26;

    // Table rows
    const params = report.parameters && report.parameters.length > 0 ? report.parameters : [];
    params.forEach((param, idx) => {
      if (y > 700) {
        doc.addPage();
        y = 48;
      }
      if (idx % 2 === 1) {
        doc.rect(48, y, doc.page.width - 96, 26).fill('#F9FCFB');
      }
      doc.moveTo(48, y + 26).lineTo(doc.page.width - 48, y + 26).strokeColor(border).lineWidth(0.5).stroke();

      const flagColor = param.flag === 'Normal' ? darkGreen : '#B45309';
      doc.fillColor(navy).fontSize(9.5).font('Helvetica').text(param.name, 60, y + 8, { width: 165 });
      doc.font('Helvetica-Bold').text(param.value, 228, y + 8, { width: 85, align: 'right' });
      doc.font('Helvetica').fillColor(muted).text(param.unit, 322, y + 8, { width: 65 });
      doc.text(param.referenceRange, 392, y + 8, { width: 95 });
      doc.font('Helvetica-Bold').fillColor(flagColor).text(param.flag, 490, y + 8, { width: 52, align: 'right' });
      y += 26;
    });

    if (params.length === 0) {
      doc.fillColor(muted).fontSize(9.5).font('Helvetica').text('See clinical summary below for qualitative diagnostic findings.', 60, y + 10);
      y += 30;
    }

    // Summary & Notes
    y += 22;
    doc.fillColor(navy).fontSize(10.5).font('Helvetica-Bold').text('Clinical Summary', 48, y);
    y += 16;
    doc.fontSize(9.5).font('Helvetica').fillColor(navy).text(report.summaryResult || 'Results verified by the laboratory team.', 48, y, {
      width: doc.page.width - 96,
      lineGap: 3,
    });
    y = doc.y + 18;

    if (report.notes) {
      doc.fillColor(navy).fontSize(10.5).font('Helvetica-Bold').text('Pathologist Notes & Recommendations', 48, y);
      y += 16;
      doc.fontSize(9.5).font('Helvetica').fillColor(muted).text(report.notes, 48, y, {
        width: doc.page.width - 96,
        lineGap: 3,
      });
      y = doc.y + 24;
    }

    // Signature block
    const sigY = Math.max(y + 12, 680);
    doc.moveTo(48, sigY).lineTo(doc.page.width - 48, sigY).strokeColor(border).lineWidth(0.75).stroke();
    doc.fillColor(navy).fontSize(9.5).font('Helvetica-Bold').text(report.pathologistName || 'Chief Clinical Pathologist', 48, sigY + 12);
    doc.fillColor(muted).fontSize(8.5).font('Helvetica').text('Authorized Laboratory Signatory · DIAGOCARE Clinical Diagnostics', 48, sigY + 26);

    doc.fillColor(muted).fontSize(8).font('Helvetica').text(
      'This report is digitally generated for medical evaluation. Please correlate laboratory findings with clinical examination by a qualified physician.',
      48,
      sigY + 52,
      { width: doc.page.width - 96, align: 'center' }
    );

    doc.end();
  });
}
