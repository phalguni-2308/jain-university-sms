import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  Briefcase,
  Cpu,
  FlaskConical,
  Languages,
  Mail,
  MapPin,
  Palette,
  Phone,
  Trophy,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { SiteFooter, SiteHeader } from "@/components/site-header";
const campusAerial = "/images/campus-aerial.jpeg";
const campusBuilding = "/images/campus-building.jpeg";
const campusSignage = "/images/signage.jpeg";
const programs = [
  {
    title: "Commerce, management & law",
    detail: "Business-focused learning across commerce, management and legal studies.",
    icon: Briefcase,
  },
  {
    title: "Engineering & technology",
    detail: "A broad range of engineering, technology and aerospace disciplines.",
    icon: Cpu,
  },
  {
    title: "Creative arts & design",
    detail: "Design, fine arts and creative practice for the next generation of makers.",
    icon: Palette,
  },
  {
    title: "Sciences & healthcare",
    detail: "Scientific study, research and allied healthcare pathways.",
    icon: FlaskConical,
  },
  {
    title: "Humanities & languages",
    detail: "Humanities, social sciences and language-led study.",
    icon: BookOpen,
  },
  {
    title: "Sports education",
    detail: "Sports education and research as part of a rounded university experience.",
    icon: Trophy,
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "JAIN University | Learn, lead and make an impact" },
      {
        name: "description",
        content:
          "Discover JAIN (Deemed-to-be University), its faculties, Bengaluru campuses and student services.",
      },
      { property: "og:title", content: "JAIN University | Learn, lead and make an impact" },
      {
        property: "og:description",
        content: "Explore JAIN University, its faculties, campus life and student verification service.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      
      <SiteHeader />
      <main>
        <section className="campus-hero" aria-labelledby="hero-title">
          <img
  className="campus-hero__image"
  src={campusAerial}
  alt="Aerial view of a JAIN University campus"
/>
          <div className="campus-hero__content">
            <div className="campus-hero__copy">
              <p className="hero-eyebrow">JAIN · DEEMED-TO-BE UNIVERSITY</p>
              <h1 id="hero-title">JAIN<br />UNIVERSITY</h1>
              <p className="campus-hero__lead">
                A community for curious minds, ambitious ideas and meaningful impact.
              </p>
              <div className="campus-hero__actions">
                <Button asChild variant="hero" size="lg">
                  <Link to="/verify">
                    Verify a student <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="heroOutline" size="lg">
                  <a href="#about">
                    Explore the university <ArrowDownRight aria-hidden="true" />
                  </a>
                </Button>
              </div>
              <div className="hero-note">
                <MapPin aria-hidden="true" size={17} />
                Bengaluru, Karnataka, India
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="section-wrap about-grid">
          <div className="about-image-frame">
            <img src={campusSignage} alt="JAIN University entrance signage" loading="lazy" />
          </div>
          <div className="about-copy">
            <p className="section-eyebrow">A university with purpose</p>
            <h2 className="section-title">Where ideas become a force for good.</h2>
            <p>
              JAIN (Deemed-to-be University) brings together learning, research, enterprise and
              creative thought. Its Bengaluru community gives students room to explore their
              strengths and prepare for the world ahead.
            </p>
            <div className="about-fact">
              <Languages size={21} aria-hidden="true" />
              A university community connected across disciplines and cultures.
            </div>
            <div className="about-fact">
              <ArrowRight size={21} aria-hidden="true" />
              <a href="https://www.jainuniversity.ac.in/about" target="_blank" rel="noreferrer">
                Discover the university <span className="sr-only">on the official website</span>
              </a>
            </div>
          </div>
        </section>

        <section id="programs" className="programs-section">
          <div className="section-wrap">
            <div className="programs-heading">
              <div>
                <p className="section-eyebrow">Find your direction</p>
                <h2 className="section-title">A breadth of fields. A future of possibilities.</h2>
              </div>
              <p className="section-intro">
                From the sciences to the arts, explore the faculties and disciplines that make up
                the JAIN University experience.
              </p>
            </div>
            <div className="program-grid">
              {programs.map((program) => {
                const Icon = program.icon;
                return (
                  <article className="program-item" key={program.title}>
                    <div className="program-item__icon">
                      <Icon size={21} aria-hidden="true" />
                    </div>
                    <div>
                      <h3>{program.title}</h3>
                      <p>{program.detail}</p>
                    </div>
                  </article>
                );
              })}
            </div>
            <Button asChild variant="outline" className="mt-7">
              <a href="https://www.jainuniversity.ac.in/programs" target="_blank" rel="noreferrer">
                View all programs <ArrowRight aria-hidden="true" />
              </a>
            </Button>
          </div>
        </section>

        <section id="numbers" className="numbers-section">
          <div className="section-wrap">
            <p className="section-eyebrow">JAIN at a glance</p>
            <h2 className="section-title">A connected university community.</h2>
            <p className="section-intro">
              A snapshot of the university’s scale, diversity and academic breadth.
            </p>
            <div className="stat-grid">
              <div className="stat-item"><strong>10</strong><span>Thriving campuses</span></div>
              <div className="stat-item"><strong>21,205</strong><span>Aspiring students from 54 countries</span></div>
              <div className="stat-item"><strong>88</strong><span>Undergraduate programs</span></div>
              <div className="stat-item"><strong>400+</strong><span>Recruiters visiting each year</span></div>
            </div>
          </div>
        </section>

        <section id="contact" className="section-wrap contact-section">
          <div className="contact-grid">
            <div>
              <p className="section-eyebrow">Get in touch</p>
              <h2 className="section-title">Your next conversation starts here.</h2>
              <p className="section-intro">
                Reach the admissions office or visit the Jayanagar campus office in Bengaluru.
              </p>
              <div className="contact-details">
                <div className="contact-detail">
                  <span className="contact-detail__icon"><MapPin size={18} aria-hidden="true" /></span>
                  <div><h3>University office</h3><p>#44/4, District Fund Road, Jayanagar 9th Block,<br />Bengaluru, Karnataka 560069</p></div>
                </div>
                <div className="contact-detail">
                  <span className="contact-detail__icon"><Phone size={18} aria-hidden="true" /></span>
                  <div><h3>Admissions</h3><a href="tel:+918069279444">+91 80 6927 9444</a></div>
                </div>
                <div className="contact-detail">
                  <span className="contact-detail__icon"><Mail size={18} aria-hidden="true" /></span>
                  <div><h3>Email</h3><a href="mailto:admissions@jainuniversity.ac.in">admissions@jainuniversity.ac.in</a></div>
                </div>
              </div>
              <Button asChild variant="link" className="mt-6 px-0">
                <a href="https://www.jainuniversity.ac.in/contact" target="_blank" rel="noreferrer">
                  More contact information <ArrowRight aria-hidden="true" />
                </a>
              </Button>
            </div>
            <img className="contact-photo" src={campusBuilding} alt="A JAIN University academic building" loading="lazy" />
          </div>
        </section>

        <section className="bg-brand-mist">
  <div className="section-wrap flex flex-col items-center gap-6 py-12">
    <div className="text-center">
      <p className="section-eyebrow">
        For alumni, employers and the community
      </p>

      <h2 className="m-0 font-display text-2xl font-bold text-ink">
        Confirm a student's JAIN University record.
      </h2>
    </div>

    <Button asChild size="lg">
      <Link to="/verify">
        Verify Student <ArrowRight aria-hidden="true" />
      </Link>
    </Button>

    <div className="mt-8 text-center">
      <p className="text-sm text-muted-foreground mb-3">
        Are you an administrator?
      </p>

      <Button asChild variant="outline">
        <Link to="/login">
          Admin Login
        </Link>
      </Button>
    </div>
  </div>
</section>
      </main>
      <SiteFooter />
    </>
  );
}