const PDFDocument = require('pdfkit');
const { pool } = require("../db/pool");

async function generateServicePDF(serviceRequestId, serviceType, student) {
  try {
    // Fetch service request details
    const q = `
      SELECT sr.*, u.username, u.id
      FROM service_requests sr
      JOIN users u ON sr.student_id = u.id
      WHERE sr.id = $1
    `;
    const { rows } = await pool.query(q, [serviceRequestId]);
    const serviceRequest = rows[0];

    if (!serviceRequest) {
      throw new Error("Service request not found");
    }

    return await new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margin: 50
        });

        const chunks = [];

        doc.on('data', chunk => chunks.push(chunk));

        doc.on('end', () => {
          const buffer = Buffer.concat(chunks);
          console.log(`PDF generated: ${buffer.length} bytes`);
          resolve(buffer);
        });

        doc.on('error', reject);

        // Generate content
        generatePDFContent(doc, serviceType, student, serviceRequest);

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  } catch (err) {
    console.error('PDF generation error:', err);
    throw err;
  }
}

function generatePDFContent(doc, serviceType, student, serviceRequest) {
  // Header
  doc.fontSize(20).font('Helvetica-Bold').text('University of Example', { align: 'center' });
  doc.fontSize(12).font('Helvetica').text('Office of Exam Controller', { align: 'center' });
  doc.fontSize(10).text('Official Document Certificate', { align: 'center' });
  doc.moveDown(0.5);

  // Divider
  doc.strokeColor('#000000').lineWidth(1).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown(1);

  // Document type
  doc.fontSize(14).font('Helvetica-Bold').text(`Certificate Type: ${formatServiceType(serviceType)}`);
  doc.moveDown(0.5);

  // Student info
  doc.fontSize(11).font('Helvetica-Bold').text('Student Information:');
  doc.fontSize(10).font('Helvetica');
  doc.text(`Name: ${student.username}`, { indent: 20 });
  doc.text(`Student ID: ${student.id}`, { indent: 20 });
  doc.text(`Date Issued: ${new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })}`, { indent: 20 });
  doc.moveDown(1);

  // Certificate body
  doc.fontSize(11).font('Helvetica-Bold').text('Certificate Details:');
  doc.fontSize(10).font('Helvetica');
  
  const details = getCertificateDetails(serviceType, student);
  doc.text(details, {
    width: 495,
    align: 'justify',
    indent: 20
  });
  doc.moveDown(1);

  // Status
  doc.fontSize(11).font('Helvetica-Bold').text('Approval Status:');
  doc.fontSize(10).font('Helvetica').text(
    `Approved on ${new Date(serviceRequest.approved_at).toLocaleDateString()}`,
    { indent: 20 }
  );
  doc.moveDown(2);

  // Footer
  doc.fontSize(9).font('Helvetica-Oblique').text(
    'This is an official document issued by the University Exam Controller.',
    { align: 'center' }
  );
  doc.text(`Document ID: ${serviceRequest.id} | Generated: ${new Date().toLocaleString()}`, { align: 'center' });

  // Signature area
  doc.moveDown(3);
  doc.strokeColor('#000000').lineWidth(1).moveTo(400, doc.y).lineTo(550, doc.y).stroke();
  doc.fontSize(9).text('Exam Controller Signature', 400, doc.y + 5);
}

function formatServiceType(type) {
  const map = {
    'transcript': 'Academic Transcript',
    'provisional-cert': 'Provisional Certificate',
    'character-cert': 'Character Certificate',
    'no-dues': 'No Dues Certificate',
    'degree-cert': 'Degree Certificate',
    'bonafide': 'Bonafide Certificate'
  };
  return map[type] || type;
}

function getCertificateDetails(serviceType, student) {
  const templates = {
    'transcript': `This is to certify that ${student.username} is a bonafide student of our university. The academic transcript containing all course details, grades, and cumulative GPA has been verified and is attached herewith as per university records.`,
    
    'provisional-cert': `This is to certify that ${student.username} has successfully completed all academic requirements and examinations as prescribed by the university for their degree program. This provisional certificate is valid until the formal convocation and issuance of the original degree certificate.`,
    
    'character-cert': `This is to certify that ${student.username} has been a student of our institution and has conducted themselves with good moral character and maintained proper academic discipline throughout their tenure at this university.`,
    
    'no-dues': `This is to certify that ${student.username} has cleared all financial dues, library obligations, laboratory equipment returns, and other pending requirements with the university as of the date mentioned above. No outstanding dues are pending from the student.`,
    
    'degree-cert': `This is to certify that ${student.username} has successfully completed all requirements and is hereby awarded their degree as per the regulations and academic standards of the university. This certificate is issued after verification of all academic and administrative requirements.`,
    
    'bonafide': `This is to certify that ${student.username} is a bonafide student of this university, currently enrolled and pursuing their degree program from the date of admission. This certificate is issued at the request of the student for official purposes.`
  };
  
  return templates[serviceType] || templates['provisional-cert'];
}

module.exports = { generateServicePDF };
