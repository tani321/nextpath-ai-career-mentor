# NextPath AI – Career Analytics & AI Recommendation System

## Project Overview

NextPath AI is a data analytics and AI-powered career guidance project that helps students make better career decisions using real-world job-market data.

The project analyzes LinkedIn job postings to identify:

- Most demanded skill categories
- Popular job roles
- Experience-level requirements
- Work-type distribution
- Remote and non-remote opportunities
- Career-specific job trends
- Student skill alignment
- Recommended areas for skill development

### Project Flow

**DATA → ANALYTICS → CAREER INSIGHTS → AI RECOMMENDATION → ACTION**

---

## Problem Statement

Students often choose career paths without having enough information about current industry demand.

They may not know which roles are popular, which skills employers demand, what experience levels are commonly required, or which skills they should improve.

NextPath AI addresses this problem by analyzing real job-market data and converting it into simple, useful career insights and recommendations.

---

## Objectives

1. Analyze a large real-world job-posting dataset.
2. Identify the most demanded skill categories.
3. Analyze popular job roles.
4. Study experience-level requirements.
5. Analyze different work types.
6. Compare remote and non-remote opportunities.
7. Allow users to select a target career path.
8. Analyze job-market trends for the selected career.
9. Compare student skills with career-market skill categories.
10. Recommend skill areas and practical actions for career preparation.
11. Use AI to generate an additional career recommendation when available.

---

## Dataset

The project uses the **LinkedIn Job Postings (2023–2024)** dataset available through Kaggle.

Dataset source:

https://www.kaggle.com/dsv/9200871

The dataset contains more than 123,000 job postings and information related to job titles, companies, locations, work types, experience levels and job skills.

### Dataset Files Used

- `postings.csv`
- `job_skills.csv`
- `skills.csv`

The complete dataset is not included in this GitHub repository because of its large size.

---

## Technologies Used

### Programming Language

- Python

### Libraries

- Pandas
- Matplotlib
- Seaborn
- Google GenAI
- python-dotenv

### Tools

- Visual Studio Code
- GitHub
- Kaggle
- Gemini AI API

---

## Data Analytics Process

### 1. Data Loading

The LinkedIn job-posting dataset is loaded using Pandas.

The large `postings.csv` file is processed in chunks to reduce memory usage.

### 2. Data Preparation

Job-skills data is combined with the skills mapping data to convert skill abbreviations into readable skill categories.

### 3. Skill Demand Analysis

The project calculates the number of job postings associated with each skill category to identify the most demanded skills.

### 4. Job Role Analysis

Job titles are analyzed to identify the most frequently occurring job roles.

### 5. Experience Analysis

The project analyzes experience levels such as:

- Entry level
- Associate
- Mid-Senior level
- Director
- Executive
- Internship
- Unknown

### 6. Work Type Analysis

The project analyzes:

- Full-time
- Part-time
- Contract
- Temporary
- Internship
- Volunteer
- Other

### 7. Remote Work Analysis

The project compares remote and non-remote job opportunities.

### 8. Career-Specific Analysis

Users can select a career or engineering domain such as:

- Software Engineering
- Artificial Intelligence / ML
- Data Analytics
- Cloud Computing / DevOps
- Cybersecurity
- Electronics & Telecommunication
- Embedded Systems
- Internet of Things
- VLSI & Semiconductor Engineering
- Blockchain / Web3
- Network Engineering
- Database Engineering
- And other engineering domains

The system filters relevant job postings and performs a separate analysis.

---

## Personal Skill Analysis

The project allows students to enter their skills.

Example:

```text
Information Technology, Engineering, Management