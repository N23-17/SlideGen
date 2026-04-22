import pptxgen from "pptxgenjs";
import { PresentationData, SlideData } from "./geminiService";

export async function generatePptx(data: PresentationData) {
  const pptx = new pptxgen();

  // Set presentation properties
  pptx.title = data.presentationTitle;
  pptx.layout = "LAYOUT_16x9";

  // Title Slide
  const titleSlide = pptx.addSlide();
  titleSlide.background = { color: "FFFFFF" };
  titleSlide.addText(data.presentationTitle, {
    x: "10%",
    y: "40%",
    w: "80%",
    h: 2,
    fontSize: 44,
    bold: true,
    color: "363636",
    align: "center",
  });

  // Content Slides
  data.slides.forEach((slide) => {
    const s = pptx.addSlide();
    
    // Header
    s.addText(slide.title, {
      x: 0.5,
      y: 0.2,
      w: "90%",
      h: 1,
      fontSize: 32,
      bold: true,
      color: "363636",
    });

    // Content based on type
    const content = Array.isArray(slide.content) ? slide.content : [slide.content];
    
    if (slide.type === "two-column" && slide.column2) {
      const col2 = Array.isArray(slide.column2) ? slide.column2 : [slide.column2];
      
      // Column 1
      s.addText(content.join("\n"), {
        x: 0.5,
        y: 1.2,
        w: "45%",
        h: 4,
        fontSize: 18,
        bullet: true,
        color: "444444",
        valign: "top",
      });

      // Column 2
      s.addText(col2.join("\n"), {
        x: 5.25,
        y: 1.2,
        w: "45%",
        h: 4,
        fontSize: 18,
        bullet: true,
        color: "444444",
        valign: "top",
      });
    } else {
      // Standard bullet or text slide
      s.addText(content.join("\n"), {
        x: 0.5,
        y: 1.2,
        w: "90%",
        h: 4,
        fontSize: 20,
        bullet: slide.type === "bullet" || Array.isArray(slide.content),
        color: "444444",
        valign: "top",
      });
    }

    // Add Slide Number
    s.addText(`${data.slides.indexOf(slide) + 1}`, {
      x: "90%",
      y: "90%",
      w: 1,
      h: 0.5,
      fontSize: 12,
      color: "888888",
    });
  });

  // Save the presentation
  await pptx.writeFile({ fileName: `${data.presentationTitle.replace(/[^a-z0-9]/gi, '_')}.pptx` });
}
