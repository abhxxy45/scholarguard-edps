package com.edps.service.impl;

import com.edps.dto.report.ReportPreviewDTO;
import com.edps.dto.report.ReportSummaryCardDTO;
import com.edps.service.PdfReportGeneratorService;
import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
public class PdfReportGeneratorServiceImpl implements PdfReportGeneratorService {

    private static final Logger logger = LoggerFactory.getLogger(PdfReportGeneratorServiceImpl.class);

    // Color Palette
    private static final Color PRIMARY_COLOR = new Color(30, 27, 75); // Dark Indigo
    private static final Color HEADER_TEXT_COLOR = new Color(255, 255, 255);
    private static final Color TABLE_HEADER_BG = new Color(67, 56, 202); // Indigo-700
    private static final Color ROW_ALT_BG = new Color(248, 250, 252); // Slate-50
    private static final Color BORDER_COLOR = new Color(226, 232, 240); // Slate-200
    private static final Color TEXT_MAIN = new Color(30, 41, 59); // Slate-800
    private static final Color TEXT_MUTED = new Color(100, 116, 139); // Slate-500
    private static final Color CARD_BG = new Color(241, 245, 249); // Slate-100

    @Override
    public byte[] generatePdf(ReportPreviewDTO reportData) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36, 36, 46, 46);
            PdfWriter writer = PdfWriter.getInstance(document, out);

            // Add Header/Footer Event for Page Numbers
            writer.setPageEvent(new PdfPageEventHelper() {
                @Override
                public void onEndPage(PdfWriter writer, Document document) {
                    PdfPTable footer = new PdfPTable(2);
                    try {
                        footer.setWidths(new int[]{70, 30});
                        footer.setTotalWidth(523);
                        footer.setLockedWidth(true);
                        footer.getDefaultCell().setFixedHeight(20);
                        footer.getDefaultCell().setBorder(Rectangle.TOP);
                        footer.getDefaultCell().setBorderColor(BORDER_COLOR);

                        Font footerFont = FontFactory.getFont(FontFactory.HELVETICA, 8, TEXT_MUTED);
                        PdfPCell cell1 = new PdfPCell(new Phrase("Early Dropout Prediction System (EDPS) • Confidential Report", footerFont));
                        cell1.setBorder(Rectangle.TOP);
                        cell1.setBorderColor(BORDER_COLOR);
                        footer.addCell(cell1);

                        PdfPCell cell2 = new PdfPCell(new Phrase(String.format("Page %d", writer.getPageNumber()), footerFont));
                        cell2.setHorizontalAlignment(Element.ALIGN_RIGHT);
                        cell2.setBorder(Rectangle.TOP);
                        cell2.setBorderColor(BORDER_COLOR);
                        footer.addCell(cell2);

                        footer.writeSelectedRows(0, -1, 36, 32, writer.getDirectContent());
                    } catch (Exception e) {
                        logger.error("Error writing footer", e);
                    }
                }
            });

            document.open();

            // 1. Header Banner
            PdfPTable headerTable = new PdfPTable(1);
            headerTable.setWidthPercentage(100);
            PdfPCell headerCell = new PdfPCell();
            headerCell.setBackgroundColor(PRIMARY_COLOR);
            headerCell.setPadding(14);
            headerCell.setBorder(Rectangle.NO_BORDER);

            Font brandFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 15, HEADER_TEXT_COLOR);
            Paragraph brandPara = new Paragraph("EARLY DROPOUT PREDICTION SYSTEM (EDPS)", brandFont);
            brandPara.setAlignment(Element.ALIGN_CENTER);
            headerCell.addElement(brandPara);

            Font subBrandFont = FontFactory.getFont(FontFactory.HELVETICA, 9, new Color(199, 210, 254));
            Paragraph subBrandPara = new Paragraph("Institutional Academic Governance & Predictive Analytics Platform", subBrandFont);
            subBrandPara.setAlignment(Element.ALIGN_CENTER);
            headerCell.addElement(subBrandPara);

            headerTable.addCell(headerCell);
            document.add(headerTable);

            document.add(new Paragraph(" "));

            // 2. Report Title & Generated Timestamp
            PdfPTable titleTable = new PdfPTable(2);
            titleTable.setWidthPercentage(100);
            titleTable.setWidths(new float[]{70, 30});

            PdfPCell titleCell = new PdfPCell();
            titleCell.setBorder(Rectangle.NO_BORDER);
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, TEXT_MAIN);
            titleCell.addElement(new Paragraph(reportData.getTitle() != null ? reportData.getTitle() : "Official Institutional Report", titleFont));
            if (reportData.getSubtitle() != null) {
                Font subTitleFont = FontFactory.getFont(FontFactory.HELVETICA, 9, TEXT_MUTED);
                titleCell.addElement(new Paragraph(reportData.getSubtitle(), subTitleFont));
            }
            titleTable.addCell(titleCell);

            PdfPCell metaCell = new PdfPCell();
            metaCell.setBorder(Rectangle.NO_BORDER);
            metaCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
            Font metaFont = FontFactory.getFont(FontFactory.HELVETICA, 8, TEXT_MUTED);
            String genDate = reportData.getGeneratedAt() != null ? reportData.getGeneratedAt() : LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
            Paragraph genPara = new Paragraph("Generated: " + genDate, metaFont);
            genPara.setAlignment(Element.ALIGN_RIGHT);
            metaCell.addElement(genPara);
            if (reportData.getGeneratedBy() != null) {
                Paragraph byPara = new Paragraph("Operator: " + reportData.getGeneratedBy(), metaFont);
                byPara.setAlignment(Element.ALIGN_RIGHT);
                metaCell.addElement(byPara);
            }
            titleTable.addCell(metaCell);

            document.add(titleTable);
            document.add(new Paragraph(" "));

            // 3. Metadata Table (e.g. Student Name, PRN, Dept, Semester)
            if (reportData.getMetadata() != null && !reportData.getMetadata().isEmpty()) {
                PdfPTable infoTable = new PdfPTable(4);
                infoTable.setWidthPercentage(100);
                infoTable.setWidths(new float[]{20, 30, 20, 30});

                Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, TEXT_MUTED);
                Font valFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, TEXT_MAIN);

                for (Map.Entry<String, String> entry : reportData.getMetadata().entrySet()) {
                    PdfPCell lCell = new PdfPCell(new Phrase(entry.getKey().toUpperCase(), labelFont));
                    lCell.setBackgroundColor(CARD_BG);
                    lCell.setBorderColor(BORDER_COLOR);
                    lCell.setPadding(6);
                    infoTable.addCell(lCell);

                    PdfPCell vCell = new PdfPCell(new Phrase(entry.getValue() != null ? entry.getValue() : "N/A", valFont));
                    vCell.setBorderColor(BORDER_COLOR);
                    vCell.setPadding(6);
                    infoTable.addCell(vCell);
                }

                // Fill trailing cell if odd count
                if (reportData.getMetadata().size() % 2 != 0) {
                    PdfPCell empty1 = new PdfPCell(new Phrase("", labelFont));
                    empty1.setBorderColor(BORDER_COLOR);
                    infoTable.addCell(empty1);
                    PdfPCell empty2 = new PdfPCell(new Phrase("", valFont));
                    empty2.setBorderColor(BORDER_COLOR);
                    infoTable.addCell(empty2);
                }

                document.add(infoTable);
                document.add(new Paragraph(" "));
            }

            // 4. Summary Metric Cards
            List<ReportSummaryCardDTO> cards = reportData.getSummaryCards();
            if (cards != null && !cards.isEmpty()) {
                int numCards = Math.min(cards.size(), 4);
                PdfPTable cardsTable = new PdfPTable(numCards);
                cardsTable.setWidthPercentage(100);

                Font cardLabelFont = FontFactory.getFont(FontFactory.HELVETICA, 8, TEXT_MUTED);
                Font cardValFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, TEXT_MAIN);
                Font cardDetailFont = FontFactory.getFont(FontFactory.HELVETICA, 8, TEXT_MUTED);

                for (int i = 0; i < numCards; i++) {
                    ReportSummaryCardDTO card = cards.get(i);
                    PdfPCell cCell = new PdfPCell();
                    cCell.setBackgroundColor(getCardColor(card.getBadgeType()));
                    cCell.setBorderColor(BORDER_COLOR);
                    cCell.setPadding(8);

                    cCell.addElement(new Paragraph(card.getLabel() != null ? card.getLabel().toUpperCase() : "", cardLabelFont));
                    cCell.addElement(new Paragraph(card.getValue() != null ? card.getValue() : "", cardValFont));
                    if (card.getDetail() != null) {
                        cCell.addElement(new Paragraph(card.getDetail(), cardDetailFont));
                    }
                    cardsTable.addCell(cCell);
                }

                document.add(cardsTable);
                document.add(new Paragraph(" "));
            }

            // 5. Data Table
            List<String> headers = reportData.getTableHeaders();
            List<List<String>> rows = reportData.getTableRows();

            if (headers != null && !headers.isEmpty() && rows != null) {
                PdfPTable dataTable = new PdfPTable(headers.size());
                dataTable.setWidthPercentage(100);
                dataTable.setHeaderRows(1);

                Font thFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, HEADER_TEXT_COLOR);
                for (String header : headers) {
                    PdfPCell th = new PdfPCell(new Phrase(header, thFont));
                    th.setBackgroundColor(TABLE_HEADER_BG);
                    th.setBorderColor(BORDER_COLOR);
                    th.setPadding(7);
                    th.setHorizontalAlignment(Element.ALIGN_CENTER);
                    dataTable.addCell(th);
                }

                Font rowFont = FontFactory.getFont(FontFactory.HELVETICA, 8, TEXT_MAIN);
                for (int r = 0; r < rows.size(); r++) {
                    List<String> row = rows.get(r);
                    Color rowBg = (r % 2 == 1) ? ROW_ALT_BG : Color.WHITE;

                    for (int c = 0; c < headers.size(); c++) {
                        String val = (c < row.size() && row.get(c) != null) ? row.get(c) : "-";
                        PdfPCell td = new PdfPCell(new Phrase(val, rowFont));
                        td.setBackgroundColor(rowBg);
                        td.setBorderColor(BORDER_COLOR);
                        td.setPadding(6);

                        // Highlight risk cells
                        if (val.equalsIgnoreCase("High Risk") || val.contains("HIGH")) {
                            td.setBackgroundColor(new Color(254, 226, 226)); // Red-100
                            td.setPhrase(new Phrase(val, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, new Color(185, 28, 28))));
                        } else if (val.equalsIgnoreCase("Medium Risk") || val.contains("MEDIUM")) {
                            td.setBackgroundColor(new Color(254, 243, 199)); // Amber-100
                            td.setPhrase(new Phrase(val, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, new Color(180, 83, 9))));
                        } else if (val.equalsIgnoreCase("Low Risk") || val.contains("LOW")) {
                            td.setBackgroundColor(new Color(209, 250, 229)); // Emerald-100
                            td.setPhrase(new Phrase(val, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, new Color(4, 120, 87))));
                        }

                        dataTable.addCell(td);
                    }
                }

                document.add(dataTable);
            }

            // 6. Remarks / Evaluation notes
            if (reportData.getRemarks() != null && !reportData.getRemarks().trim().isEmpty()) {
                document.add(new Paragraph(" "));
                PdfPTable remarksTable = new PdfPTable(1);
                remarksTable.setWidthPercentage(100);
                PdfPCell rCell = new PdfPCell();
                rCell.setBackgroundColor(CARD_BG);
                rCell.setBorderColor(BORDER_COLOR);
                rCell.setPadding(8);

                Font rHeadFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, TEXT_MUTED);
                Font rTextFont = FontFactory.getFont(FontFactory.HELVETICA, 8, TEXT_MAIN);
                rCell.addElement(new Paragraph("REMARKS & OBSERVATIONS:", rHeadFont));
                rCell.addElement(new Paragraph(reportData.getRemarks(), rTextFont));

                remarksTable.addCell(rCell);
                document.add(remarksTable);
            }

            document.close();
            return out.toByteArray();

        } catch (Exception e) {
            logger.error("Failed to generate PDF document for report: {}", reportData.getTitle(), e);
            throw new RuntimeException("Failed to generate PDF report: " + e.getMessage(), e);
        }
    }

    private Color getCardColor(String badgeType) {
        if (badgeType == null) return CARD_BG;
        switch (badgeType.toUpperCase()) {
            case "DANGER":
                return new Color(254, 242, 242); // Rose-50
            case "WARNING":
                return new Color(255, 251, 235); // Amber-50
            case "SUCCESS":
                return new Color(236, 253, 245); // Emerald-50
            case "PRIMARY":
                return new Color(238, 242, 255); // Indigo-50
            default:
                return CARD_BG;
        }
    }
}
