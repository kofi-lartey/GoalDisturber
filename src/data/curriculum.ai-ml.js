export const CURRICULUM_ID = 'ai-ml-6mo-v1'

const r = (id, type, kind, title, source, durationMin, url=null, practicalExample=null) => ({ id, type, kind, title, source, durationMin, url, practicalExample })
const q = (id, title, prompt, pass, questions=[]) => ({ id, title, prompt, pass, questions })

export const curriculum = {
  id: CURRICULUM_ID,
  title: 'AI / ML Engineer Path',
  subtitle: '7-month curriculum - Beginner to job-ready (includes responsible capstone)',
  months: [
    {
      id: 'm1', number: 1, title: 'Python and Developer Foundations',
      goal: 'Write, test and publish small Python programs that read files and call web APIs.',
      reward: { id: 'm1-reward', title: 'Buy yourself a good notebook and pen set for sketching your future projects.' },
      quiz: q('m1-quiz', 'Timed coding check (90 min, no AI)', 'Write a program that loads a CSV of student scores, calculates each average, handles a missing value and passes 3 tests.', 'It runs and all tests are green.', [
        { question: 'Which Python structure is best for grouping related student data and behavior?', options: ['A list', 'A class', 'A loop', 'A comment'], answer: 'A class' },
        { question: 'What should a program do when a CSV value is missing?', options: ['Crash immediately', 'Ignore the file silently', 'Handle it with validation or an exception path', 'Delete the whole dataset'], answer: 'Handle it with validation or an exception path' },
        { question: 'Which command installs dependencies listed for a project?', options: ['git clone requirements.txt', 'pip install -r requirements.txt', 'python requirements.txt', 'npm run requirements'], answer: 'pip install -r requirements.txt' },
        { question: 'Why are pytest tests useful before publishing code?', options: ['They make the code shorter', 'They prove expected behavior and catch regressions', 'They replace documentation', 'They remove the need for functions'], answer: 'They prove expected behavior and catch regressions' },
      ]),
      climaxTask: { id: 'm1-climax', title: 'Publish a CLI personal finance or study tracker on GitHub', deliverables: ['Classes + file storage', 'One API feature', 'Tests (pytest)', 'requirements.txt + README with setup steps', 'Public GitHub repo'] },
      weeks: [
        { id:'m1w1', number:1, title:'Python Basics', resources:[
          r('m1w1-learn','learn','video',"CS50's Introduction to Programming with Python (Harvard, David Malan) - Lectures 0-2: functions, conditionals, loops",'CS50P / Harvard',360,'https://www.youtube.com/watch?v=OvKCESUCWII','Example: watch up to the conditionals section, then pause and predict the output before running code.'),
          r('m1w1-read','read','article','The official Python Tutorial - sections 3 and 4','docs.python.org',120,'https://docs.python.org/3/tutorial/','Example: copy one for-loop sample and modify it to print only even numbers from 1-10.'),
          r('m1w1-task','task','exercise','Build a tip and bill-splitting calculator that takes user input and prints the correct amount per person for 3 test cases','Practice',120,null,'Example: bill=120, tip=10%, people=3 => each person pays 44.00.'),
        ]},
        { id:'m1w2', number:2, title:'Data Structures, Errors and Files', resources:[
          r('m1w2-learn','learn','video','CS50P Lectures 3, 4 and 6: exceptions, libraries and file I/O','CS50P / Harvard',360,'https://www.youtube.com/watch?v=OvKCESUCWII','Example: note how try/except prevents a crash when a user enters text instead of a number.'),
          r('m1w2-read','read','book','Automate the Boring Stuff with Python - chapters on dictionaries and on reading and writing files','Al Sweigart / automatetheboringstuff.com',120,'https://automatetheboringstuff.com/','Example: use a dictionary record like {"item":"food","amount":25} and append it to CSV.'),
          r('m1w2-task','task','exercise','Build an expense tracker that adds entries, saves them to a CSV file, reloads them and rejects non-numeric amounts','Practice',180,null,'Example: input amount="abc" => show "Invalid amount" and do not write to expenses.csv.'),
        ]},
        { id:'m1w3', number:3, title:'Git, GitHub and Testing', resources:[
          r('m1w3-learn','learn','video','Git Tutorial for Beginners + CS50P Lecture 5 on unit tests','Corey Schafer / CS50P',180,'https://www.youtube.com/watch?v=HVsySz-h9r4','Example: make one commit per feature, e.g. "Add CSV save" then "Add pytest for totals".'),
          r('m1w3-read','read','book','Pro Git - chapters 1 and 2','Scott Chacon / git-scm.com',120,'https://git-scm.com/book/en/v2','Example: run git status before and after staging to see how Git tracks file states.'),
          r('m1w3-task','task','exercise','Push your expense tracker to a public GitHub repo with at least 5 commits and 3 passing pytest tests','Practice',180,null,'Example test: total([10, 5, 2.5]) returns 17.5.'),
        ]},
        { id:'m1w4', number:4, title:'APIs, Objects and Virtual Environments', resources:[
          r('m1w4-learn','learn','video','Python Requests tutorial + CS50P Lecture 8 on object-oriented programming','Corey Schafer / CS50P',240,'https://www.youtube.com/watch?v=tb8gHvYlCFs','Example: call a GET endpoint and inspect response.json() keys before using them.'),
          r('m1w4-read','read','article','Python Virtual Environments: A Primer + Requests library Quickstart','Real Python / requests',120,'https://realpython.com/python-virtual-environments-a-primer/','Example: create .venv, activate it, install requests, then freeze to requirements.txt.'),
          r('m1w4-task','task','exercise','In a fresh virtual environment, write a script that fetches the Accra forecast from the Open-Meteo API and saves it as JSON','Practice',120,null,'Example output file: accra-forecast.json containing latitude, longitude, and current weather fields.'),
        ]},
      ],
    },
    {
      id: 'm2', number: 2, title: 'Data, SQL and the Math Behind AI',
      goal: 'Clean, query, visualize and explain a real dataset while understanding the core math used in machine learning.',
      reward: { id: 'm2-reward', title: 'Treat yourself to a meal at a restaurant you have wanted to try.' },
      quiz: { id: 'm2-quiz', title: 'Data analysis check (2 hours)', prompt: 'Take an unfamiliar CSV and produce a cleaned table, 3 SQL queries, 2 labeled charts and a written explanation of mean versus median for one column.', pass: 'All items run and are present.' },
      climaxTask: { id: 'm2-climax', title: 'Publish a public Kaggle notebook analyzing a Ghana/West Africa dataset', deliverables: ['Cleaning steps', '5 charts', '3 evidence-backed findings', 'Public Kaggle notebook link'] },
      weeks: [
        { id:'m2w1', number:1, title:'Pandas', resources:[
          r('m2w1-learn','learn','course',"Kaggle Learn's Pandas course",'Kaggle Learn',240,'https://www.kaggle.com/learn/pandas'),
          r('m2w1-read','read','article','"10 minutes to pandas" in the official pandas documentation','pandas.pydata.org',90,'https://pandas.pydata.org/docs/user_guide/10min.html'),
          r('m2w1-task','task','exercise','Load a Kaggle dataset, fix its missing values and duplicates, and answer 5 written questions about it in a notebook','Practice',180),
        ]},
        { id:'m2w2', number:2, title:'NumPy and Linear Algebra', resources:[
          r('m2w2-learn','learn','video','3Blue1Brown "Essence of Linear Algebra" chapters 1-4 and dot products','3Blue1Brown',120,'https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab'),
          r('m2w2-read','read','article','NumPy: the absolute basics for beginners','numpy.org',120,'https://numpy.org/doc/stable/user/absolute_beginners.html'),
          r('m2w2-task','task','exercise','Implement dot product and matrix multiplication with plain loops and confirm both match NumPy on 3 inputs','Practice',120),
        ]},
        { id:'m2w3', number:3, title:'Statistics, Probability and Gradients', resources:[
          r('m2w3-learn','learn','video','StatQuest: histograms, normal distribution, mean/variance, gradient descent + 3Blue1Brown Essence of Calculus 1-4','StatQuest / 3Blue1Brown',240,'https://www.youtube.com/@statquest'),
          r('m2w3-read','read','article','Seeing Theory - basic probability and probability distributions','Brown University',120,'https://seeing-theory.brown.edu/'),
          r('m2w3-task','task','exercise','Code gradient descent from scratch to fit a straight line and plot the loss falling over 100 steps','Practice',180),
        ]},
        { id:'m2w4', number:4, title:'SQL and Visualization', resources:[
          r('m2w4-learn','learn','course',"Kaggle Learn's Intro to SQL and Data Visualization courses",'Kaggle Learn',420,'https://www.kaggle.com/learn/intro-to-sql'),
          r('m2w4-read','read','article','SQLBolt interactive lessons 1 to 12','sqlbolt.com',120,'https://sqlbolt.com/'),
          r('m2w4-task','task','exercise','Load a dataset into SQLite, write 8 queries including 2 joins and 2 group-bys, and chart 2 of the results','Practice',180),
        ]},
      ],
    },
    {
      id: 'm3', number: 3, title: 'Machine Learning',
      goal: 'Train, evaluate and deploy a machine learning model that makes predictions through a web app.',
      reward: { id: 'm3-reward', title: 'Buy a comfortable accessory for your workspace, such as a mouse or laptop stand.' },
      quiz: { id: 'm3-quiz', title: 'Modeling check (2 hours)', prompt: 'Build a classifier on a new dataset, avoid data leakage, choose a metric and justify it in 3 sentences.', pass: 'It beats a majority-class baseline on that metric.' },
      climaxTask: { id: 'm3-climax', title: 'Publish a predictor (house price/crop yield/churn) on Streamlit Community Cloud', deliverables: ['Live Streamlit app', 'Code + evaluation results on GitHub', 'Limitations documented'] },
      weeks: [
        { id:'m3w1', number:1, title:'Regression and Classification', resources:[
          r('m3w1-learn','learn','course',"Andrew Ng's Machine Learning Specialization (DeepLearning.AI/Stanford) - Course 1",'Coursera / DeepLearning.AI',720,'https://www.coursera.org/specializations/machine-learning-introduction'),
          r('m3w1-read','read','article',"Google's Machine Learning Crash Course - linear and logistic regression modules",'Google Developers',120,'https://developers.google.com/machine-learning/crash-course'),
          r('m3w1-task','task','exercise','Train a scikit-learn logistic regression model on the Titanic dataset and record its test accuracy','Practice',120),
        ]},
        { id:'m3w2', number:2, title:'Model Evaluation', resources:[
          r('m3w2-learn','learn','course',"Kaggle Learn's Intro to Machine Learning and Intermediate Machine Learning courses",'Kaggle Learn',420,'https://www.kaggle.com/learn/intro-to-machine-learning'),
          r('m3w2-read','read','book','Hands-On Machine Learning with Scikit-Learn and PyTorch by Aurelien Geron - chapters 2 and 3',"O'Reilly / Aurelien Geron",300),
          r('m3w2-task','task','exercise','Add a pipeline and 5-fold cross-validation to your Titanic model and report precision, recall, F1 and a confusion matrix','Practice',180),
        ]},
        { id:'m3w3', number:3, title:'Trees and Ensembles', resources:[
          r('m3w3-learn','learn','video','StatQuest videos on decision trees, random forests and gradient boosting','StatQuest',180,'https://www.youtube.com/watch?v=_L39rN6gz7Y'),
          r('m3w3-read','read','article','scikit-learn User Guide section on ensemble methods','scikit-learn.org',120,'https://scikit-learn.org/stable/modules/ensemble.html'),
          r('m3w3-task','task','exercise','Compare logistic regression, random forest and gradient boosting on one dataset and submit the best to a Kaggle competition','Practice',180),
        ]},
        { id:'m3w4', number:4, title:'Serving a Model', resources:[
          r('m3w4-learn','learn','video',"freeCodeCamp's FastAPI beginner course on YouTube (routes, requests, validation)",'freeCodeCamp',240,'https://www.youtube.com/watch?v=0sOvCWFmrtA'),
          r('m3w4-read','read','article','FastAPI Tutorial (First Steps to Request Body) and Streamlit Get started docs','fastapi.tiangolo.com / streamlit.io',120,'https://fastapi.tiangolo.com/tutorial/'),
          r('m3w4-task','task','exercise','Save a trained model with joblib and create a FastAPI prediction endpoint that returns a result for a test request','Practice',180),
        ]},
      ],
    },
    {
      id: 'm4', number: 4, title: 'Deep Learning and Transformers',
      goal: 'Build neural networks in PyTorch and fine-tune a pretrained transformer.',
      reward: { id: 'm4-reward', title: 'Take a day trip, for example to Aburi Botanical Gardens.' },
      quiz: { id: 'm4-quiz', title: 'Deep learning recall check', prompt: 'Without notes, draw a transformer block, explain tokens/embeddings/attention aloud in 5 minutes, and write a PyTorch training loop from memory.', pass: 'The recording is complete and the loop runs.' },
      climaxTask: { id: 'm4-climax', title: 'Publish a fine-tuned text classifier to the Hugging Face Hub with a demo', deliverables: ['Fine-tuned model on HF Hub', 'Model card', 'Working demo on Hugging Face Spaces or Streamlit'] },
      weeks: [
        { id:'m4w1', number:1, title:'Neural Network Intuition', resources:[
          r('m4w1-learn','learn','video','3Blue1Brown "Neural Networks" playlist - first 4 videos','3Blue1Brown',90,'https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi'),
          r('m4w1-read','read','book','Neural Networks and Deep Learning - chapters 1 and 2','Michael Nielsen / neuralnetworksanddeeplearning.com',240,'http://neuralnetworksanddeeplearning.com/'),
          r('m4w1-task','task','exercise','Write a two-layer network in NumPy that solves the XOR problem with all 4 outputs correct','Practice',180),
        ]},
        { id:'m4w2', number:2, title:'PyTorch', resources:[
          r('m4w2-learn','learn','video',"Daniel Bourke's PyTorch course (learnpytorch.io) sections 00-03",'Daniel Bourke / Zero to Mastery',720,'https://www.youtube.com/watch?v=V_xro1bcAuA'),
          r('m4w2-read','read','article','Official PyTorch "Learn the Basics" tutorial','pytorch.org',120,'https://pytorch.org/tutorials/beginner/basics/intro.html'),
          r('m4w2-task','task','exercise','Train an image classifier on FashionMNIST in Google Colab to at least 85% test accuracy','Practice',180),
        ]},
        { id:'m4w3', number:3, title:'Attention and Transformers', resources:[
          r('m4w3-learn','learn','video',"Andrej Karpathy - Let's build GPT from scratch, in code, spelled out",'Andrej Karpathy',240,'https://www.youtube.com/watch?v=kCc8FmEb1nY'),
          r('m4w3-read','read','article','The Illustrated Transformer','Jay Alammar / jalammar.github.io',90,'https://jalammar.github.io/illustrated-transformer/'),
          r('m4w3-task','task','exercise',"Train Karpathy's character-level model in Colab on a public-domain text and save 3 generated samples",'Practice',180),
        ]},
        { id:'m4w4', number:4, title:'Hugging Face and Fine-Tuning', resources:[
          r('m4w4-learn','learn','course','Hugging Face LLM Course, chapters 1 to 3','Hugging Face',480,'https://huggingface.co/learn/llm-course/chapter1/1'),
          r('m4w4-read','read','article','Hugging Face Transformers documentation on fine-tuning and the Trainer','huggingface.co/docs',90,'https://huggingface.co/docs/transformers/training'),
          r('m4w4-task','task','exercise','Fine-tune DistilBERT on a 2,000-example sample of the IMDb reviews dataset and record test accuracy','Practice',180),
        ]},
      ],
    },
    {
      id: 'm5', number: 5, title: 'LLM Applications, RAG and Evaluation',
      goal: 'Build an LLM application that answers from your own documents and measure how accurate it is.',
      reward: { id: 'm5-reward', title: 'Buy a pair of headphones within your budget.' },
      quiz: { id: 'm5-quiz', title: 'RAG evaluation check', prompt: 'Take 10 new questions your system has never seen and grade retrieval and answer correctness separately.', pass: 'At least 8 correct answers and a written cause for every failure.' },
      climaxTask: { id: 'm5-climax', title: 'Publish a document assistant for a real need (e.g. university handbooks or public guides)', deliverables: ['Live demo', 'Citations in answers', 'Evaluation table', 'GitHub README'] },
      weeks: [
        { id:'m5w1', number:1, title:'LLM APIs and Prompting', resources:[
          r('m5w1-learn','learn','course','DeepLearning.AI "ChatGPT Prompt Engineering for Developers"','DeepLearning.AI',120,'https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/'),
          r('m5w1-read','read','article',"Anthropic's prompt engineering documentation + Chip Huyen's AI Engineering chapter 5","Anthropic / O'Reilly",240,'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview'),
          r('m5w1-task','task','exercise','Using an LLM API (e.g. Gemini API free tier), extract structured JSON from 10 job adverts and validate every result with Pydantic','Practice',180),
        ]},
        { id:'m5w2', number:2, title:'Embeddings and Vector Search', resources:[
          r('m5w2-learn','learn','course','DeepLearning.AI "Vector Databases: from Embeddings to Applications"','DeepLearning.AI',90,'https://www.deeplearning.ai/short-courses/vector-databases-embeddings-applications/'),
          r('m5w2-read','read','article','Sentence Transformers Quickstart and Chroma Getting Started documentation','sbert.net / trychroma.com',120,'https://docs.trychroma.com/docs/overview/getting-started'),
          r('m5w2-task','task','exercise','Embed 50 text passages, store them in Chroma and check that 8 of 10 test questions retrieve the right passage in the top 3','Practice',180),
        ]},
        { id:'m5w3', number:3, title:'Retrieval-Augmented Generation', resources:[
          r('m5w3-learn','learn','video','LangChain "RAG From Scratch" video series by Lance Martin, parts 1-9','LangChain / YouTube',120,'https://www.youtube.com/playlist?list=PLfaIDFEXuae2LXbO1_PKyVJiQ23ZztA0x'),
          r('m5w3-read','read','book',"AI Engineering by Chip Huyen - chapter 6, RAG section","O'Reilly / Chip Huyen",120),
          r('m5w3-task','task','exercise',`Build a RAG script that answers questions about 3 PDFs, cites the source page and says "I don't know" for an unrelated question`,'Practice',240),
        ]},
        { id:'m5w4', number:4, title:'Evaluating AI Systems', resources:[
          r('m5w4-learn','learn','course','DeepLearning.AI "Building and Evaluating Advanced RAG"','DeepLearning.AI',120,'https://www.deeplearning.ai/short-courses/building-evaluating-advanced-rag/'),
          r('m5w4-read','read','article',"Hamel Husain's Your AI Product Needs Evals + AI Engineering chapters 3 and 4","hamel.dev / O'Reilly",300,'https://hamel.dev/blog/posts/evals/'),
          r('m5w4-task','task','exercise','Create 30 question/answer test cases, score your RAG system, change one setting and record the before and after scores','Practice',180),
        ]},
      ],
    },
    {
      id: 'm6', number: 6, title: 'Agents, Production and Getting Hired',
      goal: 'Ship a tested, containerized AI agent and present your portfolio to employers.',
      reward: { id: 'm6-reward', title: 'Host a celebration with friends or family and show them your capstone live.' },
      quiz: { id: 'm6-quiz', title: 'Mock interview (60 min)', prompt: 'Hold a 60-minute mock interview covering Python, model evaluation, RAG, agents and one system design question.', pass: 'Score at least 7 out of 10 on an agreed scorecard.' },
      climaxTask: { id: 'm6-climax', title: 'Deploy a capstone AI agent that solves a real local problem', deliverables: ['Retrieval + tools', 'Evaluations', 'Dockerized', 'Public demo', '3-minute video', 'Written case study'] },
      weeks: [
        { id:'m6w1', number:1, title:'Agents and Tool Use', resources:[
          r('m6w1-learn','learn','course','Hugging Face AI Agents Course, Units 1 and 2','Hugging Face',480,'https://huggingface.co/learn/agents-course/unit0/introduction'),
          r('m6w1-read','read','article',"Anthropic - Building Effective Agents",'Anthropic',60,'https://www.anthropic.com/research/building-effective-agents'),
          r('m6w1-task','task','exercise','Write an agent in plain Python with 2 tools, a step limit and logs, and confirm it picks the right tool in 8 of 10 tests','Practice',240),
        ]},
        { id:'m6w2', number:2, title:'Model Context Protocol', resources:[
          r('m6w2-learn','learn','course','DeepLearning.AI "MCP: Build Rich-Context AI Apps with Anthropic"','DeepLearning.AI',120,'https://www.deeplearning.ai/short-courses/mcp-build-rich-context-ai-apps-with-anthropic/'),
          r('m6w2-read','read','article','MCP server-building quickstart','modelcontextprotocol.io',90,'https://modelcontextprotocol.io/quickstart/server'),
          r('m6w2-task','task','exercise','Build an MCP server with one useful tool and call it successfully from an MCP client or the MCP Inspector','Practice',180),
        ]},
        { id:'m6w3', number:3, title:'Docker and Production', resources:[
          r('m6w3-learn','learn','video',"TechWorld with Nana's Docker Tutorial for Beginners",'TechWorld with Nana',180,'https://www.youtube.com/watch?v=pg19Z8LL06w'),
          r('m6w3-read','read','article','Docker "Get started" guide + AI Engineering chapter 10',"docker.com / O'Reilly",240,'https://docs.docker.com/get-started/'),
          r('m6w3-task','task','exercise','Containerize your agent behind FastAPI with API keys in env vars, request logging and a successful local run','Practice',240),
        ]},
        { id:'m6w4', number:4, title:'Portfolio and Applications', resources:[
          r('m6w4-learn','learn','video',"CS50's Introduction to AI with Python - Lecture 0 on search",'CS50 / Harvard',120,'https://www.youtube.com/watch?v=WbzNRTTrX0g'),
          r('m6w4-read','read','article',"Resume guide in Yangshun Tay's Tech Interview Handbook",'techinterviewhandbook.org',60,'https://www.techinterviewhandbook.org/resume/'),
          r('m6w4-task','task','exercise','Update your CV and LinkedIn with your 3 best projects and send 10 tailored applications for junior AI/ML/Python/internship roles','Practice',240),
        ]},
      ],
    },
    {
      id: 'm7', number: 7, title: 'Responsible AI Capstone for a Local Problem',
      goal: 'Design, evaluate, and deploy a responsible AI solution for a real local problem, with measurable impact and clear documentation.',
      reward: { id: 'm7-reward', title: 'Present your capstone to a mentor/community and celebrate with a meaningful personal treat.' },
      quiz: { id: 'm7-quiz', title: 'Capstone readiness review (60 min)', prompt: 'Explain your problem statement, users, data sources, model choice, evaluation metric, risks, and mitigation plan for your capstone.', pass: 'You can defend each decision with evidence and name at least 3 risks with concrete mitigations.' },
      climaxTask: { id: 'm7-climax', title: 'Ship a responsible AI capstone that solves a real local problem', deliverables: ['Clear problem statement and target users (Ghana/West Africa or your local community)', 'Working demo (web app/API/agent) with source code', 'Evaluation report (metric, test set, baseline vs final)', 'Responsible AI checklist: data privacy, bias check, limitations, human fallback', 'Public README + 2-minute demo video'] },
      weeks: [
        { id:'m7w1', number:1, title:'Problem Discovery & Scope', resources:[
          r('m7w1-learn','learn','video','Google "AI Product Management" concepts - problem framing (selected lectures)','Google / YouTube',120,'https://www.youtube.com/watch?v=bzZK6_1Y5bE'),
          r('m7w1-read','read','article','PAI (People + AI Guidebook) - defining the user need and success metrics','Google PAIR',90,'https://pair.withgoogle.com/guidebook/'),
          r('m7w1-task','task','exercise','Write a 1-page capstone brief: problem, users, success metric, data needed, and why AI is appropriate (include a non-AI baseline).','Practice',120),
        ]},
        { id:'m7w2', number:2, title:'Data, Baseline & Responsible Design', resources:[
          r('m7w2-learn','learn','course','Google Responsible AI practices (overview modules)','Google',120,'https://ai.google/responsibility/responsible-ai-practices/'),
          r('m7w2-read','read','article','Datasheets for Datasets (concept) and data privacy basics for apps','arXiv / OWASP',90,'https://arxiv.org/abs/1803.09010'),
          r('m7w2-task','task','exercise','Collect/prepare a small dataset or document set, document its source/limits, and build a simple baseline (rule-based or simple ML) to measure against.','Practice',180),
        ]},
        { id:'m7w3', number:3, title:'Build, Evaluate & Iterate', resources:[
          r('m7w3-learn','learn','video','Full Stack LLM/AI app demo: evaluation-driven iteration (practical walkthrough)','YouTube / practical AI engineering',120,'https://www.youtube.com/watch?v=QdDoFfkVkcw'),
          r('m7w3-read','read','article','Anthropic - evaluations and building effective applications (review)','Anthropic docs',60,'https://docs.anthropic.com/en/docs/build-with-claude/develop-tests'),
          r('m7w3-task','task','exercise','Implement the AI solution, run evaluation against your baseline on at least 20 test cases, and fix the top 3 failure modes.','Practice',240),
        ]},
        { id:'m7w4', number:4, title:'Deploy, Document & Handover', resources:[
          r('m7w4-learn','learn','video','How to write a great project README and demo (portfolio-focused)','YouTube',60,'https://www.youtube.com/watch?v=E6NO0rgFub4'),
          r('m7w4-read','read','article','Model Cards for Model Reporting (concept) - document limits and intended use','arXiv',60,'https://arxiv.org/abs/1810.03993'),
          r('m7w4-task','task','exercise','Deploy the demo, write the README/model card-style limitations, record a 2-minute walkthrough video, and share with one mentor/user for feedback.','Practice',180),
        ]},
      ],
    },
  ],
}

export const photoshopCurriculum = {
  id: 'photoshop-3mo-v1',
    title: 'Graphic Design with Adobe Photoshop',
    subtitle: '3-month curriculum - Beginner to confident designer',
    months: [
      {
        id: 'ps1', number: 1, title: 'Photoshop Foundations & Interface',
        goal: 'Navigate Photoshop confidently and create clean compositions using layers, selections, and basic tools.',
        reward: { id: 'ps1-reward', title: 'Buy a new font pack or brush set for your design toolkit.' },
        quiz: { id: 'ps1-quiz', title: 'Tools & layers check (45 min)', prompt: 'Recreate a simple poster layout using layers, text, shapes, and one image mask without following a tutorial.', pass: 'Layers are named, layout is aligned, and the exported PNG matches the brief.' },
        climaxTask: { id: 'ps1-climax', title: 'Design and export a social media poster', deliverables: ['1080x1350 poster PSD with organized layers', 'Use of text, shapes, and at least one image', 'Exported PNG/JPG', 'Short note on fonts/colors used'] },
        weeks: [
          { id:'ps1w1', number:1, title:'Workspace & Core Tools', resources:[
            r('ps1w1-learn','learn','video','Adobe Photoshop for Beginners - Full Course (Envato Tuts+ / freeCodeCamp)','freeCodeCamp / Envato Tuts+',120,'https://www.youtube.com/watch?v=IyR_uYsRdPs'),
            r('ps1w1-read','read','article','Photoshop Get Started - workspace and tools overview','Adobe Help Center',30,'https://helpx.adobe.com/photoshop/get-started.html'),
            r('ps1w1-task','task','exercise','Set up your workspace, create a canvas, and practice move, crop, brush, eraser, and zoom tools on 3 images (save as PSD).','Practice',60),
          ]},
          { id:'ps1w2', number:2, title:'Layers & Selections', resources:[
            r('ps1w2-learn','learn','video','Photoshop Layers for Beginners (PiXimperfect)','PiXimperfect',45,'https://www.youtube.com/watch?v=3gxcIn8L__w'),
            r('ps1w2-read','read','article','Layers basics and selecting in Photoshop','Adobe Help Center',30,'https://helpx.adobe.com/photoshop/using/layer-basics.html'),
            r('ps1w2-task','task','exercise','Build a 5-layer composition: background, photo, shape, text, and adjustment; name every layer and group them.','Practice',75),
          ]},
          { id:'ps1w3', number:3, title:'Color, Text & Shapes', resources:[
            r('ps1w3-learn','learn','video','Typography and Text Tool in Photoshop (PiXimperfect)','PiXimperfect',35,'https://www.youtube.com/watch?v=9Yz-3unV4U0'),
            r('ps1w3-read','read','article','Work with color and swatches in Photoshop','Adobe Help Center',25,'https://helpx.adobe.com/photoshop/using/choosing-colors.html'),
            r('ps1w3-task','task','exercise','Create a simple quote graphic using 2 fonts, a defined color palette (3 colors), and shape elements.','Practice',75),
          ]},
          { id:'ps1w4', number:4, title:'Masks & Export', resources:[
            r('ps1w4-learn','learn','video','Layer Masks Explained (PiXimperfect)','PiXimperfect',30,'https://www.youtube.com/watch?v=Ea001ovUSkE'),
            r('ps1w4-read','read','article','Mask layers and export artboards/assets','Adobe Help Center',25,'https://helpx.adobe.com/photoshop/using/masking-layers.html'),
            r('ps1w4-task','task','exercise','Use a layer mask to blend two images non-destructively and export web-ready PNG and JPG versions.','Practice',60),
          ]},
        ],
      },
      {
        id: 'ps2', number: 2, title: 'Photo Editing & Retouching',
        goal: 'Edit and retouch photos using adjustments, healing tools, and non-destructive workflows.',
        reward: { id: 'ps2-reward', title: 'Take a creative break and visit a place that inspires you visually.' },
        quiz: { id: 'ps2-quiz', title: 'Retouching check (60 min)', prompt: 'Retouch a portrait/photo: fix exposure, remove a distracting object, and apply natural color correction.', pass: 'Edits are non-destructive (adjustment layers/masks) and the result looks natural.' },
        climaxTask: { id: 'ps2-climax', title: 'Deliver a before/after photo retouch pack', deliverables: ['3 edited photos (portrait, product, landscape)', 'Before/after comparison export for each', 'Organized PSDs with non-destructive adjustments', '1-paragraph edit notes per photo'] },
        weeks: [
          { id:'ps2w1', number:1, title:'Adjustment Layers & Color', resources:[
            r('ps2w1-learn','learn','video','Adjustment Layers in Photoshop (PiXimperfect)','PiXimperfect',30,'https://www.youtube.com/watch?v=Y2k1jJk2QWQ'),
            r('ps2w1-read','read','article','Adjustment and fill layers','Adobe Help Center',25,'https://helpx.adobe.com/photoshop/using/adjustment-and-fill-layers.html'),
            r('ps2w1-task','task','exercise','Color-correct 2 photos using Levels/Curves and Hue/Saturation adjustment layers only.','Practice',75),
          ]},
          { id:'ps2w2', number:2, title:'Retouching Tools', resources:[
            r('ps2w2-learn','learn','video','Healing Brush, Clone Stamp & Patch Tool (PiXimperfect)','PiXimperfect',25,'https://www.youtube.com/watch?v=6F5XbY5Q9lM'),
            r('ps2w2-read','read','article','Retouch and repair photos','Adobe Help Center',25,'https://helpx.adobe.com/photoshop/using/retouching-repairing-images.html'),
            r('ps2w2-task','task','exercise','Remove 3 distractions from a photo using healing/clone tools on a separate layer.','Practice',60),
          ]},
          { id:'ps2w3', number:3, title:'Portrait & Product Polish', resources:[
            r('ps2w3-learn','learn','video','Professional Portrait Retouching (PiXimperfect)','PiXimperfect',40,'https://www.youtube.com/watch?v=0cP0J5lL1kE'),
            r('ps2w3-read','read','article','Dodge and burn / frequency separation overview (practical guide)','Adobe Help Center',25,'https://helpx.adobe.com/photoshop/using/dodge-burn-image-areas.html'),
            r('ps2w3-task','task','exercise','Retouch one portrait with subtle skin cleanup and dodge/burn; keep texture natural.','Practice',90),
          ]},
          { id:'ps2w4', number:4, title:'Filters, Camera Raw & Workflow', resources:[
            r('ps2w4-learn','learn','video','Camera Raw Filter in Photoshop (PiXimperfect)','PiXimperfect',25,'https://www.youtube.com/watch?v=5Z6YQv7m8nQ'),
            r('ps2w4-read','read','article','Camera Raw filter and non-destructive editing','Adobe Help Center',20,'https://helpx.adobe.com/photoshop/using/camera-raw.html'),
            r('ps2w4-task','task','exercise','Create a reusable edit workflow: RAW filter + 3 adjustment layers, then apply to a second photo.','Practice',60),
          ]},
        ],
      },
      {
        id: 'ps3', number: 3, title: 'Branding, Layout & Portfolio Projects',
        goal: 'Produce real-world design assets and assemble a small portfolio of Photoshop projects.',
        reward: { id: 'ps3-reward', title: 'Print your best design or share your portfolio and celebrate the win.' },
        quiz: { id: 'ps3-quiz', title: 'Design brief check (75 min)', prompt: 'Create a simple brand social post from a written brief with correct size, hierarchy, and readable typography.', pass: 'Brief requirements met, text hierarchy is clear, and export is sharp and correctly sized.' },
        climaxTask: { id: 'ps3-climax', title: 'Build a mini graphic design portfolio (3 real assets)', deliverables: ['1 social media campaign post set (3 sizes)', '1 flyer/poster for a real or mock event', '1 basic brand kit (logo wordmark, colors, fonts)', 'Exported assets + source PSDs + Behance/Drive portfolio link'] },
        weeks: [
          { id:'ps3w1', number:1, title:'Layout & Visual Hierarchy', resources:[
            r('ps3w1-learn','learn','video','Layout and Composition for Designers (beginner)','The Futur / design fundamentals',45,'https://www.youtube.com/watch?v=a5KYlHNKQB8'),
            r('ps3w1-read','read','article','Design basics: contrast, alignment, repetition, proximity','Canva Design School',20,'https://www.canva.com/learn/design-elements-principles/'),
            r('ps3w1-task','task','exercise','Design one event flyer focusing on hierarchy (headline, details, CTA) in A4 and Instagram size.','Practice',90),
          ]},
          { id:'ps3w2', number:2, title:'Social Media & Marketing Assets', resources:[
            r('ps3w2-learn','learn','video','Social Media Post Design in Photoshop (step-by-step)','Adobe Photoshop tutorials',40,'https://www.youtube.com/watch?v=Q8W0C2Z2k1k'),
            r('ps3w2-read','read','article','Social media image sizes and export guidelines','Adobe Express / guide',20,'https://www.adobe.com/express/discover/sizes'),
            r('ps3w2-task','task','exercise','Create a 3-post promo set for a brand with consistent colors, fonts, and layout.','Practice',120),
          ]},
          { id:'ps3w3', number:3, title:'Branding Basics', resources:[
            r('ps3w3-learn','learn','video','Brand Identity basics for beginners','The Futur',35,'https://www.youtube.com/watch?v=lr8B8lH7a0U'),
            r('ps3w3-read','read','article','Brand kit essentials (logo, color, typography)','Adobe',20,'https://www.adobe.com/creativecloud/business/teams/resources/how-to/brand-guide.html'),
            r('ps3w3-task','task','exercise','Create a simple brand sheet: wordmark, 3-color palette, 2 fonts, and usage example.','Practice',90),
          ]},
          { id:'ps3w4', number:4, title:'Portfolio & Handover', resources:[
            r('ps3w4-learn','learn','video','How to present design work in a portfolio','The Futur',30,'https://www.youtube.com/watch?v=0JtYf0bD6xQ'),
            r('ps3w4-read','read','article','How to make a design portfolio','Adobe',20,'https://www.adobe.com/creativecloud/design/discover/design-portfolio.html'),
            r('ps3w4-task','task','exercise','Package your best 3 projects with mockups, captions, and a shareable portfolio link.','Practice',120),
          ]},
        ],
      },
    ],
}

export const curricula = [curriculum, photoshopCurriculum]

export function getMonth(monthId) {
  return curriculum.months.find((m) => m.id === monthId) || curriculum.months[0]
}
