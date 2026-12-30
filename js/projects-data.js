/* ============================================================================
   PROJECTHUB - Local Projects Data (Starting Reference Catalog)
   ============================================================================
   Includes 3 existing showcase projects + 17 reference projects curated from
   https://github.com/shubh593?tab=repositories across Web Development, AI,
   Machine Learning, Python, Data Science, and Deep Learning.
   To store them in Supabase with real UUIDs, run `supabase/seed-projects.sql`.
   ============================================================================ */

const projects = [
  // ==========================================================================
  // WEB APPLICATION DEVELOPMENT
  // ==========================================================================
  {
    id: "web-lunaguard-ai",
    title: "LunaGuard_AI",
    category: "Web Application Development",
    image_url: "assets/images/lunaguard-ai.png",
    description:
      "An AI-powered web application focused on intelligent lunar/space monitoring, surface analysis, and real-time insight generation.",
    full_description:
      "LunaGuard_AI is a modern web application that combines artificial intelligence with an interactive dashboard to analyze lunar surface imagery, highlight anomalies, and deliver actionable insights for academic research and space-tech demonstrations.",
    introduction:
      "Space exploration and lunar observation generate massive visual datasets that are difficult to inspect manually. LunaGuard_AI uses web-based AI tools to streamline monitoring and analysis through an accessible browser interface.",
    problem_statement:
      "Manual analysis of lunar imagery and surface hazards is time-consuming, error-prone, and lacks real-time visualization for students and researchers.",
    objectives:
      "Build an intuitive web interface for intelligent lunar/surface monitoring, provide interactive visual insights, and demonstrate end-to-end AI web deployment.",
    technology: "HTML5, CSS3, JavaScript, TypeScript, Supabase, AI/ML, Vercel",
    difficulty_level: "Advanced",
    project_type: "Major Project",
    price: 0,
    screenshots: ["assets/images/lunaguard-ai.png"],
    demo_video_url: "",
    demo_url: "https://luna-guard-ai-project.vercel.app/",
    features: [
      "AI-assisted lunar surface monitoring and insight display",
      "Interactive, responsive web dashboard",
      "Fast cloud deployment with live demo preview",
      "Clean, student-friendly interface for demonstrations"
    ]
  },
  {
    id: "web-ecosort-ai",
    title: "EcoSort AI",
    category: "Web Application Development",
    image_url: "assets/images/ecosort-ai.jpg",
    description:
      "An intelligent web application that helps users classify and sort waste into recyclable, organic, and general categories using AI.",
    full_description:
      "EcoSort AI is a sustainability-focused web application designed to promote smart waste segregation. It enables users to quickly identify waste categories and learn proper disposal methods through a clean, modern web experience.",
    introduction:
      "Improper waste segregation is a major barrier to effective recycling and environmental sustainability. EcoSort AI brings AI-assisted waste classification directly to the browser to make eco-friendly habits simple and accessible.",
    problem_statement:
      "Many people are unsure which bin different waste items belong in, leading to contaminated recycling streams and increased landfill waste.",
    objectives:
      "Provide quick, accurate waste sorting guidance, encourage responsible recycling practices, and demonstrate an impactful AI-for-good web project.",
    technology: "HTML5, CSS3, JavaScript, TypeScript, Supabase, AI/ML, Vercel",
    difficulty_level: "Intermediate",
    project_type: "Major Project",
    price: 0,
    screenshots: ["assets/images/ecosort-ai.jpg"],
    demo_video_url: "",
    demo_url: "https://hack-fp5xf9lfl-sayali21.vercel.app/",
    features: [
      "Smart AI-guided waste classification and sorting",
      "Clear disposal and recycling recommendations",
      "Responsive eco-themed web interface",
      "Live web deployment ready for instant testing"
    ]
  },
  {
    id: "web-qr-generator",
    title: "QRGenerator",
    category: "Web Application Development",
    image_url: "assets/images/qr-generator.png",
    description:
      "A fast and lightweight web application that generates instant, downloadable QR codes from URLs, text, and contact details.",
    full_description:
      "QRGenerator is a practical utility web application that lets users create custom QR codes in seconds directly in the browser. It is ideal as a clean beginner-to-intermediate web development academic project.",
    introduction:
      "QR codes are widely used for sharing links, payments, contact info, and event details quickly. QRGenerator demonstrates dynamic client-side rendering and instant file export in a clean web UI.",
    problem_statement:
      "Users often rely on ad-heavy or slow third-party tools just to generate a simple QR code for links or text.",
    objectives:
      "Offer an instant, ad-free QR code generator with real-time preview, easy download support, and a responsive layout across mobile and desktop devices.",
    technology: "HTML5, CSS3, JavaScript",
    difficulty_level: "Beginner",
    project_type: "Mini Project",
    price: 0,
    screenshots: ["assets/images/qr-generator.png"],
    demo_video_url: "",
    demo_url: "",
    features: [
      "Instant QR code generation for text and URLs",
      "One-click image download",
      "Clean, responsive, mobile-friendly interface",
      "Lightweight with zero heavy frameworks"
    ]
  },
  {
    id: "web-waste-management-platform",
    title: "EcoCollect (Waste Management Platform)",
    category: "Web Application Development",
    image_url: "assets/images/ecocollect.jpg",
    description:
      "A smart municipal waste & logistics platform built with TypeScript for digital pickup booking, classification, token tracking, and live fleet oversight.",
    full_description:
      "EcoCollect is a modern waste management platform designed to replace manual collection scheduling with digital pickup booking, smart waste classification, instant token tracking, live fleet logistics, and zero-waste transparency reports.",
    introduction:
      "Digital waste management systems help communities coordinate pickup schedules, reduce landfill overflow, and encourage recycling participation.",
    problem_statement:
      "Traditional manual waste reporting lacks transparency, relies on manual scheduling, and delays pickup coordination for households and municipal teams.",
    objectives:
      "Build a structured web platform with clean TypeScript architecture for managing waste workflows, live fleet routes, and improving community sustainability.",
    technology: "TypeScript, HTML5, CSS3, JavaScript, Vercel",
    difficulty_level: "Intermediate",
    project_type: "Major Project",
    price: 0,
    screenshots: ["assets/images/ecocollect.jpg"],
    demo_video_url: "",
    demo_url: "https://ecocollect-roan.vercel.app/",
    features: [
      "Digital pickup booking and smart waste classification",
      "Instant token tracking and rewards workflow",
      "Live fleet logistics & municipal dispatch dashboard",
      "Zero-waste transparency reports & analytics"
    ]
  },

  // ==========================================================================
  // ARTIFICIAL INTELLIGENCE
  // ==========================================================================
  {
    id: "ai-agent-adk",
    title: "AI Agent ADK",
    category: "Artificial Intelligence",
    image_url: "assets/images/ai-agent-adk.svg",
    description:
      "An agentic AI starter project demonstrating autonomous tool-using AI agents built in Python with ADK.",
    full_description:
      "AI Agent ADK is a starting reference for building goal-driven AI agents capable of reasoning over tasks, calling structured tools, and automating multi-step workflows.",
    introduction:
      "Agentic AI extends traditional LLM chat interfaces by enabling models to plan, invoke tools, and execute multi-step actions.",
    problem_statement:
      "Static single-turn chatbots cannot handle complex workflows that require sequential reasoning or external tool calls.",
    objectives:
      "Demonstrate a clean Python foundation for designing, running, and extending AI agents using ADK.",
    technology: "Python, AI Agents, ADK, LLMs",
    difficulty_level: "Advanced",
    project_type: "Major Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/AI-Agent-ADK",
    features: [
      "Modular Python agent architecture",
      "Starter template for tool-calling workflows",
      "Adaptable for research and capstone demos",
      "Open GitHub repository reference"
    ]
  },
  {
    id: "ai-medical-chatbot",
    title: "Medical Chatbot",
    category: "Artificial Intelligence",
    image_url: "assets/images/medical-chatbot.svg",
    description:
      "An AI-powered medical Q&A chatbot notebook built to assist users with structured health-related queries and information retrieval.",
    full_description:
      "Medical Chatbot is an educational AI project exploring conversational healthcare assistants using Python and Jupyter Notebook for rapid prototyping and demonstration.",
    introduction:
      "Conversational AI helps users quickly navigate general health information before consulting a qualified medical professional.",
    problem_statement:
      "Searching through lengthy medical documents or websites is slow and overwhelming for everyday users.",
    objectives:
      "Prototype an interactive Q&A chatbot pipeline in Python that processes user queries and returns relevant educational responses.",
    technology: "Python, Jupyter Notebook, NLP, AI",
    difficulty_level: "Intermediate",
    project_type: "Major Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/medical-chat-bot",
    features: [
      "Notebook-based conversational AI workflow",
      "Medical query handling and response pipeline",
      "Clear educational prototype for demos",
      "Open GitHub repository reference"
    ]
  },
  {
    id: "ai-tic-tac-toe-minimax",
    title: "Tic-Tac-Toe AI (Minimax Algorithm)",
    category: "Artificial Intelligence",
    image_url: "assets/images/tic-tac-toe-ai.svg",
    description:
      "An unbeatable game-playing AI agent implementing the classic Minimax search algorithm in Python.",
    full_description:
      "Tic-Tac-Toe AI demonstrates adversarial search and optimal decision-making using the Minimax algorithm, making it an ideal foundational AI mini project.",
    introduction:
      "Game-playing algorithms like Minimax are core concepts in university Artificial Intelligence curricula.",
    problem_statement:
      "Rule-based or random opponents fail to demonstrate optimal lookahead decision-making in turn-based games.",
    objectives:
      "Implement a clean Python AI opponent that evaluates all possible game states to select the optimal move.",
    technology: "Python, Minimax Algorithm, Search AI",
    difficulty_level: "Beginner",
    project_type: "Mini Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/Tic-Tac-Toe-AI-using-Minimax-Algorithm",
    features: [
      "Full Minimax adversarial search logic",
      "Optimal move selection on every turn",
      "Beginner-friendly readable Python code",
      "Great for AI viva and lab demonstrations"
    ]
  },

  // ==========================================================================
  // MACHINE LEARNING
  // ==========================================================================
  {
    id: "ml-credit-card-fraud-detection",
    title: "Credit Card Fraud Detection",
    category: "Machine Learning",
    image_url: "assets/images/credit-card-fraud.svg",
    description:
      "A Scikit-learn machine learning project for detecting fraudulent credit card transactions from imbalanced tabular data.",
    full_description:
      "Credit Card Fraud Detection walks through data preprocessing, feature scaling, model training, and evaluation on financial transaction data using Scikit-learn.",
    introduction:
      "Detecting rare fraudulent transactions in real-time is a high-impact classification problem in fintech and banking.",
    problem_statement:
      "Fraudulent transactions represent a tiny fraction of total activity, making naive classifiers ineffective without careful evaluation.",
    objectives:
      "Train and evaluate supervised ML models in Python to accurately distinguish legitimate vs. fraudulent transactions.",
    technology: "Python, Scikit-learn, Pandas, NumPy, Jupyter Notebook",
    difficulty_level: "Intermediate",
    project_type: "Major Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/Credit-Card-Fraud-Detection-using-Scikit-learn",
    features: [
      "End-to-end Scikit-learn classification pipeline",
      "Handling imbalanced transaction datasets",
      "Model evaluation metrics and analysis",
      "Reproducible Jupyter Notebook reference"
    ]
  },
  {
    id: "ml-movie-recommendation-system",
    title: "Movie Recommendation System",
    category: "Machine Learning",
    image_url: "assets/images/movie-recommendation.svg",
    description:
      "A content-based movie recommendation engine built using cosine similarity in Python and Jupyter Notebook.",
    full_description:
      "Movie Recommendation System computes similarity vectors across movie metadata to suggest relevant titles based on a user's selected movie.",
    introduction:
      "Recommendation engines power modern streaming and e-commerce platforms by personalizing discovery.",
    problem_statement:
      "With thousands of available films, users need automated ways to discover movies similar to their preferences.",
    objectives:
      "Implement text vectorization and cosine similarity in Python to produce ranked movie recommendations.",
    technology: "Python, Cosine Similarity, Pandas, Scikit-learn, Jupyter Notebook",
    difficulty_level: "Intermediate",
    project_type: "Mini Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/Movie-Recommendation-System-using-cosine-similarity",
    features: [
      "Content-based filtering with cosine similarity",
      "Metadata preprocessing and vectorization",
      "Top-N similar movie lookup",
      "Clean Jupyter Notebook implementation"
    ]
  },
  {
    id: "ml-diabetes-prediction",
    title: "Diabetes Prediction (Logistic Regression)",
    category: "Machine Learning",
    image_url: "assets/images/diabetes-prediction.jpg",
    description:
      "A healthcare classification project predicting diabetes likelihood using Logistic Regression in Python.",
    full_description:
      "Predict Diabetes using Logistic Regression demonstrates a classic binary classification workflow from exploratory data analysis to model scoring on clinical features.",
    introduction:
      "Predictive healthcare models help illustrate how statistical machine learning supports early risk screening.",
    problem_statement:
      "Manual assessment across multiple clinical indicators can be slow and inconsistent without structured risk scoring.",
    objectives:
      "Build and evaluate an interpretable Logistic Regression model for binary diabetes classification.",
    technology: "Python, Logistic Regression, Scikit-learn, Pandas, Jupyter Notebook",
    difficulty_level: "Beginner",
    project_type: "Mini Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/Predict-Diabetes-using-logistic-regression",
    features: [
      "Binary classification with Logistic Regression",
      "Data cleaning and train/test split workflow",
      "Accuracy and evaluation reporting",
      "Beginner-friendly healthcare ML reference"
    ]
  },

  // ==========================================================================
  // PYTHON DEVELOPMENT
  // ==========================================================================
  {
    id: "py-voice-personal-assistant",
    title: "Python Voice Personal Assistant",
    category: "Python Development",
    image_url: "assets/images/python-voice-assistant.jpg",
    description:
      "A desktop personal assistant built with Python speech recognition and text-to-speech libraries.",
    full_description:
      "Simple Personal Assistant uses Python speech libraries to listen to voice commands, respond verbally, and automate everyday desktop tasks.",
    introduction:
      "Voice-controlled assistants provide an engaging way to learn Python audio processing, automation, and event-driven scripting.",
    problem_statement:
      "Performing repetitive computer tasks manually slows down basic productivity workflows.",
    objectives:
      "Create a lightweight Python voice assistant capable of recognizing spoken commands and giving audio feedback.",
    technology: "Python, SpeechRecognition, Text-to-Speech, Automation",
    difficulty_level: "Beginner",
    project_type: "Mini Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/Simple-Personal-Assistant-using-Python-speech-libraries",
    features: [
      "Speech-to-text command listening",
      "Text-to-speech voice responses",
      "Extensible command handling functions",
      "Easy local Python setup"
    ]
  },
  {
    id: "py-safety-monitor",
    title: "Safety Monitor",
    category: "Python Development",
    image_url: "assets/images/safety-monitor.jpg",
    description:
      "A Python-based safety monitoring application reference designed for automated alerts and real-time oversight.",
    full_description:
      "Safety Monitor is a Python project structured around continuous monitoring logic and automated safety alerting for academic software demonstrations.",
    introduction:
      "Automated monitoring tools reduce response time and improve reliability across personal and workplace safety scenarios.",
    problem_statement:
      "Manual supervision is error-prone and cannot maintain consistent 24/7 awareness.",
    objectives:
      "Implement a modular Python monitoring script that can be extended with cameras, dashboards, or notification APIs.",
    technology: "Python, Monitoring, Automation",
    difficulty_level: "Intermediate",
    project_type: "Mini Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/safety-monitor",
    features: [
      "Clean Python monitoring architecture",
      "Extensible alert & logging structure",
      "Ideal base for computer vision & alert extensions",
      "Open GitHub repository reference"
    ]
  },
  {
    id: "py-fake-product-review-detection",
    title: "Fake Product Review Detection (NLP)",
    category: "Python Development",
    image_url: "assets/images/fake-review-detection.jpg",
    description:
      "A Python NLP project that detects potentially fake or spam e-commerce product reviews using text analysis.",
    full_description:
      "Fake Product Review Detection applies natural language processing techniques in Python to clean review text, extract linguistic features, and classify authenticity.",
    introduction:
      "Online shoppers rely heavily on user reviews, making spam and fake review detection a valuable applied NLP task.",
    problem_statement:
      "Deceptive reviews mislead buyers and distort product ratings on e-commerce platforms.",
    objectives:
      "Build an NLP classification pipeline in Python to identify suspicious product reviews from raw text.",
    technology: "Python, NLP, Text Classification, Scikit-learn",
    difficulty_level: "Intermediate",
    project_type: "Major Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/Fake-Product-Review-Detection-using-NLP",
    features: [
      "Text preprocessing and feature extraction",
      "Automated fake vs. genuine review detection",
      "Clean Python NLP reference pipeline",
      "Suitable for academic capstone projects"
    ]
  },

  // ==========================================================================
  // DATA SCIENCE
  // ==========================================================================
  {
    id: "ds-geopolitical-news-market-impact",
    title: "Geopolitical News & Market Shock Analysis",
    category: "Data Science",
    image_url: "assets/images/geopolitical-market-shock.jpg",
    description:
      "Quantifying how breaking news and geopolitical shocks drive market volatility, abnormal returns, and asset reactions using NLP and financial event studies.",
    full_description:
      "An analytical Data Science project combining NLP sentiment/event signals with financial time-series event studies to measure how major geopolitical breaking news impacts market volatility and abnormal returns.",
    introduction:
      "Financial markets react rapidly to breaking geopolitical events. Combining NLP with quantitative event studies reveals measurable asset-level reactions.",
    problem_statement:
      "Understanding the magnitude and timing of market volatility after geopolitical shocks is difficult without systematic event-study modeling.",
    objectives:
      "Process breaking news data with NLP, align events with market returns, and quantify abnormal volatility and asset reactions.",
    technology: "Python, NLP, Financial Event Studies, Pandas, Data Analysis",
    difficulty_level: "Advanced",
    project_type: "Major Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/Breaking-News-Geopolitical-Shock-Impact-on-Market",
    features: [
      "NLP analysis of breaking geopolitical news",
      "Event-study framework for abnormal returns",
      "Market volatility quantification",
      "Strong quantitative Data Science portfolio project"
    ]
  },
  {
    id: "ds-stock-price-prediction",
    title: "Stock Price Prediction",
    category: "Data Science",
    image_url: "assets/images/stock-price-prediction.svg",
    description:
      "A time-series data science notebook exploring historical stock market data analysis and price trend prediction.",
    full_description:
      "Stock Price Prediction uses historical OHLC market data to perform exploratory data analysis, visualize trends, and train forecasting models in Python.",
    introduction:
      "Financial time-series forecasting is one of the most popular applied Data Science projects for students learning data visualization and predictive modeling.",
    problem_statement:
      "Raw historical price series are noisy and require feature engineering and visualization to interpret trends.",
    objectives:
      "Analyze historical stock data, engineer relevant indicators, and evaluate trend prediction accuracy.",
    technology: "Python, Pandas, NumPy, Matplotlib, Time Series, Jupyter Notebook",
    difficulty_level: "Intermediate",
    project_type: "Major Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/Stock-Price-Prediction-using-historical-data-",
    features: [
      "Historical market data exploration",
      "Time-series visualization and trend charts",
      "Forecasting model training and evaluation",
      "Jupyter Notebook reference workflow"
    ]
  },
  {
    id: "ds-weather-forecasting",
    title: "Weather Forecasting (Historical Data)",
    category: "Data Science",
    image_url: "assets/images/weather-forecasting.jpg",
    description:
      "A data science project analyzing historical weather records to visualize seasonal patterns and forecast conditions.",
    full_description:
      "Weather Forecasting demonstrates cleaning meteorological datasets, visualizing temperature and rainfall patterns, and building predictive forecasting models in Jupyter Notebook.",
    introduction:
      "Weather datasets offer rich real-world examples of seasonality, missing values, and multivariate forecasting.",
    problem_statement:
      "Interpreting raw multi-year meteorological logs manually makes short-term trend forecasting impractical.",
    objectives:
      "Clean historical weather data, uncover seasonal insights, and build a working forecasting notebook.",
    technology: "Python, Pandas, Data Visualization, Forecasting, Jupyter Notebook",
    difficulty_level: "Beginner",
    project_type: "Mini Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/Weather-Forecasting-using-historical-data",
    features: [
      "Historical weather EDA and cleaning",
      "Seasonal trend visualization",
      "Predictive weather forecasting pipeline",
      "Clear beginner-friendly Data Science notebook"
    ]
  },

  // ==========================================================================
  // DEEP LEARNING
  // ==========================================================================
  {
    id: "dl-handwritten-digit-recognition-ann",
    title: "Handwritten Digit Recognition (ANN)",
    category: "Deep Learning",
    image_url: "assets/images/handwritten-digit-ann.jpg",
    description:
      "An Artificial Neural Network (ANN) deep learning project that recognizes handwritten digits from image datasets.",
    full_description:
      "Handwritten Digit Recognition builds and trains a multi-layer ANN in Python to classify grayscale digit images, making it a classic entry point into deep learning.",
    introduction:
      "Recognizing handwritten characters bridges computer vision fundamentals with neural network backpropagation.",
    problem_statement:
      "Handwriting varies widely across individuals, making fixed rule-based digit recognition unreliable.",
    objectives:
      "Design, train, and evaluate a neural network classifier for accurate handwritten digit recognition.",
    technology: "Python, ANN, TensorFlow/Keras, NumPy, Jupyter Notebook",
    difficulty_level: "Intermediate",
    project_type: "Mini Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/Handwritten-Digit-Recognition-using-ANN",
    features: [
      "Multi-layer Artificial Neural Network architecture",
      "Image normalization and training pipeline",
      "Accuracy & loss evaluation curves",
      "Well-suited for Deep Learning lab demos"
    ]
  },
  {
    id: "dl-dog-vs-cat-cnn",
    title: "Dog vs. Cat Classifier (CNN)",
    category: "Deep Learning",
    image_url: "assets/images/dog-vs-cat-cnn.svg",
    description:
      "A Convolutional Neural Network (CNN) image classification project distinguishing dogs from cats.",
    full_description:
      "Dog vs. Cat Classifier demonstrates convolutional layers, pooling, data preprocessing, and binary image classification in a clean Jupyter Notebook.",
    introduction:
      "CNNs form the backbone of modern computer vision applications by automatically learning spatial features from images.",
    problem_statement:
      "Manual pixel-level feature engineering does not generalize well across lighting, poses, and backgrounds in real photos.",
    objectives:
      "Build and train a CNN pipeline capable of accurately classifying cat and dog photographs.",
    technology: "Python, CNN, TensorFlow/Keras, Computer Vision, Jupyter Notebook",
    difficulty_level: "Intermediate",
    project_type: "Major Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/Dog-vs.-Cat-Classifier-with-CNN",
    features: [
      "Convolutional & pooling layer architecture",
      "Binary image dataset preprocessing",
      "Training metrics and prediction testing",
      "Open GitHub notebook reference"
    ]
  },
  {
    id: "dl-image-classifier-keras-tf",
    title: "Image Classifier (Keras & TensorFlow)",
    category: "Deep Learning",
    image_url: "assets/images/image-classifier-keras.jpg",
    description:
      "A deep learning image classification notebook built using Keras and TensorFlow for multi-class visual recognition.",
    full_description:
      "Image Classifier using Keras and TensorFlow provides a reusable template for loading image datasets, training deep neural networks, and evaluating classification performance.",
    introduction:
      "TensorFlow and Keras simplify deep learning experimentation, letting students quickly train and iterate on vision models.",
    problem_statement:
      "Building image classification pipelines from scratch can be boilerplate-heavy without a clean Keras/TensorFlow template.",
    objectives:
      "Demonstrate an end-to-end Keras & TensorFlow image classification workflow suitable for student customization.",
    technology: "Python, TensorFlow, Keras, Deep Learning, Jupyter Notebook",
    difficulty_level: "Intermediate",
    project_type: "Major Project",
    price: 0,
    screenshots: [],
    demo_video_url: "",
    demo_url: "https://github.com/shubh593/Image-classifier-using-keras-and-tensorflow",
    features: [
      "End-to-end Keras & TensorFlow workflow",
      "Reusable image dataset loading structure",
      "Training/validation accuracy tracking",
      "Easy to adapt for custom image datasets"
    ]
  }
];

window.LOCAL_PROJECTS_DATA = projects;
