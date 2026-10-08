import os
import time
import difflib

import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

from dotenv import load_dotenv

# Optional modern Gemini SDK
# Install with:
# pip install google-genai python-dotenv

try:
    from google import genai
except ImportError:
    genai = None


# ============================================================
# GEMINI CONFIGURATION
# ============================================================

# Always load .env from the same folder as this Python file.
# This prevents accidentally loading a different .env file.

PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))
ENV_PATH = os.path.join(PROJECT_DIR, ".env")

load_dotenv(
    dotenv_path=ENV_PATH,
    override=True
)

GEMINI_API_KEY = os.getenv(
    "GEMINI_API_KEY",
    ""
).strip()

GEMINI_MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.8-flash"
).strip()


# ============================================================
# NEXTPATH AI - JOB MARKET & SKILL ANALYTICS
# ============================================================

print("\nGemini configuration loaded:")
print("Environment file:", ENV_PATH)
print("API key found:", bool(GEMINI_API_KEY))
print("API key length:", len(GEMINI_API_KEY))
print("Gemini model:", GEMINI_MODEL)


# ============================================================
# DATASET LOCATIONS
# ============================================================

POSTINGS_PATH = r"E:\archive\postings.csv"

JOB_SKILLS_PATH = r"E:\archive\jobs\job_skills.csv"

SKILLS_PATH = r"E:\archive\mappings\skills.csv"


# ============================================================
# OUTPUT FOLDER
# ============================================================

OUTPUT_DIR = os.path.join(
    PROJECT_DIR,
    "analytics_results"
)

os.makedirs(
    OUTPUT_DIR,
    exist_ok=True
)


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def normalize_text(value):
    """Normalize text for reliable comparison."""

    return " ".join(
        str(value).strip().lower().split()
    )


def print_section(title):
    print("\n" + "=" * 60)
    print(title)
    print("=" * 60)


def safe_top_value(dataframe, column):
    """Return the first value of a column, or No data."""

    if len(dataframe) > 0:
        return dataframe.iloc[0][column]

    return "No data"


# ============================================================
# 1. CHECK DATASET FILES
# ============================================================

print_section("CHECKING DATASET FILES")

required_files = {
    "Postings": POSTINGS_PATH,
    "Job Skills": JOB_SKILLS_PATH,
    "Skills Mapping": SKILLS_PATH,
}


for name, path in required_files.items():

    if not os.path.exists(path):

        raise FileNotFoundError(
            f"{name} file was not found:\n"
            f"{path}\n\n"
            "Check the dataset path at the top of this Python file."
        )

    print(f"{name}: OK")


# ============================================================
# 2. LOAD DATA
# ============================================================

print_section("LOADING DATA")

print(
    "Loading job skills and skill mapping..."
)

job_skills = pd.read_csv(
    JOB_SKILLS_PATH
)

skills = pd.read_csv(
    SKILLS_PATH
)

print(
    "Job skills loaded:",
    len(job_skills)
)

print(
    "Skills loaded:",
    len(skills)
)


# ============================================================
# 3. MAP SKILL CODES TO SKILL NAMES
# ============================================================

skill_data = job_skills.merge(
    skills,
    on="skill_abr",
    how="left"
)

print(
    "\nSkill mapping completed."
)


# ============================================================
# 4. MOST DEMANDED SKILLS
# ============================================================

skill_demand = (
    skill_data["skill_name"]
    .dropna()
    .value_counts()
    .reset_index()
)

skill_demand.columns = [
    "skill_name",
    "job_count"
]


print_section(
    "TOP 15 MOST DEMANDED SKILLS"
)

print(
    skill_demand.head(15)
)


skill_demand.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "skill_demand.csv"
    ),
    index=False
)


# ============================================================
# 5. LOAD JOB POSTINGS IN CHUNKS
# ============================================================

print_section(
    "LOADING JOB POSTINGS"
)

print(
    "Loading job postings in chunks..."
)

print(
    "The large postings.csv file is processed in chunks."
)


columns_needed = [
    "job_id",
    "title",
    "location",
    "formatted_work_type",
    "formatted_experience_level",
    "remote_allowed",
    "views",
    "applies",
]


posting_chunks = []


for chunk in pd.read_csv(
    POSTINGS_PATH,
    usecols=columns_needed,
    chunksize=50000
):

    posting_chunks.append(
        chunk
    )

    print(
        "Loaded chunk:",
        len(chunk),
        "rows"
    )


postings = pd.concat(
    posting_chunks,
    ignore_index=True
)


print(
    "Job postings loaded:",
    len(postings)
)


# ============================================================
# 6. TOP JOB ROLES
# ============================================================

top_roles = (
    postings["title"]
    .dropna()
    .value_counts()
    .head(15)
    .reset_index()
)

top_roles.columns = [
    "job_title",
    "job_count"
]


print_section(
    "TOP 15 JOB ROLES"
)

print(
    top_roles
)


top_roles.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "top_job_roles.csv"
    ),
    index=False
)


# ============================================================
# 7. WORK TYPE ANALYSIS
# ============================================================

work_type = (
    postings["formatted_work_type"]
    .fillna("Unknown")
    .value_counts()
    .reset_index()
)

work_type.columns = [
    "work_type",
    "job_count"
]


print_section(
    "WORK TYPE DISTRIBUTION"
)

print(
    work_type
)


work_type.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "work_type_analysis.csv"
    ),
    index=False
)


# ============================================================
# 8. EXPERIENCE LEVEL ANALYSIS
# ============================================================

experience = (
    postings["formatted_experience_level"]
    .fillna("Unknown")
    .value_counts()
    .reset_index()
)

experience.columns = [
    "experience_level",
    "job_count"
]


print_section(
    "EXPERIENCE LEVEL DISTRIBUTION"
)

print(
    experience
)


experience.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "experience_analysis.csv"
    ),
    index=False
)


# ============================================================
# 9. REMOTE JOB ANALYSIS
# ============================================================

remote_data = (
    postings["remote_allowed"]
    .fillna(0)
)

remote_jobs = remote_data.eq(1).sum()

non_remote_jobs = remote_data.eq(0).sum()


remote_summary = pd.DataFrame({

    "type": [
        "Remote",
        "Non-Remote"
    ],

    "job_count": [
        remote_jobs,
        non_remote_jobs
    ]

})


print_section(
    "REMOTE JOB ANALYSIS"
)

print(
    remote_summary
)


remote_summary.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "remote_analysis.csv"
    ),
    index=False
)


# ============================================================
# 10. CREATE VISUALIZATIONS
# ============================================================

sns.set_theme(
    style="whitegrid"
)


# ---------- Top Skills ----------

plt.figure(
    figsize=(10, 6)
)

top_skill_plot = (
    skill_demand.head(10)
)

sns.barplot(
    data=top_skill_plot,
    x="job_count",
    y="skill_name"
)

plt.title(
    "Top 10 Most Demanded Skills"
)

plt.xlabel(
    "Number of Job Skill Mentions"
)

plt.ylabel(
    "Skill"
)

plt.tight_layout()

plt.savefig(
    os.path.join(
        OUTPUT_DIR,
        "top_skills.png"
    ),
    dpi=300
)

plt.close()


# ---------- Top Job Roles ----------

plt.figure(
    figsize=(10, 6)
)

top_role_plot = (
    top_roles.head(10)
)

sns.barplot(
    data=top_role_plot,
    x="job_count",
    y="job_title"
)

plt.title(
    "Top 10 Job Roles"
)

plt.xlabel(
    "Number of Job Postings"
)

plt.ylabel(
    "Job Role"
)

plt.tight_layout()

plt.savefig(
    os.path.join(
        OUTPUT_DIR,
        "top_job_roles.png"
    ),
    dpi=300
)

plt.close()


# ---------- Work Type ----------

plt.figure(
    figsize=(8, 5)
)

sns.barplot(
    data=work_type,
    x="job_count",
    y="work_type"
)

plt.title(
    "Job Distribution by Work Type"
)

plt.xlabel(
    "Number of Jobs"
)

plt.ylabel(
    "Work Type"
)

plt.tight_layout()

plt.savefig(
    os.path.join(
        OUTPUT_DIR,
        "work_type.png"
    ),
    dpi=300
)

plt.close()


# ---------- Experience ----------

plt.figure(
    figsize=(8, 5)
)

sns.barplot(
    data=experience,
    x="job_count",
    y="experience_level"
)

plt.title(
    "Job Distribution by Experience Level"
)

plt.xlabel(
    "Number of Jobs"
)

plt.ylabel(
    "Experience Level"
)

plt.tight_layout()

plt.savefig(
    os.path.join(
        OUTPUT_DIR,
        "experience_level.png"
    ),
    dpi=300
)

plt.close()


# ---------- Remote ----------

plt.figure(
    figsize=(7, 5)
)

sns.barplot(
    data=remote_summary,
    x="type",
    y="job_count"
)

plt.title(
    "Remote vs Non-Remote Jobs"
)

plt.xlabel(
    "Job Type"
)

plt.ylabel(
    "Job Count"
)

plt.tight_layout()

plt.savefig(
    os.path.join(
        OUTPUT_DIR,
        "remote_jobs.png"
    ),
    dpi=300
)

plt.close()


# ============================================================
# 11. OVERALL ANALYSIS SUMMARY
# ============================================================

print_section(
    "ANALYSIS COMPLETED SUCCESSFULLY"
)

print(
    "\nResults saved in:"
)

print(
    os.path.abspath(
        OUTPUT_DIR
    )
)

print(
    "\nGenerated files:"
)

for file in sorted(
    os.listdir(OUTPUT_DIR)
):

    print(
        "-",
        file
    )


# ============================================================
# 12. FLEXIBLE CAREER OPTIONS
# ============================================================

career_options = {

    "Software Engineering": [
        "software",
        "software engineering",
        "software engineer",
        "software developer",
        "developer",
        "programmer",
        "full stack",
        "full-stack",
        "frontend",
        "front end",
        "backend",
        "back end",
        "web developer",
        "application developer",
        "application engineer",
    ],

    "Artificial Intelligence / ML": [
        "ai",
        "artificial intelligence",
        "ai ml",
        "ai/ml",
        "machine learning",
        "machine learning engineer",
        "ml engineer",
        "ai engineer",
        "deep learning",
        "data scientist",
        "computer vision",
        "nlp",
        "natural language processing",
    ],

    "Data Analytics": [
        "data",
        "data analytics",
        "data analyst",
        "business analyst",
        "business intelligence",
        "bi analyst",
        "analytics",
        "reporting analyst",
        "data scientist",
    ],

    "Cloud Computing / DevOps": [
        "cloud",
        "cloud computing",
        "cloud engineer",
        "cloud architect",
        "devops",
        "devops engineer",
        "site reliability",
        "sre",
        "infrastructure",
        "platform engineer",
        "cloud operations",
    ],

    "Cybersecurity": [
        "cyber",
        "cyber security",
        "cybersecurity",
        "security",
        "security engineer",
        "security analyst",
        "information security",
        "network security",
        "application security",
        "soc analyst",
        "ethical hacking",
    ],

    "Electronics & Telecommunication": [
        "extc",
        "e&tc",
        "e and tc",
        "electronics and telecommunication",
        "electronics & telecommunication",
        "electronics telecommunication",
        "electronics communication",
        "electronics and communication",
        "electronics & communication",
        "ece",
        "communication engineering",
        "telecommunication engineering",
        "telecom",
        "telecommunications",
        "electronics engineering",
    ],

    "Embedded Systems": [
        "embedded",
        "embedded systems",
        "embedded engineer",
        "embedded software",
        "firmware",
        "firmware engineer",
        "microcontroller",
        "microprocessor",
        "rtos",
        "embedded developer",
    ],

    "Internet of Things (IoT)": [
        "iot",
        "internet of things",
        "iot engineer",
        "iot developer",
        "connected devices",
        "smart devices",
    ],

    "VLSI & Semiconductor Engineering": [
        "vlsi",
        "semiconductor",
        "semiconductor engineering",
        "chip design",
        "ic design",
        "integrated circuit",
        "asic",
        "fpga",
        "verification engineer",
        "physical design",
        "rtl design",
        "hardware design",
    ],

    "Electrical Engineering": [
        "electrical",
        "electrical engineering",
        "electrical engineer",
        "power systems",
        "power engineering",
        "power electronics",
        "control systems",
        "electrical design",
    ],

    "Mechanical Engineering": [
        "mechanical",
        "mechanical engineering",
        "mechanical engineer",
        "manufacturing engineering",
        "automotive engineering",
        "automotive",
        "cad",
        "cam",
        "product design",
        "thermal engineering",
    ],

    "Civil Engineering": [
        "civil",
        "civil engineering",
        "civil engineer",
        "construction",
        "structural engineering",
        "structural engineer",
        "infrastructure engineering",
        "site engineer",
        "quantity surveyor",
    ],

    "Chemical Engineering": [
        "chemical",
        "chemical engineering",
        "chemical engineer",
        "process engineering",
        "process engineer",
        "petrochemical",
        "petroleum engineering",
        "oil and gas",
    ],

    "Aerospace Engineering": [
        "aerospace",
        "aerospace engineering",
        "aerospace engineer",
        "aeronautical",
        "aeronautical engineering",
        "aviation engineering",
        "aircraft engineering",
        "flight systems",
    ],

    "Biomedical Engineering": [
        "biomedical",
        "biomedical engineering",
        "biomedical engineer",
        "medical devices",
        "medical device engineering",
        "clinical engineering",
        "healthcare technology",
    ],

    "Biotechnology": [
        "biotechnology",
        "biotech",
        "biotech engineering",
        "biological engineering",
        "bioinformatics",
        "bioprocess",
        "biomedical",
    ],

    "Industrial & Systems Engineering": [
        "industrial engineering",
        "industrial engineer",
        "systems engineering",
        "systems engineer",
        "operations engineering",
        "operations research",
        "process improvement",
        "supply chain engineering",
    ],

    "Robotics Engineering": [
        "robotics",
        "robotics engineering",
        "robotics engineer",
        "robotics developer",
        "automation robotics",
        "autonomous systems",
        "robotic systems",
    ],

    "Automation & Control Engineering": [
        "automation",
        "automation engineering",
        "automation engineer",
        "control systems",
        "control engineering",
        "instrumentation",
        "instrumentation engineering",
        "plc",
        "scada",
        "industrial automation",
    ],

    "Blockchain / Web3": [
        "blockchain",
        "web3",
        "web 3",
        "blockchain developer",
        "blockchain engineer",
        "smart contract",
        "solidity",
        "crypto developer",
        "decentralized applications",
        "dapp",
    ],

    "Mobile App Development": [
        "mobile",
        "mobile app",
        "mobile development",
        "android developer",
        "ios developer",
        "flutter developer",
        "react native",
        "mobile engineer",
    ],

    "UI/UX & Product Design": [
        "ui ux",
        "ui/ux",
        "ui designer",
        "ux designer",
        "product designer",
        "user experience",
        "user interface",
        "interaction design",
    ],

    "Network Engineering": [
        "network",
        "network engineering",
        "network engineer",
        "network administrator",
        "network security",
        "telecom network",
        "network operations",
        "noc engineer",
    ],

    "Database Engineering": [
        "database",
        "database engineer",
        "database administrator",
        "dba",
        "data engineer",
        "database developer",
        "sql developer",
    ],
}


# ============================================================
# 13. CAREER KEYWORD MAPPING
# ============================================================

career_keywords = {

    "Software Engineering": [
        "software",
        "software engineer",
        "software developer",
        "developer",
        "programmer",
        "full stack",
        "frontend",
        "front end",
        "backend",
        "back end",
        "web developer",
        "application developer",
        "application engineer",
    ],

    "Artificial Intelligence / ML": [
        "machine learning",
        "artificial intelligence",
        "ai engineer",
        "machine learning engineer",
        "ml engineer",
        "data scientist",
        "deep learning",
        "computer vision",
        "nlp",
    ],

    "Data Analytics": [
        "data analyst",
        "data analytics",
        "business analyst",
        "business intelligence",
        "analytics",
        "reporting analyst",
        "data scientist",
    ],

    "Cloud Computing / DevOps": [
        "cloud",
        "cloud engineer",
        "cloud architect",
        "devops",
        "devops engineer",
        "site reliability",
        "sre",
        "infrastructure",
        "platform engineer",
    ],

    "Cybersecurity": [
        "cyber security",
        "cybersecurity",
        "security engineer",
        "security analyst",
        "information security",
        "network security",
        "application security",
        "soc analyst",
    ],

    "Electronics & Telecommunication": [
        "electronics",
        "electrical and electronics",
        "electronics engineer",
        "telecommunication",
        "telecommunications",
        "telecom",
        "communication engineer",
        "communications engineer",
        "rf engineer",
        "radio frequency",
        "network engineer",
    ],

    "Embedded Systems": [
        "embedded",
        "embedded systems",
        "embedded engineer",
        "embedded software",
        "firmware",
        "firmware engineer",
        "microcontroller",
        "embedded developer",
    ],

    "Internet of Things (IoT)": [
        "iot",
        "internet of things",
        "iot engineer",
        "iot developer",
        "connected devices",
    ],

    "VLSI & Semiconductor Engineering": [
        "vlsi",
        "semiconductor",
        "chip design",
        "ic design",
        "asic",
        "fpga",
        "verification engineer",
        "physical design",
        "rtl design",
        "hardware design",
    ],

    "Electrical Engineering": [
        "electrical engineer",
        "electrical engineering",
        "power systems",
        "power engineer",
        "power electronics",
        "electrical design",
        "control engineer",
    ],

    "Mechanical Engineering": [
        "mechanical engineer",
        "mechanical engineering",
        "manufacturing engineer",
        "automotive engineer",
        "automotive",
        "cad engineer",
        "thermal engineer",
        "product design engineer",
    ],

    "Civil Engineering": [
        "civil engineer",
        "civil engineering",
        "construction engineer",
        "structural engineer",
        "site engineer",
        "quantity surveyor",
    ],

    "Chemical Engineering": [
        "chemical engineer",
        "chemical engineering",
        "process engineer",
        "process engineering",
        "petrochemical",
        "petroleum engineer",
    ],

    "Aerospace Engineering": [
        "aerospace",
        "aerospace engineer",
        "aeronautical",
        "aeronautical engineer",
        "aircraft engineer",
        "aviation engineer",
    ],

    "Biomedical Engineering": [
        "biomedical",
        "biomedical engineer",
        "medical device",
        "clinical engineer",
        "healthcare technology",
    ],

    "Biotechnology": [
        "biotechnology",
        "biotech",
        "bioinformatics",
        "bioprocess",
        "biological engineer",
    ],

    "Industrial & Systems Engineering": [
        "industrial engineer",
        "industrial engineering",
        "systems engineer",
        "operations engineer",
        "operations research",
        "process improvement",
        "supply chain engineer",
    ],

    "Robotics Engineering": [
        "robotics",
        "robotics engineer",
        "robotics developer",
        "autonomous systems",
        "robotic systems",
    ],

    "Automation & Control Engineering": [
        "automation",
        "automation engineer",
        "control engineer",
        "control systems",
        "instrumentation",
        "plc",
        "scada",
        "industrial automation",
    ],

    "Blockchain / Web3": [
        "blockchain",
        "web3",
        "blockchain developer",
        "blockchain engineer",
        "smart contract",
        "solidity",
        "crypto developer",
        "dapp",
    ],

    "Mobile App Development": [
        "mobile developer",
        "mobile engineer",
        "android developer",
        "ios developer",
        "flutter developer",
        "react native",
        "mobile application",
    ],

    "UI/UX & Product Design": [
        "ui designer",
        "ux designer",
        "ui ux",
        "product designer",
        "user experience",
        "user interface",
        "interaction designer",
    ],

    "Network Engineering": [
        "network engineer",
        "network administrator",
        "network operations",
        "noc engineer",
        "telecom network",
        "network specialist",
    ],

    "Database Engineering": [
        "database engineer",
        "database administrator",
        "dba",
        "data engineer",
        "database developer",
        "sql developer",
    ],
}


# ============================================================
# 14. DISPLAY AVAILABLE CAREER OPTIONS
# ============================================================

print_section(
    "NEXTPATH AI CAREER RECOMMENDATION"
)

print(
    "\nAvailable Career / Engineering Domains:\n"
)

career_names = list(
    career_options.keys()
)


for index, career in enumerate(
    career_names,
    start=1
):

    print(
        f"{index}. {career}"
    )


# ============================================================
# 15. GET USER CAREER INPUT
# ============================================================

career_input_raw = input(
    "\nEnter your target career path "
    "(name, number, or short form such as EXTC/ECE): "
).strip()


career_input_normalized = normalize_text(
    career_input_raw
)


# ============================================================
# 16. FLEXIBLE CAREER RESOLUTION
# ============================================================

career_alias_lookup = {}


for career_name, aliases in career_options.items():

    career_alias_lookup[
        normalize_text(career_name)
    ] = career_name

    for alias in aliases:

        career_alias_lookup[
            normalize_text(alias)
        ] = career_name


selected_career = None


# Numeric selection

if career_input_normalized.isdigit():

    number = int(
        career_input_normalized
    )

    if 1 <= number <= len(career_names):

        selected_career = (
            career_names[number - 1]
        )


# Direct alias / exact match

if selected_career is None:

    selected_career = career_alias_lookup.get(
        career_input_normalized
    )


# Partial matching

if selected_career is None:

    partial_matches = []

    for alias, career_name in career_alias_lookup.items():

        if (
            career_input_normalized in alias
            or alias in career_input_normalized
        ):

            partial_matches.append(
                (
                    len(alias),
                    career_name
                )
            )


    if partial_matches:

        partial_matches.sort(
            key=lambda item: item[0],
            reverse=True
        )

        selected_career = (
            partial_matches[0][1]
        )


# Fuzzy matching

if selected_career is None:

    possible_aliases = list(
        career_alias_lookup.keys()
    )

    close_matches = difflib.get_close_matches(
        career_input_normalized,
        possible_aliases,
        n=1,
        cutoff=0.70
    )


    if close_matches:

        selected_career = career_alias_lookup[
            close_matches[0]
        ]

        print(
            f"\nInterpreting "
            f"'{career_input_raw}' as "
            f"'{selected_career}'."
        )


# Invalid input

if selected_career is None:

    print(
        "\nInvalid career path."
    )

    print(
        "\nPlease choose one of the available options:"
    )

    for career in career_names:

        print(
            "-",
            career
        )

    raise SystemExit


career_input = selected_career

selected_keywords = career_keywords[
    career_input
]


# ============================================================
# 17. FILTER JOBS FOR TARGET CAREER
# ============================================================

print_section(
    "TARGET CAREER MARKET ANALYSIS"
)

print(
    "\nSelected Career:"
)

print(
    "-",
    career_input
)

print(
    "\nAnalyzing job postings..."
)


title_data = (
    postings["title"]
    .fillna("")
    .astype(str)
    .str.lower()
)


career_mask = title_data.apply(
    lambda title: any(
        keyword.lower() in title
        for keyword in selected_keywords
    )
)


career_jobs = postings[
    career_mask
].copy()


print(
    "\nNumber of relevant job postings:",
    len(career_jobs)
)


# ============================================================
# 18. HANDLE NO MATCHES
# ============================================================

if len(career_jobs) == 0:

    print(
        "\nNo relevant job titles were found for "
        f"'{career_input}'."
    )

    print(
        "\nThis does NOT mean that the career has no jobs."
    )

    print(
        "It means the selected LinkedIn dataset "
        "did not contain enough matching job-title keywords."
    )

    print(
        "\nYou can try a broader related career option."
    )

    raise SystemExit


# ============================================================
# 19. TOP ROLES IN SELECTED CAREER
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


print(
    "\nTop roles in your selected career:"
)

print(
    career_roles
)


career_roles.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "target_career_roles.csv"
    ),
    index=False
)


# ============================================================
# 20. EXPERIENCE LEVEL
# ============================================================

career_experience = (
    career_jobs[
        "formatted_experience_level"
    ]
    .fillna("Unknown")
    .value_counts()
    .reset_index()
)

career_experience.columns = [
    "experience_level",
    "job_count"
]


print(
    "\nExperience levels in your selected career:"
)

print(
    career_experience
)


career_experience.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "target_career_experience.csv"
    ),
    index=False
)


# ============================================================
# 21. WORK TYPE
# ============================================================

career_work_type = (
    career_jobs[
        "formatted_work_type"
    ]
    .fillna("Unknown")
    .value_counts()
    .reset_index()
)

career_work_type.columns = [
    "work_type",
    "job_count"
]


print(
    "\nWork types in your selected career:"
)

print(
    career_work_type
)


career_work_type.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "target_career_work_type.csv"
    ),
    index=False
)


# ============================================================
# 22. REMOTE OPPORTUNITIES
# ============================================================

career_remote = (
    career_jobs["remote_allowed"]
    .fillna(0)
)


career_remote_count = (
    career_remote.eq(1).sum()
)

career_non_remote_count = (
    career_remote.eq(0).sum()
)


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


print(
    "\nRemote opportunities in your selected career:"
)

print(
    career_remote_summary
)


career_remote_summary.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "target_career_remote.csv"
    ),
    index=False
)


# ============================================================
# 23. CAREER INSIGHTS
# ============================================================

print_section(
    "CAREER INSIGHTS"
)


top_career_role = safe_top_value(
    career_roles,
    "job_title"
)


top_career_role_count = (

    career_roles.iloc[0]["job_count"]

    if len(career_roles) > 0

    else 0
)


print(
    f"\nMost common role: "
    f"{top_career_role} "
    f"({top_career_role_count} postings)"
)


top_experience = safe_top_value(
    career_experience,
    "experience_level"
)


top_experience_count = (

    career_experience.iloc[0]["job_count"]

    if len(career_experience) > 0

    else 0
)


print(
    f"Most common experience level: "
    f"{top_experience} "
    f"({top_experience_count} postings)"
)


top_work_type = safe_top_value(
    career_work_type,
    "work_type"
)


top_work_type_count = (

    career_work_type.iloc[0]["job_count"]

    if len(career_work_type) > 0

    else 0
)


print(
    f"Most common work type: "
    f"{top_work_type} "
    f"({top_work_type_count} postings)"
)


if career_remote_count > career_non_remote_count:

    remote_insight = (
        "Remote opportunities are more common."
    )

elif career_remote_count < career_non_remote_count:

    remote_insight = (
        "Non-remote opportunities are more common."
    )

else:

    remote_insight = (
        "Remote and non-remote opportunities "
        "are equally common."
    )


print(
    "Work-location insight:",
    remote_insight
)


# ============================================================
# 24. CAREER-SPECIFIC SKILL ANALYSIS
# ============================================================

print_section(
    "CAREER-SPECIFIC SKILL ANALYSIS"
)


career_job_ids = set(
    career_jobs["job_id"].dropna()
)


career_skill_data = skill_data[
    skill_data["job_id"].isin(
        career_job_ids
    )
].copy()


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
    career_input,
    ":"
)

print(
    career_skill_demand.head(15)
)


career_skill_demand.to_csv(
    os.path.join(
        OUTPUT_DIR,
        "target_career_skills.csv"
    ),
    index=False
)


# ============================================================
# 25. TOP CAREER SKILLS
# ============================================================

top_career_skills = (
    career_skill_demand.head(10)
)


print(
    "\nTop 10 career-specific skill categories:"
)


for _, row in top_career_skills.iterrows():

    print(
        f"- {row['skill_name']}: "
        f"{row['job_count']} job skill mentions"
    )


# ============================================================
# 26. USER SKILL INPUT
# ============================================================

print_section(
    "PERSONAL SKILL ANALYSIS"
)


print(
    "\nEnter your skills separated by commas."
)


print(
    "Example: "
    "Information Technology, Engineering, Management"
)


user_input = input(
    "\nYour skills: "
)


student_skills = [

    skill.strip()

    for skill in user_input.split(",")

    if skill.strip()

]


student_skills_normalized = [

    normalize_text(skill)

    for skill in student_skills

]


# ============================================================
# 27. COMPARE USER SKILLS WITH CAREER MARKET
# ============================================================

career_market_skills = (

    career_skill_demand[
        "skill_name"
    ]
    .dropna()
    .tolist()

)


career_skill_lookup = {

    normalize_text(skill): skill

    for skill in career_market_skills

}


matching_skills = []


for skill in student_skills_normalized:

    if skill in career_skill_lookup:

        matching_skills.append(
            career_skill_lookup[skill]
        )


# ============================================================
# 28. IDENTIFY CAREER-SPECIFIC SKILL GAPS
# ============================================================

student_skill_set = set(
    student_skills_normalized
)


skill_gaps = []


for skill in career_market_skills:

    if (
        normalize_text(skill)
        not in student_skill_set
    ):

        skill_gaps.append(
            skill
        )


recommended_skills = (
    skill_gaps[:5]
)


# ============================================================
# 29. PERSONALIZED CAREER RECOMMENDATION
# ============================================================

print_section(
    "PERSONALIZED CAREER RECOMMENDATION"
)


print(
    "\nTarget Career:"
)

print(
    "-",
    career_input
)


print(
    "\nYour Skills:"
)


if student_skills:

    for skill in student_skills:

        print(
            "-",
            skill
        )

else:

    print(
        "- No skills entered."
    )


print(
    "\nCareer-Market Aligned Skills:"
)


if matching_skills:

    for skill in matching_skills:

        print(
            "-",
            skill
        )

else:

    print(
        "- No direct match found in "
        "the selected career categories."
    )


print(
    "\nRecommended Skills to Explore:"
)


if recommended_skills:

    for skill in recommended_skills:

        print(
            "-",
            skill
        )

else:

    print(
        "- No additional recommendations available."
    )


# ============================================================
# 30. CAREER-SPECIFIC DECISION / ACTION
# ============================================================

print_section(
    "RECOMMENDED ACTION"
)


print(
    f"\nBased on {len(career_jobs):,} relevant job postings, "
    f"continue preparing for the "
    f"'{career_input}' career path."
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

        print(
            "-",
            skill
        )


print(
    "\nUse these insights to improve your "
    "resume, projects, learning roadmap "
    "and interview preparation."
)


# ============================================================
# 31. CAREER-SPECIFIC VISUALIZATION
# ============================================================

plt.figure(
    figsize=(10, 6)
)


sns.barplot(
    data=top_career_skills,
    x="job_count",
    y="skill_name"
)


plt.title(
    "Top Skill Categories - "
    + career_input
)


plt.xlabel(
    "Number of Job Skill Mentions"
)


plt.ylabel(
    "Skill Category"
)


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
# 32. SAVE PERSONALIZED RECOMMENDATION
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

        "Recommended Skills",

    ],

    "result": [

        career_input,

        len(career_jobs),

        (

            career_roles.iloc[0]["job_title"]

            if len(career_roles) > 0

            else "No data"

        ),

        (

            career_experience.iloc[0][
                "experience_level"
            ]

            if len(career_experience) > 0

            else "No data"

        ),

        (

            career_work_type.iloc[0][
                "work_type"
            ]

            if len(career_work_type) > 0

            else "No data"

        ),

        remote_insight,

        ", ".join(student_skills),

        ", ".join(matching_skills),

        ", ".join(recommended_skills),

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
# 33. AI-POWERED CAREER INSIGHT WITH GEMINI
# ============================================================

print_section(
    "NEXTPATH AI - GEMINI CAREER INSIGHT"
)


if not GEMINI_API_KEY:

    print(
        "\nGEMINI_API_KEY not found."
    )

    print(
        "Add GEMINI_API_KEY to the project's .env file "
        "to enable AI-powered recommendations."
    )


elif genai is None:

    print(
        "\nGemini SDK is not installed."
    )

    print(
        "Run: pip install google-genai"
    )


else:

    try:

        # ----------------------------------------------------
        # CREATE GEMINI CLIENT
        # ----------------------------------------------------

        client = genai.Client(
            api_key=GEMINI_API_KEY
        )


        print(
            "\nGemini client initialized successfully."
        )

        print(
            "Using model:",
            GEMINI_MODEL
        )


        # ----------------------------------------------------
        # PREPARE ANALYTICS DATA
        # ----------------------------------------------------

        top_roles_text = (
            career_roles
            .head(5)
            .to_string(index=False)
        )


        top_skills_text = (
            career_skill_demand
            .head(10)
            .to_string(index=False)
        )


        experience_text = (
            career_experience
            .head(5)
            .to_string(index=False)
        )


        work_type_text = (
            career_work_type
            .head(5)
            .to_string(index=False)
        )


        remote_text = (
            career_remote_summary
            .to_string(index=False)
        )


        # ----------------------------------------------------
        # AI PROMPT
        # ----------------------------------------------------

        prompt = f"""
You are NextPath AI, an AI career mentor.

Analyze the following job-market analytics and provide a
short, practical recommendation for a college student.

IMPORTANT RULES:

- The dataset contains broad LinkedIn skill categories.
- These categories are NOT necessarily individual technologies.
- Do not claim that Python, SQL, React, AWS, Docker, etc.
  are demanded unless they appear in the supplied data.
- Do not invent statistics.
- Base market analysis only on the supplied information.
- Clearly distinguish market data from general career advice.
- Keep the response practical and concise.

Target Career:
{career_input}

Relevant Job Postings:
{len(career_jobs)}

Top Roles:
{top_roles_text}

Experience Distribution:
{experience_text}

Work Type Distribution:
{work_type_text}

Remote Job Data:
{remote_text}

Top Career Skill Categories:
{top_skills_text}

Student Skills:
{
    ", ".join(student_skills)
    if student_skills
    else "No skills entered"
}

Career-Market Aligned Skills:
{
    ", ".join(matching_skills)
    if matching_skills
    else "No direct category match"
}

Recommended Skill Categories:
{
    ", ".join(recommended_skills)
    if recommended_skills
    else "No additional category recommendation"
}

Provide:

1. Career Market Insight
2. Student Skill Observation
3. Recommended Action Plan
4. Resume / Project Advice

Keep the response concise, practical, and suitable for a college student.
"""


        # ----------------------------------------------------
        # GEMINI REQUEST WITH RETRIES
        # ----------------------------------------------------

        ai_recommendation = None

        max_attempts = 3


        for attempt in range(
            1,
            max_attempts + 1
        ):

            try:

                print(
                    f"\nCalling Gemini "
                    f"(attempt {attempt}/{max_attempts})..."
                )


                response = (
                    client.models.generate_content(
                        model=GEMINI_MODEL,
                        contents=prompt
                    )
                )


                ai_recommendation = (

                    response.text

                    if response.text

                    else
                    "No AI recommendation was returned."

                )


                break


            except Exception as error:

                error_text = str(error)


                print(
                    f"\nGemini attempt "
                    f"{attempt} failed."
                )


                print(
                    "Reason:",
                    error_text
                )


                # Retry temporary errors.

                temporary_error = (

                    "503" in error_text

                    or
                    "UNAVAILABLE" in error_text

                    or
                    "429" in error_text

                    or
                    "RESOURCE_EXHAUSTED" in error_text

                )


                if temporary_error:

                    if attempt < max_attempts:

                        wait_seconds = (
                            10 * attempt
                        )


                        print(
                            f"Temporary Gemini issue. "
                            f"Retrying in "
                            f"{wait_seconds} seconds..."
                        )


                        time.sleep(
                            wait_seconds
                        )

                    else:

                        print(
                            "\nGemini remained unavailable "
                            "after all retry attempts."
                        )


                else:

                    print(
                        "\nThis does not appear to be "
                        "a temporary Gemini server error."
                    )

                    break


        # ----------------------------------------------------
        # SAVE SUCCESSFUL AI RECOMMENDATION
        # ----------------------------------------------------

        if ai_recommendation:

            print(
                "\nAI CAREER INSIGHT:"
            )

            print(
                "-" * 60
            )

            print(
                ai_recommendation
            )


            ai_output_path = os.path.join(
                OUTPUT_DIR,
                "ai_career_recommendation.txt"
            )


            with open(
                ai_output_path,
                "w",
                encoding="utf-8"
            ) as file:

                file.write(
                    ai_recommendation
                )


            print(
                "\nAI recommendation saved to:"
            )

            print(
                ai_output_path
            )


            # Remove old error file if it exists.

            old_error_path = os.path.join(
                OUTPUT_DIR,
                "ai_error.txt"
            )


            if os.path.exists(
                old_error_path
            ):

                try:

                    os.remove(
                        old_error_path
                    )

                except OSError:

                    pass


        else:

            print(
                "\nAI recommendation was not generated."
            )


    except Exception as error:

        print(
            "\nAI recommendation could not be generated."
        )

        print(
            "Reason:",
            error
        )


        error_output_path = os.path.join(
            OUTPUT_DIR,
            "ai_error.txt"
        )


        with open(
            error_output_path,
            "w",
            encoding="utf-8"
        ) as file:

            file.write(
                str(error)
            )


# ============================================================
# 34. FINAL PROJECT MESSAGE
# ============================================================

print_section(
    "DATA -> INSIGHTS -> DECISION -> ACTION"
)


print(
    "\nNextPath AI has converted job-market data "
    "into career-specific insights and "
    "personalized actions."
)


print(
    "\nOutput folder:"
)


print(
    os.path.abspath(
        OUTPUT_DIR
    )
)


print(
    "\nCareer-specific output files:"
)


print(
    "- target_career_skills.csv"
)

print(
    "- target_career_skills.png"
)

print(
    "- target_career_roles.csv"
)

print(
    "- target_career_experience.csv"
)

print(
    "- target_career_work_type.csv"
)

print(
    "- target_career_remote.csv"
)

print(
    "- career_recommendation.csv"
)

print(
    "- ai_career_recommendation.txt"
)


# ============================================================
# 35. FINAL PROJECT SUMMARY
# ============================================================

print_section(
    "NEXTPATH AI ANALYTICS PROJECT COMPLETED"
)


print(
    "\nDataset:"
)

print(
    "LinkedIn Job Postings"
)


print(
    "Total Job Postings Analyzed:",
    len(postings)
)


print(
    "Selected Career:",
    career_input
)


print(
    "Relevant Career Postings:",
    len(career_jobs)
)


print(
    "Top Career Role:",
    (
        career_roles.iloc[0]["job_title"]
        if len(career_roles) > 0
        else "No data"
    )
)


print(
    "\nProject Flow:"
)


print(
    "DATA -> ANALYTICS -> CAREER INSIGHTS "
    "-> AI RECOMMENDATION -> ACTION"
)


print(
    "\nProject completed successfully."
)