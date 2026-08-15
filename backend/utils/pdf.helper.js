import PDFDocument from "pdfkit";

export const generateAnalysisPDFBuffer = (analysis) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40 });
      const buffers = [];

      doc.on("data", (chunk) => buffers.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(buffers)));

      // Title & Header
      doc.fillColor("#002FA7").fontSize(22).text("Resume Analysis Report", { align: "left" });
      doc.moveDown(0.3);
      doc.fillColor("#3F3F46").fontSize(10).text(`File: ${analysis.resumeFilename || "Resume"}`);
      
      let dateStr = "N/A";
      if (analysis.createdAt) {
        try {
          dateStr = new Date(analysis.createdAt).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          });
        } catch (e) {}
      }
      doc.text(`Date: ${dateStr}`);
      doc.moveDown(1);

      // Score Box
      const score = analysis.atsScore || 0;
      doc.fillColor("#002FA7").fontSize(36).text(`${score}/100`, { align: "center" });
      doc.fontSize(12).fillColor("#71717A").text("ATS MATCH SCORE", { align: "center" });
      doc.moveDown(1.5);

      // Matching Skills
      doc.fillColor("#09090B").fontSize(14).text("Matching Skills", { underline: true });
      doc.moveDown(0.5);
      const matching = analysis.matchingSkills || [];
      if (matching.length > 0) {
        matching.forEach((skill) => {
          doc.fillColor("#166534").fontSize(10).text(`• ${skill}`);
        });
      } else {
        doc.fillColor("#71717A").fontSize(10).text("None identified");
      }
      doc.moveDown(1);

      // Missing Skills
      doc.fillColor("#09090B").fontSize(14).text("Missing Skills", { underline: true });
      doc.moveDown(0.5);
      const missing = analysis.missingSkills || [];
      if (missing.length > 0) {
        missing.forEach((skill) => {
          doc.fillColor("#991B1B").fontSize(10).text(`• ${skill}`);
        });
      } else {
        doc.fillColor("#71717A").fontSize(10).text("None identified");
      }
      doc.moveDown(1);

      // Strengths
      doc.fillColor("#09090B").fontSize(14).text("Strengths", { underline: true });
      doc.moveDown(0.5);
      const strengths = analysis.strengths || [];
      strengths.forEach((s) => doc.fillColor("#3F3F46").fontSize(10).text(`+ ${s}`));
      doc.moveDown(1);

      // Weaknesses
      doc.fillColor("#09090B").fontSize(14).text("Weaknesses", { underline: true });
      doc.moveDown(0.5);
      const weaknesses = analysis.weaknesses || [];
      weaknesses.forEach((w) => doc.fillColor("#3F3F46").fontSize(10).text(`- ${w}`));
      doc.moveDown(1);

      // Suggestions
      doc.fillColor("#09090B").fontSize(14).text("Suggestions", { underline: true });
      doc.moveDown(0.5);
      const suggestions = analysis.suggestions || [];
      suggestions.forEach((s, idx) => doc.fillColor("#3F3F46").fontSize(10).text(`${idx + 1}. ${s}`));
      doc.moveDown(1);

      // Final Verdict
      doc.fillColor("#09090B").fontSize(14).text("Final Verdict", { underline: true });
      doc.moveDown(0.5);
      doc.fillColor("#3F3F46").fontSize(10).text(analysis.finalVerdict || "N/A");

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};
