import { Document, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, BorderStyle, WidthType, ShadingType } from "docx"
import type { UserProfile, AdaptedCV, CVStyle } from "../types/index"

function createContactInfo(profile: UserProfile, style: CVStyle): Paragraph {
  const parts: string[] = [profile.identity.email, profile.identity.phone, profile.identity.location]
  if (profile.identity.linkedin) parts.push(profile.identity.linkedin)
  if (profile.identity.github) parts.push(profile.identity.github)

  return new Paragraph({
    children: [
      new TextRun({
        text: parts.join('  •  '),
        color: style === 'modern' ? "2563EB" : "6B7280",
        size: 20, 
      })
    ],
    alignment: style === 'classic' ? "center" : "left",
    spacing: { after: 200 }
  })
}

function createHeading(text: string, style: CVStyle): Paragraph {
  return new Paragraph({
    text: text.toUpperCase(),
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 100 },
    border: style === 'classic' ? {
      bottom: { color: "1a1a1a", space: 1, style: BorderStyle.SINGLE, size: 6 }
    } : undefined
  })
}

function createSummary(text: string): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text, size: 22 })],
    spacing: { after: 200 },
    alignment: "justified"
  })
}

export function buildDocx(profile: UserProfile, adapted: AdaptedCV, styleName: CVStyle): Document {
  
  const fontName = styleName === 'classic' ? 'Times New Roman' : styleName === 'modern' ? 'Calibri' : 'Arial'
  const titleColor = styleName === 'modern' ? '2563EB' : '111827'
  
  
  const experienceArray = Array.isArray(profile.experience) 
    ? profile.experience 
    : Object.values(profile.experience || {});

  const mergedExp = experienceArray.map((exp: any, i) => ({
    ...exp,
    bullets: adapted.experience[i]?.bullets ?? (Array.isArray(exp.bullets) ? exp.bullets : Object.values(exp.bullets || {}))
  }))
  
  const sections = []
  
  
  sections.push(new Paragraph({
    text: `${profile.identity.firstName} ${profile.identity.lastName}`,
    heading: HeadingLevel.TITLE,
    alignment: styleName === 'classic' ? "center" : "left",
    spacing: { after: 100 }
  }))
  sections.push(createContactInfo(profile, styleName))

  
  
  
  
  
  if (styleName === 'modern' || styleName === 'classic') {
    sections.push(createHeading("Résumé Professionnel", styleName))
    sections.push(createSummary(adapted.summary))
  }

  if (styleName === 'modern') {
    sections.push(createHeading("Compétences", styleName))
    sections.push(new Paragraph({
      children: [
        new TextRun({ text: "Hard Skills : ", bold: true }),
        new TextRun({ text: adapted.skills.hard.join(', ') })
      ],
      spacing: { after: 100 }
    }))
    sections.push(new Paragraph({
      children: [
        new TextRun({ text: "Soft Skills : ", bold: true }),
        new TextRun({ text: adapted.skills.soft.join(', ') })
      ],
      spacing: { after: 200 }
    }))
  }

  
  sections.push(createHeading("Expériences Professionnelles", styleName))
  for (const exp of mergedExp) {
    sections.push(new Paragraph({
      children: [
        new TextRun({ text: `${exp.role} — ${exp.company}`, bold: true, size: 24 }),
      ],
      spacing: { before: 100, after: 50}
    }))
    sections.push(new Paragraph({
      children: [
        new TextRun({ text: `${exp.startDate} – ${exp.endDate}`, italics: true, size: 20 }),
      ],
      spacing: { after: 100}
    }))
    for (const bullet of exp.bullets) {
      sections.push(new Paragraph({
        text: bullet,
        bullet: { level: 0 },
        size: 22,
        spacing: { after: 50 }
      }))
    }
  }

  if (styleName === 'classic' || styleName === 'minimal') {
    sections.push(createHeading("Compétences", styleName))
    sections.push(new Paragraph({
      children: [
        new TextRun({ text: "Hard Skills : ", bold: true }),
        new TextRun({ text: adapted.skills.hard.join(', ') })
      ],
      spacing: { after: 100 }
    }))
    sections.push(new Paragraph({
      children: [
        new TextRun({ text: "Soft Skills : ", bold: true }),
        new TextRun({ text: adapted.skills.soft.join(', ') })
      ],
      spacing: { after: 200 }
    }))
  }

  
  sections.push(createHeading("Formation", styleName))
  for (const edu of profile.education) {
    sections.push(new Paragraph({
      children: [
        new TextRun({ text: `${edu.degree} en ${edu.field} `, bold: true }),
        new TextRun({ text: `— ${edu.institution}` }),
      ],
    }))
    sections.push(new Paragraph({ text: edu.year, italics: true, spacing: { after: 100 } }))
  }

  return new Document({
    styles: {
      default: {
        document: { run: { font: fontName, size: 22, color: "111827" } },
        title: { run: { font: fontName, size: 48, bold: true, color: titleColor } },
        heading2: { run: { font: fontName, size: 28, bold: true, color: titleColor } }
      }
    },
    sections: [
      {
        properties: {},
        children: sections,
      }
    ]
  })
}
