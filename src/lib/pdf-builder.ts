import pdfMake from 'pdfmake/build/pdfmake'
import vfsFonts from "pdfmake/build/vfs_fonts";
import type { UserProfile, AdaptedCV, CVStyle } from "../types/index";

// CJS interop: Vite may wrap the default export
(pdfMake as any).vfs = (vfsFonts as any).default ?? vfsFonts;

export function buildPdf(profile: UserProfile, adapted: AdaptedCV, styleName: CVStyle) {
  const titleColor = styleName === 'modern' ? '#2563EB' : '#111827'
  
  const experienceArray = Array.isArray(profile.experience) 
    ? profile.experience 
    : Object.values(profile.experience || {});

  const mergedExp = experienceArray.map((exp: any, i) => ({
    ...exp,
    bullets: adapted.experience[i]?.bullets ?? (Array.isArray(exp.bullets) ? exp.bullets : Object.values(exp.bullets || {}))
  }))

  const contactParts: string[] = [profile.identity.email, profile.identity.phone, profile.identity.location]
  if (profile.identity.linkedin) contactParts.push(profile.identity.linkedin)
  if (profile.identity.github) contactParts.push(profile.identity.github)
  
  const content: any[] = []

  content.push({
    text: `${profile.identity.firstName} ${profile.identity.lastName}`,
    style: 'header',
    alignment: styleName === 'classic' ? 'center' : 'left'
  })

  content.push({
    text: contactParts.join('  •  '),
    style: 'contact',
    alignment: styleName === 'classic' ? 'center' : 'left'
  })

  const addHeading = (text: string) => {
    content.push({
      text: text.toUpperCase(),
      style: 'sectionHeading'
    })
  }

  if (styleName === 'modern' || styleName === 'classic') {
    addHeading("Résumé Professionnel")
    content.push({ text: adapted.summary, style: 'summary' })
  }

  if (styleName === 'modern') {
    addHeading("Compétences")
    content.push({ text: [ { text: "Hard Skills : ", bold: true }, adapted.skills.hard.join(', ') ], margin: [0, 0, 0, 4] })
    content.push({ text: [ { text: "Soft Skills : ", bold: true }, adapted.skills.soft.join(', ') ], margin: [0, 0, 0, 12] })
  }

  addHeading("Expériences Professionnelles")
  for (const exp of mergedExp) {
    content.push({ text: `${exp.role} — ${exp.company}`, style: 'jobTitle' })
    content.push({ text: `${exp.startDate} – ${exp.endDate}`, style: 'jobDates' })
    content.push({
      ul: exp.bullets,
      style: 'bulletList'
    })
  }

  if (styleName === 'classic' || styleName === 'minimal') {
    addHeading("Compétences")
    content.push({ text: [ { text: "Hard Skills : ", bold: true }, adapted.skills.hard.join(', ') ], margin: [0, 0, 0, 4] })
    content.push({ text: [ { text: "Soft Skills : ", bold: true }, adapted.skills.soft.join(', ') ], margin: [0, 0, 0, 12] })
  }

  addHeading("Formation")
  for (const edu of profile.education) {
    content.push({
      text: [ { text: `${edu.degree} en ${edu.field} `, bold: true }, `— ${edu.institution}` ],
      margin: [0, 4, 0, 0]
    })
    content.push({ text: edu.year, italics: true, margin: [0, 0, 0, 8] })
  }

  const docDefinition = {
    content,
    styles: {
      header: {
        fontSize: 24,
        bold: true,
        color: titleColor,
        margin: [0, 0, 0, 4]
      },
      contact: {
        fontSize: 10,
        color: styleName === 'modern' ? '#2563EB' : '#6B7280',
        margin: [0, 0, 0, 20]
      },
      sectionHeading: {
        fontSize: 14,
        bold: true,
        color: titleColor,
        margin: [0, 15, 0, 8]
      },
      summary: {
        fontSize: 11,
        alignment: 'justify',
        margin: [0, 0, 0, 15]
      },
      jobTitle: {
        fontSize: 12,
        bold: true,
        margin: [0, 8, 0, 2]
      },
      jobDates: {
        fontSize: 10,
        italics: true,
        color: '#6B7280',
        margin: [0, 0, 0, 4]
      },
      bulletList: {
        fontSize: 11,
        margin: [10, 0, 0, 12]
      }
    },
    defaultStyle: {
      font: styleName === 'classic' ? 'Times' : 'Roboto'
    }
  }

  // Workaround since 'Times/Roboto' fonts aren't standard in basic pdfmake vfs without configuring base fonts.
  // Actually, standard vfs only has Roboto.
  if (styleName === 'classic') {
    docDefinition.defaultStyle.font = 'Roboto'
  }

  return pdfMake.createPdf(docDefinition)
}
