
const skills = [
  {
    category: "Data Science",
    description: "Working with data, analysis and visualization.",
    items: ["Python", "NumPy", "Pandas", "Matplotlib", "Seaborn", "Data Cleaning", "Data Analysis", "Data Visualization", "Statistics", "SQL"],
  },
  {
    category: "Artificial Intelligence & Machine Learning",
    description: "Learning to build intelligent and predictive systems.",
    items: ["Machine Learning", "Scikit-learn", "Model Training", "Classification", "Prediction", "Jupyter Notebook", "Google Colab"],
  },
  {
    category: "Web Development",
    description: "Building responsive and practical web applications.",
    items: ["HTML", "CSS", "JavaScript", "React", "Next.js", "Node.js", "MongoDB", "Git & GitHub"],
  },
];

const projects = [
  {
    number: "01",
    title: "Plant Disease Detection",
    category: "Artificial Intelligence",
    status: "In Progress",
    description:
      "An AI-based project designed to identify plant diseases from leaf images using image classification and machine learning techniques.",
    technologies: ["Python", "Machine Learning", "Image Classification"],
  },
  {
    number: "02",
    title: "Data Cleaning & Analysis",
    category: "Data Science",
    status: "Learning Project",
    description:
      "A practical data science project focused on handling missing values, identifying outliers, cleaning datasets and discovering useful patterns.",
    technologies: ["Python", "Pandas", "NumPy", "Matplotlib"],
  },
  {
    number: "03",
    title: "Machine Learning Prediction",
    category: "Machine Learning",
    status: "Planned",
    description:
      "A predictive machine learning project covering data preprocessing, model training, evaluation and making predictions.",
    technologies: ["Python", "Scikit-learn", "Jupyter"],
  },
  {
    number: "04",
    title: "Portfolio Website",
    category: "Web Development",
    status: "In Progress",
    description:
      "A personal portfolio website showcasing my education, technical skills, learning journey and projects.",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
  },
];

const education = [
  {
    degree: "BS Computer Science",
    institute: "FG Degree College, Lahore",
    detail: "Currently studying — 3rd Semester",
  },
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <nav className="navbar container">
          <a href="#home" className="logo">
            Mubashir<span>.</span>
          </a>

          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a href="#education">Education</a>
            <a href="#contact" className="nav-contact">Contact Me</a>
          </div>
        </nav>
      </header>

      <section className="hero section" id="home">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="eyebrow">BSCS STUDENT · TECH ENTHUSIAST</span>

            <h1>
              Hi, I'm <span className="text-blue">Muhammad Mubashir Irshad.</span>
            </h1>

            <h2>
              Data Science Enthusiast
              <br />
              AI & Machine Learning Learner
              <br />
              <span className="web-title">Web Developer</span>
            </h2>

            <p className="hero-description">
              I am a Computer Science student interested in exploring data,
              developing intelligent solutions and building useful web
              applications. My main focus is Data Science, Artificial
              Intelligence and Machine Learning, alongside Web Development.
            </p>

            <div className="hero-buttons">
              <a href="#projects" className="button button-primary">
                Explore My Work
              </a>
              <a href="#contact" className="button button-outline">
                Contact Me
              </a>
            </div>

            <div className="hero-note">
              <span className="status-dot"></span>
              Learning, building and improving every day.
            </div>
          </div>

          <div className="hero-card">
            <div className="profile-initials">MI</div>
            <h3>Mubashir Irshad</h3>
            <p>Computer Science Student</p>

            <div className="card-divider"></div>

            <div className="focus-list">
              <div><span>01</span> Data Science</div>
              <div><span>02</span> Artificial Intelligence</div>
              <div><span>03</span> Machine Learning</div>
              <div><span>04</span> Web Development</div>
            </div>

            <div className="profile-label">MY LEARNING FOCUS</div>
          </div>
        </div>
      </section>

      <section className="section about-section" id="about">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">GET TO KNOW ME</span>
            <h2>About <span className="text-blue">Me</span></h2>
            <p>A little introduction about my background and interests.</p>
          </div>

          <div className="about-grid">
            <div className="about-main">
              <h3>
                Interested in turning data into
                <span className="text-blue"> meaningful insights.</span>
              </h3>

              <p>
                I'm Muhammad Mubashir Irshad, a BS Computer Science student
                currently in my third semester. I am developing my skills in
                Data Science, Python programming, data analysis and
                visualization.
              </p>

              <p>
                I am also exploring Artificial Intelligence and Machine
                Learning to understand how intelligent systems learn from data
                and solve real-world problems.
              </p>

              <p>
                Alongside these fields, I work on Web Development using
                technologies such as HTML, CSS, JavaScript, React and Next.js.
                I enjoy combining programming and problem-solving to create
                practical projects.
              </p>
            </div>

            <div className="about-details">
              <div className="detail-item">
                <span className="detail-label">Name</span>
                <strong>Muhammad Mubashir Irshad</strong>
              </div>
              <div className="detail-item">
                <span className="detail-label">Education</span>
                <strong>BS Computer Science</strong>
              </div>
              <div className="detail-item">
                <span className="detail-label">Current Semester</span>
                <strong>3rd Semester</strong>
              </div>
              <div className="detail-item">
                <span className="detail-label">Primary Interests</span>
                <strong>Data Science, AI & ML</strong>
              </div>
              <div className="detail-item">
                <span className="detail-label">Additional Interest</span>
                <strong>Web Development</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="skills">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">WHAT I WORK WITH</span>
            <h2>My Technical <span className="text-blue">Skills</span></h2>
            <p>Technologies and concepts I am learning and working with.</p>
          </div>

          <div className="skills-grid">
            {skills.map((group) => (
              <article className="skill-card" key={group.category}>
                <div className="skill-icon">
                  {group.category === "Data Science"
                    ? "DS"
                    : group.category === "Web Development"
                    ? "WD"
                    : "AI"}
                </div>
                <h3>{group.category}</h3>
                <p>{group.description}</p>
                <div className="skill-tags">
                  {group.items.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
          <p className="skills-note">
            Skills represent my current learning and practical experience.
          </p>
        </div>
      </section>

      <section className="section projects-section" id="projects">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">MY RECENT WORK</span>
            <h2>Featured <span className="text-blue">Projects</span></h2>
            <p>Some projects I am building, learning from or planning.</p>
          </div>

          <div className="projects-grid">
            {projects.map((project) => (
              <article className="project-card" key={project.number}>
                <div className="project-top">
                  <span className="project-number">{project.number}</span>
                  <span className="project-status">{project.status}</span>
                </div>

                <span className="project-category">{project.category}</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>

                <div className="project-tags">
                  {project.technologies.map((technology) => (
                    <span key={technology}>{technology}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section education-section" id="education">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">MY BACKGROUND</span>
            <h2>Education & <span className="text-blue">Learning</span></h2>
            <p>My academic journey and current learning direction.</p>
          </div>

          <div className="education-list">
            {education.map((item) => (
              <div className="education-card" key={item.degree}>
                <div className="education-icon">ED</div>
                <div>
                  <span className="education-label">CURRENT EDUCATION</span>
                  <h3>{item.degree}</h3>
                  <p>{item.institute}</p>
                  <span className="education-detail">{item.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section contact-section" id="contact">
        <div className="container contact-box">
          <span className="eyebrow">LET'S CONNECT</span>
          <h2>Have a project or an idea?</h2>
          <p>
            I am always interested in learning, collaborating and discussing
            ideas related to Data Science, AI, Machine Learning and Web
            Development.
          </p>

          <a
            href="mailto:your-email@example.com"
            className="button button-primary"
          >
            Get In Touch
          </a>
          <p className="email-note">
            Replace the email address in this button with your real email.
          </p>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-content">
          <a href="#home" className="logo">
            Mubashir<span>.</span>
          </a>
          <p>© 2026 Muhammad Mubashir Irshad. All rights reserved.</p>
          <a href="#home" className="back-top">Back to top ↑</a>
        </div>
      </footer>
    </main>
  );
}
