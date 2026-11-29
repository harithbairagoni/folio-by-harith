export type Beat = { title: string; action: string; summary: string };
export type Kind = "ethanol" | "land" | "research";

export const beats: Record<Kind, Beat[]> = {
  ethanol: [
    { title: "Overview", action: "What had to be ready before installation?", summary: "I coordinated civil works, mechanical installation and statutory clearances for an ethanol facility." },
    { title: "Civil works", action: "Start with the foundations.", summary: "I tracked which foundations were ready so the mechanical team could plan its next installation." },
    { title: "Mechanical", action: "Match deliveries to site readiness.", summary: "I worked with vendors and site crews to line up equipment deliveries with the installation sequence." },
    { title: "Clearances", action: "Keep clearances on the schedule.", summary: "I tracked outstanding documents against the site work each clearance affected." },
    { title: "Integration", action: "20+ vendors. One schedule.", summary: "I tracked dependencies across site teams and vendors. The project recorded 95%+ schedule adherence." },
  ],
  land: [
    { title: "Records", action: "What does the paperwork establish?", summary: "I traced the ownership chain through revenue and encumbrance records and flagged gaps for follow-up." },
    { title: "Field & GIS", action: "Compare records with the site.", summary: "Field surveys and GIS observations gave the team a second view of boundaries, access and usable land." },
    { title: "Specialists", action: "Bring the discrepancy to the right specialist.", summary: "I brought the survey and records teams together and routed legal questions to specialist reviewers." },
    { title: "Report", action: "Give the buyer a usable report.", summary: "I brought the findings and open questions into one property report. Connecting the reviews cut verification turnaround by 40%." },
  ],
  research: [
    { title: "Scope", action: "15 constituencies, one election.", summary: "I researched 15 constituencies during the 2023 Telangana Assembly elections." },
    { title: "Sources", action: "Read the field notes alongside the coverage.", summary: "I brought together constituency research, field and community observations, and policy and media sources." },
    { title: "Synthesis", action: "What does the evidence support?", summary: "I organized the material into a question, the evidence behind it, and the implication for leadership." },
    { title: "Brief", action: "Put the brief to work.", summary: "I wrote briefing notes for ministers and members of the Legislative Council preparing for debates and media conversations." },
  ],
};

export const nominationBeats: Beat[] = [
  { title: "Material", action: "Gather the public record.", summary: "I brought profile material, professional experience and supporting records together." },
  { title: "Structure", action: "Build a navigable document.", summary: "I organized the material into a coherent contents structure and thematic sections." },
  { title: "Portfolio", action: "Prepare the formal submission.", summary: "I prepared the portfolio sent to the Legislative Council for nomination and approval proceedings." },
];
