import { jsPDF } from "jspdf";
import { StudentProfile } from "../types/course";

export interface CertificatePdfParams {
  profile: StudentProfile;
  completedDays: number;
  completionPct: number;
  avgQuiz: number;
  finalTotal: number;
  weightedScore: number;
  cefrLabel: string;
  credentialId: string;
  completionDate: string;
  verificationUrl: string;
}

export function downloadCertificatePdf(params: CertificatePdfParams): void {
  const {
    profile,
    completedDays,
    completionPct,
    avgQuiz,
    finalTotal,
    weightedScore,
    cefrLabel,
    credentialId,
    completionDate,
    verificationUrl,
  } = params;

  // Create Landscape A4 PDF (297mm x 210mm)
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 297;
  const pageHeight = 210;

  // Soft Warm Ivory Background
  doc.setFillColor(250, 248, 245);
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  // Outer Deep Emerald Border
  doc.setDrawColor(6, 95, 70); // #065f46
  doc.setLineWidth(2.2);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

  // Inner Gold / Slate Accent Border
  doc.setDrawColor(180, 130, 40);
  doc.setLineWidth(0.6);
  doc.rect(13.5, 13.5, pageWidth - 27, pageHeight - 27);

  // Top Header Ribbon
  doc.setFillColor(15, 23, 42); // #0f172a
  doc.rect(13.8, 13.8, pageWidth - 27.6, 18, "F");

  doc.setTextColor(52, 211, 153); // Emerald-400
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(
    "FLUENTPATH AI ACADEMY  •  OFFICIAL GRADUATION TRANSCRIPT & CREDENTIAL",
    pageWidth / 2,
    21,
    { align: "center" }
  );

  doc.setTextColor(226, 232, 240);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(
    "30-Day Intensive Spoken English, US Student Visa (F-1), University Admission & Accounting Interview Curriculum",
    pageWidth / 2,
    27,
    { align: "center" }
  );

  // Main Certificate Title
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(23);
  doc.text(
    "Certificate of English Fluency & Interview Readiness",
    pageWidth / 2,
    47,
    { align: "center" }
  );

  // Subtitle
  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("This official credential is proudly awarded to", pageWidth / 2, 57, {
    align: "center",
  });

  // Student Name Highlight
  const studentName = (profile.name || "Bilal Ahmed").trim();
  doc.setTextColor(6, 78, 59); // Deep Emerald
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.text(studentName, pageWidth / 2, 71, { align: "center" });

  // Decorative Underline under Student Name
  doc.setDrawColor(5, 150, 105);
  doc.setLineWidth(0.8);
  doc.line(75, 74.5, pageWidth - 75, 74.5);

  // Specialization & Target Institution
  const targetMajor = profile.targetMajor || "MS in Accounting & Analytics";
  const targetUni = profile.targetUniversity || "University of Texas at Dallas";
  doc.setTextColor(51, 65, 85);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.text(
    `For successfully mastering the 30-Day English Fluency, American Pronunciation, US Student Visa, University Admission & Accounting Curriculum.`,
    pageWidth / 2,
    84,
    { align: "center" }
  );
  doc.setFont("helvetica", "bold");
  doc.setTextColor(6, 95, 70);
  doc.text(`Target Program & Institution: ${targetMajor} (${targetUni})`, pageWidth / 2, 91, {
    align: "center",
  });

  // 4 KPI Metric Cards
  const cardY = 99;
  const cardW = 60;
  const cardH = 26;
  const gap = 5.5;
  const startX = (pageWidth - (cardW * 4 + gap * 3)) / 2;

  const metrics = [
    {
      label: "COURSE COMPLETION",
      value: `${completedDays} / 30 Days (${completionPct}%)`,
      sub: "30-Day Curriculum",
      dark: false,
    },
    {
      label: "30-DAY QUIZ AVERAGE",
      value: `${avgQuiz}%`,
      sub: "300 Daily Test Items",
      dark: false,
    },
    {
      label: "FINAL EXAM SCORE",
      value: `${finalTotal} / 100 Marks`,
      sub: `Weighted Total: ${weightedScore}%`,
      dark: false,
    },
    {
      label: "ESTIMATED CEFR & BAND",
      value: cefrLabel.split("(")[0].trim(),
      sub: cefrLabel.includes("(") ? `(${cefrLabel.split("(")[1]}` : "Verified Proficiency",
      dark: true,
    },
  ];

  metrics.forEach((m, idx) => {
    const x = startX + idx * (cardW + gap);
    if (m.dark) {
      doc.setFillColor(6, 78, 59);
      doc.setDrawColor(6, 95, 70);
      doc.roundedRect(x, cardY, cardW, cardH, 2.5, 2.5, "FD");
      doc.setTextColor(167, 243, 208);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.text(m.label, x + 4, cardY + 7);

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(m.value, x + 4, cardY + 15);

      doc.setTextColor(209, 250, 229);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.text(m.sub, x + 4, cardY + 21.5);
    } else {
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(x, cardY, cardW, cardH, 2.5, 2.5, "FD");
      doc.setTextColor(100, 116, 139);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.text(m.label, x + 4, cardY + 7);

      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(m.value, x + 4, cardY + 15);

      doc.setTextColor(5, 150, 105);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.text(m.sub, x + 4, cardY + 21.5);
    }
  });

  // 90-Day Next-Step Study Plan Box
  const planY = 132;
  doc.setFillColor(236, 253, 245); // Emerald-50
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(startX, planY, pageWidth - startX * 2, 26, 2.5, 2.5, "FD");

  doc.setTextColor(6, 78, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(
    `Personalized 90-Day Post-Course Study Plan for ${studentName} (Weighted Score: ${weightedScore}%):`,
    startX + 4,
    planY + 6.5
  );

  doc.setTextColor(51, 65, 85);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.text(
    "1. 10 Mins Daily Mock Interview: Answer 3 random US Visa, University, or Accounting questions aloud in 35 seconds without notes.",
    startX + 4,
    planY + 12.5
  );
  doc.text(
    "2. 10 Mins American Accent Shadowing: Shadow one short financial/academic audio clip focusing on primary syllable stress and Flap-T.",
    startX + 4,
    planY + 17.8
  );
  doc.text(
    "3. 5 Mins Mistake Log Audit: Review Worksheet 17 before any scheduled embassy, graduate admission, or corporate accounting interview.",
    startX + 4,
    planY + 23
  );

  // Footer Signatures & Credential Verification Block
  const footerY = 168;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(startX, footerY - 3, pageWidth - startX, footerY - 3);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(`Date of Issue: ${completionDate}`, startX, footerY + 5);
  doc.text(
    "Issuing Authority: FluentPath Academic & Interview Board",
    startX,
    footerY + 11.5
  );
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "Verified 30-Day Spoken English, US Student Visa (F-1), University Admission & Accounting Program",
    startX,
    footerY + 17.5
  );

  // Right Side Credential ID Box
  const credBoxW = 115;
  const credBoxX = pageWidth - startX - credBoxW;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(16, 185, 129);
  doc.roundedRect(credBoxX, footerY, credBoxW, 22, 2, 2, "FD");

  doc.setTextColor(6, 95, 70);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(`CREDENTIAL ID: ${credentialId}`, credBoxX + 4, footerY + 7);

  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.text("Status: ACTIVE & AUTHENTICATED RECORD", credBoxX + 4, footerY + 12.5);

  const shortUrl =
    verificationUrl.length > 68 ? verificationUrl.slice(0, 68) + "..." : verificationUrl;
  doc.setTextColor(5, 150, 105);
  doc.text(`Verify Online: ${shortUrl}`, credBoxX + 4, footerY + 18);

  const safeFileName = studentName.replace(/[^a-zA-Z0-9_-]/g, "_") || "Student";
  doc.save(`FluentPath_Certificate_${safeFileName}.pdf`);
}
