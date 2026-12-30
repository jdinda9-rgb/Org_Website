// Public profile content, taken from the resume (data/Jaydev_Data& AI_Architect_new.pdf).
// Edit this file to change what the public home page shows. Everything here is PUBLIC.

export interface SkillGroup {
  area: string;
  items: string[];
}

export interface Project {
  client: string;
  role: string;
  description: string;
  highlights: string[];
}

export interface Job {
  company: string;
  period: string;
}

export interface Profile {
  name: string;
  title: string;
  tagline: string;
  email: string;
  phone: string;
  resumeUrl: string;
  summary: string[];
  highlights: string[];
  skills: SkillGroup[];
  projects: Project[];
  experience: Job[];
  certifications: string[];
  education: string[];
}

export const profile: Profile = {
  name: "Jaydev Dinda",
  title: "Data & AI Architect",
  tagline: "11+ years of experience in Data Engineering, GenAI & Agentic AI solutions architecture and design.",
  email: "Jdinda6@gmail.com",
  phone: "8900360277",
  resumeUrl: "/resume/Jaydev_Dinda_Resume.pdf",
  summary: [
    "I design, implement and manage data and AI solutions on Azure and AWS, working with customers to turn business use cases into detailed technical specifications.",
    "I have hands-on experience building Agentic AI solutions with LangGraph, and working knowledge of GenAI, vector databases, RAG, MCP, tools and agent-to-agent communication.",
    "I lead and guide teams of data engineers, and have delivered end to end using agile methodology and the SDLC.",
  ],
  highlights: [
    "Expert in Azure Data Factory, Databricks, Synapse, Azure SQL, Data Lake and Logic Apps",
    "Agentic AI with LangGraph, LangChain, Strands Agent and AWS Agent Core",
    "Microsoft Fabric data engineering",
    "Team leadership and technical direction",
  ],
  skills: [
    {
      area: "AI / GenAI / Agentic AI",
      items: [
        "AWS Bedrock", "AWS Agent Core", "AWS SageMaker", "S3", "LangGraph", "LangChain", "Strands Agent",
        "Python", "Kiro", "Lambda", "RAG", "Vector DB", "Azure Foundry", "LLM", "Claude Sonnet 4.5",
      ],
    },
    {
      area: "Data Engineering & Data Management",
      items: [
        "Azure Data Factory", "Databricks", "Fabric", "Azure Blob / ADLS", "Spark", "PySpark",
        "Azure Synapse Analytics", "Delta Lake", "Azure SQL DB", "Logic Apps", "Power BI",
      ],
    },
    {
      area: "ETL & On-Premises Data",
      items: ["Informatica PowerCenter", "Informatica Cloud (IICS)", "SQL", "PL/SQL", "Oracle", "Data Warehousing"],
    },
    {
      area: "Programming & Scripting",
      items: ["UNIX / Batch scripting", "Python", "Scala", "Rapid SQL", "SQL Developer", "PuTTY", "ServiceNow", "MS Excel"],
    },
    {
      area: "CRM Data Management",
      items: ["Salesforce CRM", "SOQL", "Data Loader", "Workbench", "Veeva CRM"],
    },
  ],
  projects: [
    {
      client: "Resolution Life",
      role: "Agentic AI Lead",
      description: "Mainframe to PySpark (AWS Glue) migration accelerator built with Agentic AI.",
      highlights: [
        "Designed a multi-agent system for automated Mainframe (COBOL/JCL) to PySpark migration",
        "Built LangGraph agent workflows to orchestrate migration tasks",
        "Integrated Claude Sonnet (Bedrock) for code transformation, with a RAG vector database for reusable logic",
        "Led deployment on AWS Agent Core with observability",
      ],
    },
    {
      client: "MasterCard",
      role: "Technical Lead, Databricks Data Engineer",
      description: "Migration of the Settlement Predictor AI model to the Databricks platform.",
      highlights: [
        "Gathered requirements with the client and designed the refactor to Databricks standards",
        "Wrote PySpark and Python to migrate the legacy application; owned high- and low-level design",
        "Worked on logging, error handling and performance tuning, plus Unity Catalog, Volumes and Workflows",
        "Performed code reviews against client standards",
      ],
    },
    {
      client: "BBYC",
      role: "Lead Azure Data Engineer",
      description: "Azure cloud modernization and lakehouse build.",
      highlights: [
        "Built a generic ADF and Synapse framework to load a lakehouse from SFTP, file systems, databases and APIs",
        "Split and reviewed team tasks to deliver end-to-end ADF pipelines",
        "Worked directly with the client on requirements and end-to-end design",
      ],
    },
  ],
  experience: [
    { company: "Wipro", period: "Apr 2024 – Present" },
    { company: "Deloitte", period: "Aug 2022 – Apr 2024" },
    { company: "IBM", period: "Mar 2021 – Jul 2022" },
    { company: "Cognizant", period: "Jan 2019 – Mar 2021" },
    { company: "Syntel Inc", period: "Jul 2018 – Dec 2018" },
    { company: "Tata Consultancy Services", period: "Mar 2015 – Jul 2018" },
  ],
  certifications: [
    "Microsoft Certified: Azure Fundamentals (AZ-900)",
    "Microsoft Certified: Azure Data Engineer (DP-203)",
    "Microsoft Certified: Azure AI Apps and Agents (AI-103)",
  ],
  education: [
    "B.Tech, ECE – CEMK, Kolkata (2014), 80.50%",
    "H.S.C. – TSV School, 84%",
    "S.S.C. – TSV School, 84%",
  ],
};
