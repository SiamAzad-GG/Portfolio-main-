import { BookOpen, GraduationCap, School } from "lucide-react";
const education = [
  { Icon: GraduationCap, small: "Doing My BSc from", bold: "BRAC UNIVERSITY" },
  { Icon: BookOpen, small: "Did My BSc (1st Sem) from", bold: "RUET" },
  { Icon: School, small: "Completed My HSC From", bold: "ST.Gregory's College" },
];
export function About() {
  return (
    <section id="about" className="section about">
      <div className="education">
        <span className="section-kicker">EDUCATION</span>
        <h2>Academic Background</h2>
        <div className="education-list">
          {education.map(({ Icon, small, bold }, i) => (
            <article
              className="glass education-card depth-surface"
              key={bold}
              style={{ "--step": i } as React.CSSProperties}
            >
              <div className="icon-badge">
                <Icon size={20} />
              </div>
              <div className="education-card-body">
                <span>{small}</span>
                <strong>{bold}</strong>
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="about-copy">
        <span className="section-kicker">ABOUT</span>
        <h2>
          About <em>Me</em>
        </h2>
        <article className="glass about-card depth-surface">
          <p className="about-lead">
            Hi, I'm Siam, a CSE student at BRAC University learning C and Python, with a strong base
            in math and physics. I build things with no-code and AI tools, like a real-time chat app
            built on Supabase, and I'm exploring AI agents. I also design graphics and
            edit motion content in After Effects and Affinity Photo. I learn by building, and I'm
            looking for hackathons and projects to grow through.
          </p>
          <div className="about-pillars">
            <span>Visual Design</span>
            <span aria-hidden="true">·</span>
            <span>Motion Editing</span>
            <span aria-hidden="true">·</span>
            <span>AI &amp; Code</span>
          </div>
        </article>
      </div>
    </section>
  );
}
