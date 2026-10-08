import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import os
from dotenv import load_dotenv
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# ============================================================
# NEXTPATH AI - JOB MARKET & SKILL ANALYTICS
# ============================================================

# Dataset locations
POSTINGS_PATH = r"E:\archive\postings.csv"
JOB_SKILLS_PATH = r"E:\archive\jobs\job_skills.csv"
SKILLS_PATH = r"E:\archive\mappings\skills.csv"

# Output folder inside the project
OUTPUT_DIR = "analytics_results"
os.makedirs(OUTPUT_DIR, exist_ok=True)


# ============================================================
# 1. LOAD DATA
# ============================================================

print("Loading job skills and skill mapping...")

job_skills = pd.read_csv(JOB_SKILLS_PATH)
skills = pd.read_csv(SKILLS_PATH)

print("Job skills loaded:", len(job_skills))
print("Skills loaded:", len(skills))


# ============================================================
# 2. MAP SKILL CODES TO SKILL NAMES
# ============================================================

skill_data = job_skills.merge(
    skills,
    on="skill_abr",
    how="left"
)

print("\nSkill mapping completed.")


# ============================================================
# 3. MOST DEMANDED SKILLS
# ============================================================

skill_demand = (
    skill_data["skill_name"]
    .value_counts()
    .reset_index()
)

skill_demand.columns = ["skill_name", "job_count"]

print("\n" + "=" * 60)
print("TOP 15 MOST DEMANDED SKILLS")
print("=" * 60)

print(skill_demand.head(15))


# Save results
skill_demand.to_csv(
    os.path.join(OUTPUT_DIR, "skill_demand.csv"),
    index=False
)


# ============================================================
# 4. LOAD JOB POSTINGS IN CHUNKS
# ============================================================

print("\nLoading job postings in chunks...")

# We don't load the huge file all at once.
# Only selected columns are required.

columns_needed = [
    "job_id",
    "title",
    "location",
    "formatted_work_type",
    "formatted_experience_level",
    "remote_allowed",
    "views",
    "applies"
]

posting_chunks = []

for chunk in pd.read_csv(
    POSTINGS_PATH,
    usecols=columns_needed,
    chunksize=50000
):
    posting_chunks.append(chunk)

postings = pd.concat(
    posting_chunks,
    ignore_index=True
)

print("Job postings loaded:", len(postings))


# ============================================================
# 5. TOP JOB ROLES
# ============================================================

top_roles = (
    postings["title"]
    .dropna()
    .value_counts()
    .head(15)
    .reset_index()
)

top_roles.columns = ["job_title", "job_count"]

print("\n" + "=" * 60)
print("TOP 15 JOB ROLES")
print("=" * 60)

print(top_roles)

top_roles.to_csv(
    os.path.join(OUTPUT_DIR, "top_job_roles.csv"),
    index=False
)


# ============================================================
# 6. WORK TYPE ANALYSIS
# ============================================================

work_type = (
    postings["formatted_work_type"]
    .fillna("Unknown")
    .value_counts()
    .reset_index()
)

work_type.columns = ["work_type", "job_count"]

print("\n" + "=" * 60)
print("WORK TYPE DISTRIBUTION")
print("=" * 60)

print(work_type)

work_type.to_csv(
    os.path.join(OUTPUT_DIR, "work_type_analysis.csv"),
    index=False
)


# ============================================================
# 7. EXPERIENCE LEVEL ANALYSIS
# ============================================================

experience = (
    postings["formatted_experience_level"]
    .fillna("Unknown")
    .value_counts()
    .reset_index()
)

experience.columns = ["experience_level", "job_count"]

print("\n" + "=" * 60)
print("EXPERIENCE LEVEL DISTRIBUTION")
print("=" * 60)

print(experience)

experience.to_csv(
    os.path.join(OUTPUT_DIR, "experience_analysis.csv"),
    index=False
)


# ============================================================
# 8. REMOTE JOB ANALYSIS
# ============================================================

remote_data = postings["remote_allowed"].fillna(0)

remote_jobs = remote_data.eq(1).sum()
non_remote_jobs = remote_data.eq(0).sum()

remote_summary = pd.DataFrame({
    "type": ["Remote", "Non-Remote"],
    "job_count": [remote_jobs, non_remote_jobs]
})

print("\n" + "=" * 60)
print("REMOTE JOB ANALYSIS")
print("=" * 60)

print(remote_summary)

remote_summary.to_csv(
    os.path.join(OUTPUT_DIR, "remote_analysis.csv"),
    index=False
)


# ============================================================
# 9. CREATE VISUALIZATIONS
# ============================================================

sns.set_theme(style="whitegrid")


# ---------- Top Skills ----------

plt.figure(figsize=(10, 6))

top_skill_plot = skill_demand.head(10)

sns.barplot(
    data=top_skill_plot,
    x="job_count",
    y="skill_name"
)

plt.title("Top 10 Most Demanded Skills")
plt.xlabel("Number of Job Skill Mentions")
plt.ylabel("Skill")

plt.tight_layout()

plt.savefig(
    os.path.join(OUTPUT_DIR, "top_skills.png"),
    dpi=300
)

plt.close()


# ---------- Top Job Roles ----------

plt.figure(figsize=(10, 6))

top_role_plot = top_roles.head(10)

sns.barplot(
    data=top_role_plot,
    x="job_count",
    y="job_title"
)

plt.title("Top 10 Job Roles")
plt.xlabel("Number of Job Postings")
plt.ylabel("Job Role")

plt.tight_layout()

plt.savefig(
    os.path.join(OUTPUT_DIR, "top_job_roles.png"),
    dpi=300
)

plt.close()


# ---------- Work Type ----------

plt.figure(figsize=(8, 5))

sns.barplot(
    data=work_type,
    x="job_count",
    y="work_type"
)

plt.title("Job Distribution by Work Type")
plt.xlabel("Number of Jobs")
plt.ylabel("Work Type")

plt.tight_layout()

plt.savefig(
    os.path.join(OUTPUT_DIR, "work_type.png"),
    dpi=300
)

plt.close()


# ---------- Experience ----------

plt.figure(figsize=(8, 5))

sns.barplot(
    data=experience,
    x="job_count",
    y="experience_level"
)

plt.title("Job Distribution by Experience Level")
plt.xlabel("Number of Jobs")
plt.ylabel("Experience Level")

plt.tight_layout()

plt.savefig(
    os.path.join(OUTPUT_DIR, "experience_level.png"),
    dpi=300
)

plt.close()


# ---------- Remote ----------

plt.figure(figsize=(7, 5))

sns.barplot(
    data=remote_summary,
    x="type",
    y="job_count"
)

plt.title("Remote vs Non-Remote Jobs")
plt.xlabel("Job Type")
plt.ylabel("Number of Jobs")

plt.tight_layout()

plt.savefig(
    os.path.join(OUTPUT_DIR, "remote_jobs.png"),
    dpi=300
)

plt.close()


# ============================================================
# 10. ANALYSIS SUMMARY
# ============================================================

print("\n" + "=" * 60)
print("ANALYSIS COMPLETED SUCCESSFULLY!")
print("=" * 60)

print("\nResults saved in:")
print(os.path.abspath(OUTPUT_DIR))

print("\nGenerated files:")

for file in os.listdir(OUTPUT_DIR):
    print("-", file)


# ============================================================
# 11. NEXTPATH AI CAREER RECOMMENDATION
# ============================================================

print("\n" + "=" * 60)
print("NEXTPATH AI CAREER RECOMMENDATION")
print("=" * 60)

print("\nAvailable Career Paths:")
print("1. Software Engineering")
print("2. AI / Machine Learning")
print("3. Data Analytics")
print("4. Cloud Computing")
print("5. Cyber Security")

career_input = input("\nEnter your target career path: ").strip().lower()


# ============================================================
# 12. CAREER KEYWORD MAPPING
# ============================================================

career_keywords = {

    "software engineering": [
        "software",
        "software engineer",
        "software developer",
        "developer",
        "programmer",
        "full stack",
        "frontend",
        "backend",
        "web developer"
    ],

    "ai / machine learning": [
        "machine learning",
        "artificial intelligence",
        "ai engineer",
        "machine learning engineer",
        "data scientist",
        "deep learning"
    ],

    "data analytics": [
        "data analyst",
        "data analytics",
        "business analyst",
        "analytics",
        "data scientist",
        "reporting analyst"
    ],

    "cloud computing": [
        "cloud",
        "cloud engineer",
        "cloud architect",
        "devops",
        "site reliability",
        "infrastructure"
    ],

    "cyber security": [
        "cyber security",
        "cybersecurity",
        "security engineer",
        "security analyst",
        "information security",
        "network security"
    ]
}


# ============================================================
# 13. VALIDATE CAREER PATH
# ============================================================

if career_input not in career_keywords:

    print("\nInvalid career path.")

    print("\nPlease choose one of:")

    for career in career_keywords:
        print("-", career.title())

    print("\nAnalysis stopped.")

    exit()


selected_keywords = career_keywords[career_input]


# ============================================================
# 14. FILTER JOBS FOR TARGET CAREER
# ============================================================

print("\nAnalyzing job postings for:")
print("-", career_input.title())

title_data = postings["title"].fillna("").astype(str).str.lower()

career_mask = title_data.apply(
    lambda title: any(
        keyword in title
        for keyword in selected_keywords
    )
)

career_jobs = postings[career_mask].copy()


# ============================================================
# 15. TARGET CAREER JOB MARKET
# ============================================================

print("\n" + "=" * 60)
print("TARGET CAREER MARKET ANALYSIS")
print("=" * 60)

print(
    "\nNumber of relevant job postings:",
    len(career_jobs)
)


# ============================================================
# 16. TOP ROLES IN SELECTED CAREER
# ============================================================

career_roles = (
    career_jobs["title"]
    .dropna()
    .value_counts()
    .head(10)
    .reset_index()
)

career_roles.columns = [
    "job_title",
    "job_count"
]


print("\nTop roles in your selected career:")

print(career_roles)


career_roles.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "target_career_roles.csv"
    ),
    index=False
)


# ============================================================
# 17. EXPERIENCE LEVEL FOR TARGET CAREER
# ============================================================

career_experience = (
    career_jobs["formatted_experience_level"]
    .fillna("Unknown")
    .value_counts()
    .reset_index()
)

career_experience.columns = [
    "experience_level",
    "job_count"
]


print("\nExperience levels in your selected career:")

print(career_experience)


career_experience.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "target_career_experience.csv"
    ),
    index=False
)


# ============================================================
# 18. WORK TYPE FOR TARGET CAREER
# ============================================================

career_work_type = (
    career_jobs["formatted_work_type"]
    .fillna("Unknown")
    .value_counts()
    .reset_index()
)

career_work_type.columns = [
    "work_type",
    "job_count"
]


print("\nWork types in your selected career:")

print(career_work_type)


career_work_type.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "target_career_work_type.csv"
    ),
    index=False
)


# ============================================================
# 19. REMOTE OPPORTUNITIES FOR TARGET CAREER
# ============================================================

career_remote = (
    career_jobs["remote_allowed"]
    .fillna(0)
)

career_remote_count = career_remote.eq(1).sum()

career_non_remote_count = career_remote.eq(0).sum()


career_remote_summary = pd.DataFrame({
    "type": [
        "Remote",
        "Non-Remote"
    ],

    "job_count": [
        career_remote_count,
        career_non_remote_count
    ]
})


print("\nRemote opportunities in your selected career:")

print(career_remote_summary)


career_remote_summary.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "target_career_remote.csv"
    ),
    index=False
)


# ============================================================
# 20. CAREER INSIGHTS
# ============================================================

print("\n" + "=" * 60)
print("CAREER INSIGHTS")
print("=" * 60)


# Most common role
if len(career_roles) > 0:

    top_career_role = career_roles.iloc[0]["job_title"]
    top_career_role_count = career_roles.iloc[0]["job_count"]

    print(
        f"\nMost common role: "
        f"{top_career_role} "
        f"({top_career_role_count} postings)"
    )


# Most common experience level
if len(career_experience) > 0:

    top_experience = career_experience.iloc[0][
        "experience_level"
    ]

    top_experience_count = career_experience.iloc[0][
        "job_count"
    ]

    print(
        f"Most common experience level: "
        f"{top_experience} "
        f"({top_experience_count} postings)"
    )


# Most common work type
if len(career_work_type) > 0:

    top_work_type = career_work_type.iloc[0][
        "work_type"
    ]

    top_work_type_count = career_work_type.iloc[0][
        "job_count"
    ]

    print(
        f"Most common work type: "
        f"{top_work_type} "
        f"({top_work_type_count} postings)"
    )


# Remote opportunity
if career_remote_count > career_non_remote_count:

    remote_insight = "Remote opportunities are more common."

else:

    remote_insight = "Non-remote opportunities are more common."


print("Work-location insight:", remote_insight)


# ============================================================
# 21. CAREER-SPECIFIC SKILL ANALYSIS
# ============================================================

print("\n" + "=" * 60)
print("CAREER-SPECIFIC SKILL ANALYSIS")
print("=" * 60)


# Get job IDs belonging to the selected career
career_job_ids = set(
    career_jobs["job_id"].dropna()
)


# Filter skill records for only these jobs
career_skill_data = skill_data[
    skill_data["job_id"].isin(career_job_ids)
].copy()


# Count skills specifically within the selected career
career_skill_demand = (
    career_skill_data["skill_name"]
    .dropna()
    .value_counts()
    .reset_index()
)

career_skill_demand.columns = [
    "skill_name",
    "job_count"
]


print(
    "\nTop skill categories for",
    career_input.title(),
    ":"
)

print(
    career_skill_demand.head(15)
)


# Save career-specific skill analysis
career_skill_demand.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "target_career_skills.csv"
    ),
    index=False
)


# ============================================================
# 22. TOP CAREER SKILLS
# ============================================================

top_career_skills = (
    career_skill_demand
    .head(10)
)


print("\nTop 10 career-specific skill categories:")

for index, row in top_career_skills.iterrows():

    print(
        f"- {row['skill_name']}: "
        f"{row['job_count']} job skill mentions"
    )


# ============================================================
# 23. USER SKILL INPUT
# ============================================================

print("\n" + "=" * 60)
print("PERSONAL SKILL ANALYSIS")
print("=" * 60)

print("\nEnter your skills separated by commas.")

print(
    "Example: "
    "Information Technology, Engineering, Management"
)

user_input = input("\nYour skills: ")


student_skills = [
    skill.strip().lower()
    for skill in user_input.split(",")
    if skill.strip()
]


# ============================================================
# 24. COMPARE USER SKILLS WITH CAREER MARKET
# ============================================================

career_market_skills = (
    career_skill_demand["skill_name"]
    .dropna()
    .tolist()
)


career_skill_lookup = {
    skill.lower(): skill
    for skill in career_market_skills
}


matching_skills = []

for skill in student_skills:

    if skill in career_skill_lookup:

        matching_skills.append(
            career_skill_lookup[skill]
        )


# ============================================================
# 25. IDENTIFY CAREER-SPECIFIC SKILL GAPS
# ============================================================

skill_gaps = []

for skill in career_market_skills:

    if skill.lower() not in student_skills:

        skill_gaps.append(skill)


# Take the top 5 skills
recommended_skills = skill_gaps[:5]


# ============================================================
# 26. PERSONALIZED CAREER RECOMMENDATION
# ============================================================

print("\n" + "=" * 60)
print("PERSONALIZED CAREER RECOMMENDATION")
print("=" * 60)


print("\nTarget Career:")
print("-", career_input.title())


print("\nYour Skills:")

if student_skills:

    for skill in student_skills:

        print("-", skill.title())

else:

    print("- No skills entered.")


print("\nCareer-Market Aligned Skills:")

if matching_skills:

    for skill in matching_skills:

        print("-", skill)

else:

    print(
        "- No direct match found in the "
        "selected career categories."
    )


print("\nRecommended Skills to Explore:")

if recommended_skills:

    for skill in recommended_skills:

        print("-", skill)

else:

    print(
        "- No additional recommendations available."
    )


# ============================================================
# 27. CAREER-SPECIFIC DECISION / ACTION
# ============================================================

print("\n" + "=" * 60)
print("RECOMMENDED ACTION")
print("=" * 60)


print(
    f"\nBased on {len(career_jobs):,} relevant job postings, "
    f"continue preparing for the "
    f"'{career_input.title()}' career path."
)


if len(career_roles) > 0:

    print(
        f"\nPriority role: "
        f"{career_roles.iloc[0]['job_title']}"
    )


if recommended_skills:

    print(
        "\nPrioritize these market-relevant "
        "skill categories:"
    )

    for skill in recommended_skills:

        print("-", skill)


print(
    "\nUse these insights to improve your "
    "resume, projects, learning roadmap "
    "and interview preparation."
)


# ============================================================
# 28. CAREER-SPECIFIC VISUALIZATION
# ============================================================

plt.figure(figsize=(10, 6))

sns.barplot(
    data=top_career_skills,
    x="job_count",
    y="skill_name"
)

plt.title(
    "Top Skill Categories - "
    + career_input.title()
)

plt.xlabel("Number of Job Skill Mentions")
plt.ylabel("Skill Category")

plt.tight_layout()

plt.savefig(
    os.path.join(
        OUTPUT_DIR,
        "target_career_skills.png"
    ),
    dpi=300
)

plt.close()


# ============================================================
# 29. SAVE PERSONALIZED RECOMMENDATION
# ============================================================

recommendation = pd.DataFrame({

    "category": [

        "Target Career",

        "Relevant Job Postings",

        "Top Career Role",

        "Most Common Experience Level",

        "Most Common Work Type",

        "Remote Insight",

        "Student Skills",

        "Career-Market Aligned Skills",

        "Recommended Skills"
    ],

    "result": [

        career_input.title(),

        len(career_jobs),

        (
            career_roles.iloc[0]["job_title"]
            if len(career_roles) > 0
            else "No data"
        ),

        (
            career_experience.iloc[0]["experience_level"]
            if len(career_experience) > 0
            else "No data"
        ),

        (
            career_work_type.iloc[0]["work_type"]
            if len(career_work_type) > 0
            else "No data"
        ),

        remote_insight,

        ", ".join(student_skills),

        ", ".join(matching_skills),

        ", ".join(recommended_skills)
    ]
})


recommendation.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "career_recommendation.csv"
    ),
    index=False
)


# ============================================================
# 30. FINAL PROJECT MESSAGE
# ============================================================

print("\nCareer recommendation saved successfully.")

print("\n" + "=" * 60)
print("DATA -> INSIGHTS -> DECISION -> ACTION")
print("=" * 60)

print(
    "\nNextPath AI has converted job-market data "
    "into career-specific insights and "
    "personalized actions."
)

print("\nOutput folder:")
print(os.path.abspath(OUTPUT_DIR))

print("\nNew career-specific files:")

print("- target_career_skills.csv")
print("- target_career_skills.png")
print("- target_career_roles.csv")
print("- target_career_experience.csv")
print("- target_career_work_type.csv")
print("- target_career_remote.csv")
print("- career_recommendation.csv")


print("\n" + "=" * 60)
print("NEXTPATH AI ANALYTICS PROJECT COMPLETED")
print("=" * 60)
# ============================================================
# 31. AI-POWERED CAREER INSIGHT
# ============================================================

print("\n" + "=" * 60)
print("NEXTPath AI - GEMINI CAREER INSIGHT")
print("=" * 60)

try:
    import google.generativeai as genai

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        print("\nGEMINI_API_KEY not found.")
        print("Set your Gemini API key as an environment variable")
        print("to enable AI-powered recommendations.")
    else:

        genai.configure(api_key=api_key)

        model = genai.GenerativeModel(
            "gemini-2.0-flash"
        )

        top_roles_text = career_roles.head(5).to_string(
            index=False
        )

        top_skills_text = career_skill_demand.head(10).to_string(
            index=False
        )

        prompt = f"""
You are an AI career mentor.

Analyze the following job-market data and provide a
short, practical career recommendation for a student.

Target Career:
{career_input.title()}

Relevant Job Postings:
{len(career_jobs)}

Top Roles:
{top_roles_text}

Experience Distribution:
{career_experience.head(5).to_string(index=False)}

Work Type Distribution:
{career_work_type.head(5).to_string(index=False)}

Remote Job Data:
{career_remote_summary.to_string(index=False)}

Top Career Skill Categories:
{top_skills_text}

Student Skills:
{", ".join(student_skills)}

Provide:

1. Career Market Insight
2. Student Skill Observation
3. Recommended Action Plan
4. Resume/Project Advice

Keep the response concise and practical.
Do not invent specific technologies that are not present
in the provided data.
"""

        response = model.generate_content(prompt)

        ai_recommendation = response.text

        print("\nAI CAREER INSIGHT:")
        print("-" * 60)
        print(ai_recommendation)


        # Save AI recommendation
        with open(
            os.path.join(
                OUTPUT_DIR,
                "ai_career_recommendation.txt"
            ),
            "w",
            encoding="utf-8"
        ) as file:

            file.write(ai_recommendation)


        print(
            "\nAI recommendation saved to:"
        )

        print(
            os.path.join(
                OUTPUT_DIR,
                "ai_career_recommendation.txt"
            )
        )


except Exception as error:

    print("\nAI recommendation could not be generated.")

    print("Reason:", error)


# ============================================================
# 32. FINAL PROJECT SUMMARY
# ============================================================

print("\n" + "=" * 60)
print("NEXTPATH AI - FINAL ANALYTICS SUMMARY")
print("=" * 60)

print("\nDataset:")
print("LinkedIn Job Postings")

print("Total Job Postings Analyzed:", len(postings))

print("Selected Career:", career_input.title())

print(
    "Relevant Career Postings:",
    len(career_jobs)
)

print(
    "Top Career Role:",
    career_roles.iloc[0]["job_title"]
    if len(career_roles) > 0
    else "No data"
)

print("\nProject Flow:")

print(
    "DATA -> ANALYTICS -> CAREER INSIGHTS "
    "-> AI RECOMMENDATION -> ACTION"
)

print("\nProject completed successfully.")