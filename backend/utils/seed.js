import User from "../models/user.model.js";
import Job from "../models/job.model.js";
import bcrypt from "bcrypt";

const initialJobs = [
  {
    id: "job-1",
    title: "Frontend Developer",
    company: "TechCorp",
    location: "Remote",
    skills: ["JavaScript", "React", "CSS", "HTML", "TypeScript", "Redux"],
    experience: "1-3 years",
    description: "We are seeking a Frontend Developer to build highly responsive user interfaces using React and TypeScript. You will collaborate with designers and back-end developers to create seamless user experiences.",
    applyLink: "https://example.com/apply/job-1"
  },
  {
    id: "job-2",
    title: "Senior Python Backend Engineer",
    company: "DataHub",
    location: "New York, NY",
    skills: ["Python", "FastAPI", "MongoDB", "SQL", "Docker", "AWS"],
    experience: "5+ years",
    description: "Join our backend team to architect and maintain critical data pipelines and RESTful APIs using Python, FastAPI, and MongoDB.",
    applyLink: "https://example.com/apply/job-2"
  },
  {
    id: "job-3",
    title: "Full Stack MERN Developer",
    company: "StartupX",
    location: "San Francisco, CA (Hybrid)",
    skills: ["MongoDB", "Express", "React", "Node.js", "JavaScript"],
    experience: "3-5 years",
    description: "We need a versatile Full Stack Developer experienced with the MERN stack to take ownership of end-to-end features for our core product.",
    applyLink: "https://example.com/apply/job-3"
  },
  {
    id: "job-4",
    title: "Data Scientist",
    company: "AI Innovations",
    location: "Remote",
    skills: ["Python", "Machine Learning", "TensorFlow", "Pandas", "SQL"],
    experience: "2-4 years",
    description: "Looking for a Data Scientist to build predictive models and analyze complex datasets. Strong experience with Python machine learning libraries required.",
    applyLink: "https://example.com/apply/job-4"
  },
  {
    id: "job-5",
    title: "Junior UX/UI Designer",
    company: "CreativeStudio",
    location: "Austin, TX",
    skills: ["Figma", "Wireframing", "Prototyping", "User Research"],
    experience: "Fresher",
    description: "Start your design career by helping us craft beautiful and intuitive user interfaces. Perfect for recent graduates with a strong portfolio.",
    applyLink: "https://example.com/apply/job-5"
  },
  {
    id: "job-6",
    title: "DevOps Engineer",
    company: "CloudSolutions",
    location: "Remote",
    skills: ["AWS", "Kubernetes", "Docker", "CI/CD", "Terraform", "Linux"],
    experience: "3+ years",
    description: "Help us scale and secure our cloud infrastructure. Solid experience with Kubernetes and IaC tools like Terraform is a must.",
    applyLink: "https://example.com/apply/job-6"
  }
];

export const seedDatabase = async () => {
  try {
    // Seed Admin
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await User.create({
        name: "Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
      });
      console.log("Admin user seeded:", adminEmail);
    }

    // Seed Jobs
    const jobCount = await Job.countDocuments();
    if (jobCount === 0) {
      await Job.insertMany(initialJobs);
      console.log(`Seeded ${initialJobs.length} initial jobs.`);
    }
  } catch (error) {
    console.error("Database Seeding Error:", error.message);
  }
};
